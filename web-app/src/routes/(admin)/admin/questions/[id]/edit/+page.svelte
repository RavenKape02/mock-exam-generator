<script lang="ts">
	// A7 Edit question: loads the question, saves the edit to the API and returns to A4. The stem
	// and the explanation show a live preview in the students' typography. With ?queue=missing
	// (from the bank's "Write explanations") it walks the bank questions that still lack an
	// explanation: "Save and next" and "Skip" open the next one in id order, within the same
	// level and, when given, subject, topic, status and search (the bank list's filters).
	import { resolve } from '$app/paths';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import PageHeader from '#lib/components/common/PageHeader.svelte';
	import LoadError from '#lib/components/common/LoadError.svelte';
	import BackLink from '#lib/components/admin/BackLink.svelte';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import { Textarea } from '#lib/components/ui/textarea/index.js';
	import * as Field from '#lib/components/ui/field/index.js';
	import NativeSelect from '#lib/components/common/NativeSelect.svelte';
	import * as RadioGroup from '#lib/components/ui/radio-group/index.js';
	import { ApiError } from '#lib/api/client.js';
	import {
		getQuestion,
		listQuestions,
		QUESTION_STATUSES,
		updateQuestion,
		type AdminQuestionDetail
	} from '#lib/api/admin.js';
	import { resource } from '#lib/api/resource.svelte.js';
	import { LEVEL_SUBJECTS, SUBJECTS } from '#lib/data/subjects.js';
	import { topicsFor } from '#lib/data/topics.js';
	import { LEVELS, LEVEL_ORDER } from '#lib/data/levels.js';
	import { cn } from '#lib/utils.js';
	import { OPTION_LABELS } from '#lib/components/admin/format.js';
	import RichText from '#lib/components/exam/RichText.svelte';
	import Explanation from '#lib/components/exam/Explanation.svelte';
	import { questionLang } from '#lib/components/exam/exam.js';
	import type { PageProps } from './$types';

	let { params }: PageProps = $props();

	const detail = resource((signal) => getQuestion(params.id, signal));
	const q = $derived(detail.current?.id === params.id ? detail.current : undefined);
	const topics = $derived(q ? topicsFor(q.level, q.subject) : []);

	const draftOf = (question: AdminQuestionDetail | undefined) => ({
		topic: question?.topic ?? '',
		stem: question?.stem ?? '',
		options: OPTION_LABELS.map(
			(label) => question?.options.find((o) => o.label === label)?.text ?? ''
		),
		key: question?.key ?? 'A',
		explanation: question?.explanation ?? ''
	});

	// A fresh draft whenever the question (re)loads.
	const form = $derived.by(() => {
		const draft = $state(draftOf(q));
		return draft;
	});

	// From the report queue, saving or cancelling goes back to the question's Reports panel.
	const back = $derived(
		page.url.searchParams.get('from') === 'reports' ? '?from=reports#reports' : ''
	);
	const detailHref = $derived(
		q ? `${resolve(`admin/questions/${q.id}`)}${back}` : resolve('admin/bank')
	);

	// ---- Queue mode (?queue=missing&level=…[&subject=…[&topic=…]][&status=…][&q=…]) ----
	// Values that do not fit are dropped; a missing level falls back to the question's own.
	const queue = $derived.by(() => {
		const params = page.url.searchParams;
		if (params.get('queue') !== 'missing') return null;
		const rawLevel = params.get('level');
		const level = LEVEL_ORDER.find((l) => l === rawLevel) ?? q?.level;
		if (!level) return null;
		const rawSubject = params.get('subject');
		const subject = LEVEL_SUBJECTS[level].find((s) => s === rawSubject);
		const rawTopic = params.get('topic');
		const topic = subject && rawTopic && rawTopic.length <= 100 ? rawTopic : undefined;
		const rawStatus = params.get('status');
		const status = QUESTION_STATUSES.find((s) => s === rawStatus);
		const search = (params.get('q') ?? '').trim().slice(0, 200) || undefined;
		return { level, subject, topic, status, search };
	});
	/** "k=v&k=v", built by hand: the reactivity lint rule refuses `new URLSearchParams` here. */
	const queryOf = (pairs: [string, string | undefined][]) =>
		pairs.flatMap(([k, v]) => (v ? [`${k}=${encodeURIComponent(v)}`] : [])).join('&');
	const queueQuery = $derived(
		queue
			? queryOf([
					['queue', 'missing'],
					['level', queue.level],
					['subject', queue.subject],
					['topic', queue.topic],
					['status', queue.status],
					['q', queue.search]
				])
			: ''
	);
	// With none left, the bank list opens on the same filters and shows "No missing explanations".
	const bankDoneHref = $derived(
		`${resolve('admin/bank')}?${queryOf([
			['explanation', 'missing'],
			['level', queue?.level],
			['subject', queue?.subject],
			['status', queue?.status],
			['q', queue?.search]
		])}`
	);

	// ---- Checks before saving (the server checks again) ----
	let tried = $state(false);
	const filled = $derived(
		OPTION_LABELS.filter((_, i) => form.options[i].trim() !== '') as readonly string[]
	);
	// Options run A, B, C… with no gap: only the last ones can be left empty (students never see
	// an A, B, D question).
	const gapAt = $derived(
		form.options.findIndex(
			(text, i) => !text.trim() && form.options.slice(i + 1).some((t) => t.trim())
		)
	);
	const errors = $derived({
		stem: form.stem.trim() ? '' : 'Write the question.',
		options:
			filled.length < 2
				? 'A question needs at least two options.'
				: gapAt >= 0
					? `Option ${OPTION_LABELS[gapAt]} is empty. Fill the options in order, leaving only the last ones empty.`
					: '',
		key: filled.includes(form.key) ? '' : 'The key must be one of the filled options.'
	});
	const valid = $derived(!errors.stem && !errors.options && !errors.key);

	/** What is running: a plain save, a save then the next question, or a skip */
	let pending = $state<'save' | 'save-next' | 'skip' | null>(null);
	let saveError = $state('');
	/** The next-question lookup failed; `saved` when the edit itself went through */
	let nextFailed = $state<{ saved: boolean } | null>(null);
	/** The question whose heading takes focus once it loads (after Save and next or Skip) */
	let focusFor: string | null = null;

	async function save(then: 'detail' | 'next') {
		if (!q || pending) return;
		tried = true;
		saveError = '';
		nextFailed = null;
		if (!valid) return;
		pending = then === 'next' ? 'save-next' : 'save';
		try {
			await updateQuestion(q.id, {
				topic: form.topic,
				stem: form.stem,
				options: OPTION_LABELS.flatMap((label, i) =>
					form.options[i].trim() ? [{ label, text: form.options[i] }] : []
				),
				key: form.key,
				explanation: form.explanation.trim() ? form.explanation : null
			});
		} catch (error) {
			saveError =
				error instanceof ApiError
					? error.message
					: 'Something went wrong. Check your connection, then try again.';
			pending = null;
			return;
		}
		if (then === 'next') {
			await openNext(true);
			return;
		}
		try {
			// eslint-disable-next-line svelte/no-navigation-without-resolve -- detailHref is built with resolve()
			await goto(detailHref);
		} finally {
			pending = null;
		}
	}

	function onsubmit(event: SubmitEvent) {
		event.preventDefault();
		// Enter in a field lands here too: in queue mode "Save and next" is the submit button.
		void save(queue ? 'next' : 'detail');
	}

	/**
	 * The next bank question in the queue's set still missing an explanation after `current`,
	 * wrapping once to the start.
	 */
	async function findNext(current: string): Promise<string | null> {
		if (!queue) return null;
		const base = {
			source: 'bank',
			level: queue.level,
			subject: queue.subject,
			topic: queue.topic,
			status: queue.status,
			q: queue.search,
			explanation: false
		} as const;
		const after = await listQuestions({ ...base, after: current, limit: 1 });
		if (after.items[0]) return after.items[0].id;
		// Nothing after it: start again from the first, leaving out the current one (still missing
		// when it was skipped).
		const first = await listQuestions({ ...base, limit: 2 });
		return first.items.find((item) => item.id !== current)?.id ?? null;
	}

	async function openNext(saved: boolean) {
		if (!q) return;
		pending = saved ? 'save-next' : 'skip';
		nextFailed = null;
		let next: string | null;
		try {
			next = await findNext(q.id);
		} catch {
			nextFailed = { saved };
			pending = null;
			return;
		}
		tried = false;
		saveError = '';
		try {
			if (next) {
				focusFor = next;
				// The navigation resets scroll and focus first; the new question's heading takes focus
				// once the question has loaded (focusHeading).
				// eslint-disable-next-line svelte/no-navigation-without-resolve -- built with resolve()
				await goto(`${resolve(`admin/questions/${next}/edit`)}?${queueQuery}`);
			} else {
				// eslint-disable-next-line svelte/no-navigation-without-resolve -- built with resolve()
				await goto(bankDoneHref);
			}
		} finally {
			pending = null;
		}
	}

	function skip() {
		if (pending) return;
		saveError = '';
		void openNext(false);
	}

	function retryNext() {
		if (pending || !nextFailed) return;
		void openNext(nextFailed.saved);
	}

	// After "Save and next" or "Skip", focus moves to the new question's page heading once it has
	// rendered, so a screen reader starts from the top of the next question (PageHeader renders
	// the h1).
	function focusHeading(node: HTMLElement) {
		if (!focusFor || q?.id !== focusFor) return;
		focusFor = null;
		const heading = node.querySelector('h1');
		if (!heading) return;
		heading.tabIndex = -1;
		heading.focus();
	}

	const control = 'h-11 rounded-xl px-3.5 md:text-base';
	const area = 'rounded-xl px-3.5 py-2.5 md:text-base';
</script>

<svelte:head>
	<title
		>{q ? `Edit ${q.id}` : detail.error ? 'Question not found' : 'Edit question'} · Oplan Aral admin</title
	>
</svelte:head>

{#if detail.error && !q}
	<BackLink href={resolve('admin/bank')} label="Question bank" />
	<LoadError
		class="mt-3"
		error={detail.error}
		title="We could not load this question"
		heading
		notFound={{
			title: 'Question not found',
			description: `No question has the ID “${params.id}”, so there is nothing to edit.`
		}}
		onretry={detail.retry}
	>
		{#snippet actions()}
			<Button href={resolve('admin/bank')} variant="ghost" class="h-11 rounded-full px-5">
				Go to the bank
			</Button>
		{/snippet}
	</LoadError>
{:else if !q}
	<!-- Loading: the form's fields in grey -->
	<div aria-busy="true">
		<div class="flex flex-col gap-2 pt-12 pb-5" aria-hidden="true">
			<div class="h-9 w-56 rounded-lg bg-muted motion-safe:animate-pulse"></div>
			<div class="h-4 w-72 max-w-[85%] rounded bg-muted motion-safe:animate-pulse"></div>
		</div>
		<div class="card-surface flex max-w-3xl flex-col gap-6 p-[18px] md:p-6" aria-hidden="true">
			<div class="h-11 w-72 max-w-full rounded-xl bg-muted motion-safe:animate-pulse"></div>
			<div class="h-32 w-full rounded-xl bg-muted motion-safe:animate-pulse"></div>
			{#each [0, 1, 2, 3] as row (row)}
				<div class="flex items-center gap-3">
					<div class="size-9 flex-none rounded-full bg-muted motion-safe:animate-pulse"></div>
					<div class="h-11 flex-1 rounded-xl bg-muted motion-safe:animate-pulse"></div>
				</div>
			{/each}
			<div class="h-28 w-full rounded-xl bg-muted motion-safe:animate-pulse"></div>
		</div>
		<span class="sr-only" role="status">Loading the question</span>
	</div>
{:else}
	<BackLink href={detailHref} label="Question {q.id}" />

	<div class="contents" {@attach focusHeading}>
		<PageHeader
			title="Edit question"
			description="{q.id} · {SUBJECTS[q.subject].name} · {LEVELS[q.level].name} {q.source === 'pool'
				? 'ready pool'
				: 'bank'}{queue ? ' · Writing missing explanations' : ''}"
		/>
	</div>

	<form
		{onsubmit}
		class="card-surface reveal max-w-3xl p-[18px] md:p-6"
		style="--i: 1"
		aria-label="Edit question {q.id}"
	>
		<Field.Group>
			<Field.Field>
				<Field.Label for="topic">Topic</Field.Label>
				<NativeSelect
					id="topic"
					label="Topic"
					variant="field"
					options={topics.map((t) => ({ value: t.slug, label: t.name }))}
					bind:value={form.topic}
					class="w-full sm:w-72"
				/>
			</Field.Field>

			<Field.Field>
				<Field.Label for="stem">Question</Field.Label>
				<Textarea
					id="stem"
					bind:value={form.stem}
					class={cn(area, 'min-h-32')}
					aria-invalid={tried && !!errors.stem}
					aria-describedby={tried && errors.stem ? 'stem-error' : undefined}
				/>
				<Field.Description
					>Wrap words in **double stars** to underline them for students.</Field.Description
				>
				{#if tried && errors.stem}
					<Field.Error id="stem-error">{errors.stem}</Field.Error>
				{/if}
				<!-- Not a live region: reading out every keystroke is noise. Reached by its heading. -->
				<section aria-labelledby="stem-preview" class="rounded-2xl border p-4">
					<h2 id="stem-preview" class="mb-1.5 text-sm font-semibold">Preview</h2>
					{#if form.stem.trim()}
						<RichText
							text={form.stem}
							lang={questionLang(q)}
							class="max-w-[68ch] text-[clamp(1rem,0.95rem+0.3vw,1.125rem)] leading-normal font-medium tracking-[-0.01em]"
						/>
					{:else}
						<p class="text-sm text-muted-foreground">The question shows here as you type.</p>
					{/if}
				</section>
			</Field.Field>

			{#if q.figure}
				<Field.Field>
					<Field.Label for="figure">Figure</Field.Label>
					<img
						id="figure"
						src={q.figure.url}
						alt="Current figure for question {q.id}"
						width={q.figure.width}
						height={q.figure.height}
						loading="lazy"
						class="h-28 w-auto max-w-full self-start rounded-xl border bg-card object-contain"
					/>
					<Field.Description>Figures are changed in the bank files, not here.</Field.Description>
				</Field.Field>
			{/if}

			<Field.Set>
				<Field.Legend variant="label">Options</Field.Legend>
				<div class="flex flex-col gap-2.5">
					{#each OPTION_LABELS as label, i (label)}
						<div class="flex items-center gap-3">
							<Field.Label
								for="option-{label}"
								class={cn(
									'grid size-9 flex-none place-items-center rounded-full border-[1.5px] text-[13px] font-semibold',
									form.key === label
										? 'border-foreground bg-foreground text-background'
										: 'border-input text-muted-foreground'
								)}
							>
								<span class="sr-only">Option</span>{label}
							</Field.Label>
							<Input
								id="option-{label}"
								bind:value={form.options[i]}
								class={control}
								aria-invalid={tried &&
									!!errors.options &&
									(gapAt >= 0 ? i === gapAt : !form.options[i].trim())}
							/>
						</div>
					{/each}
				</div>
				<Field.Description>Leave the last options empty to drop them.</Field.Description>
				{#if tried && errors.options}
					<Field.Error>{errors.options}</Field.Error>
				{/if}
			</Field.Set>

			<Field.Set>
				<Field.Legend variant="label">Correct answer</Field.Legend>
				<Field.Description
					>The shaded option above is the key students are marked against.</Field.Description
				>
				<RadioGroup.Root bind:value={form.key} class="grid grid-cols-5 gap-2 sm:w-fit">
					{#each OPTION_LABELS as label (label)}
						<Field.Label for="key-{label}">
							<Field.Field
								orientation="horizontal"
								class="min-h-11 items-center justify-center gap-2.5 sm:px-4"
							>
								<RadioGroup.Item value={label} id="key-{label}" aria-label={label} />
								<span class="font-medium">{label}</span>
							</Field.Field>
						</Field.Label>
					{/each}
				</RadioGroup.Root>
				<!-- Always present, so picking a new key reads the note out. While empty, -mt-3 takes
				     back the set's gap; the note brings its own. -->
				<div aria-live="polite" class="-mt-3">
					{#if q && form.key !== q.key}
						<Field.Description class="pt-3">
							Changing the key re-grades every past answer to this question. Students' scores and
							topic results update.
						</Field.Description>
					{/if}
				</div>
				{#if tried && errors.key}
					<Field.Error>{errors.key}</Field.Error>
				{/if}
			</Field.Set>

			<Field.Field>
				<Field.Label for="explanation">Explanation</Field.Label>
				<Textarea
					id="explanation"
					bind:value={form.explanation}
					placeholder="Why the key is correct. Students see this after the exam."
					class={cn(area, 'min-h-28')}
					aria-describedby="explanation-help"
				/>
				<Field.Description id="explanation-help"
					>Use $…$ for math, **double stars** to underline. The preview shows the result.</Field.Description
				>
				<Explanation
					text={form.explanation.trim() ? form.explanation : null}
					title="Preview: what students see"
					empty="Students will see “No explanation yet”."
				/>
			</Field.Field>
		</Field.Group>

		{#if saveError || (tried && !valid)}
			<p class="mt-6 text-sm text-destructive" role="alert">
				{saveError || 'Fix the marked fields, then save again.'}
			</p>
		{/if}
		{#if nextFailed}
			<div class="mt-6 flex flex-wrap items-center gap-x-3 gap-y-2">
				<p class="text-sm text-destructive" role="alert">
					{nextFailed.saved
						? 'Saved. We could not load the next question.'
						: 'We could not load the next question.'}
				</p>
				<Button
					type="button"
					variant="outline"
					class="h-11 rounded-full px-4 aria-disabled:opacity-50"
					aria-disabled={pending ? true : undefined}
					onclick={retryNext}
				>
					Try again
				</Button>
			</div>
		{/if}
		<!-- aria-disabled, not disabled, while busy: a disabled button drops keyboard focus -->
		<div
			class="mt-7 flex flex-col-reverse gap-2 border-t pt-5 sm:flex-row sm:flex-wrap sm:justify-end"
		>
			<Button variant="outline" href={detailHref} class="h-11 rounded-full px-5">Cancel</Button>
			{#if queue}
				<Button
					type="button"
					variant="ghost"
					class="h-11 rounded-full px-5 aria-disabled:opacity-50"
					aria-disabled={pending ? true : undefined}
					onclick={skip}
				>
					{pending === 'skip' ? 'Skipping…' : 'Skip'}
				</Button>
				<Button
					type="button"
					variant="outline"
					class="h-11 rounded-full px-5 aria-disabled:opacity-50"
					aria-disabled={pending ? true : undefined}
					onclick={() => save('detail')}
				>
					{pending === 'save' ? 'Saving…' : 'Save changes'}
				</Button>
				<Button
					type="submit"
					class="h-11 rounded-full px-6 aria-disabled:opacity-50"
					aria-disabled={pending ? true : undefined}
				>
					{pending === 'save-next' ? 'Saving…' : 'Save and next'}
				</Button>
			{:else}
				<Button
					type="submit"
					class="h-11 rounded-full px-6 aria-disabled:opacity-50"
					aria-disabled={pending ? true : undefined}
				>
					{pending === 'save' ? 'Saving…' : 'Save changes'}
				</Button>
			{/if}
		</div>
	</form>
{/if}
