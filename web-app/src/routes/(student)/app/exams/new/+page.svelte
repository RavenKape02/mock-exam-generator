<script lang="ts">
	// S2 New exam: pick the level, type, question count and timer; the API previews the split and
	// what it costs from today's question limit. Start passes the Turnstile check, creates the
	// exam and opens it (S3). A student has at most one exam in progress.
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import ArrowRight from '@lucide/svelte/icons/arrow-right';
	import Info from '@lucide/svelte/icons/info';
	import PlayCircle from '@lucide/svelte/icons/circle-play';
	import Modal from '#lib/components/common/Modal.svelte';
	import PageHeader from '#lib/components/common/PageHeader.svelte';
	import Segmented from '#lib/components/common/Segmented.svelte';
	import * as Alert from '#lib/components/ui/alert/index.js';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Field from '#lib/components/ui/field/index.js';
	import * as RadioGroup from '#lib/components/ui/radio-group/index.js';
	import { Switch } from '#lib/components/ui/switch/index.js';
	import DailyMeter from '#lib/components/student/DailyMeter.svelte';
	import Panel from '#lib/components/student/Panel.svelte';
	import TurnstileCheck from '#lib/components/student/TurnstileCheck.svelte';
	import { num } from '#lib/components/student/format.js';
	import { pill } from '#lib/components/student/styles.js';
	import { catalog } from '#lib/api/catalog.svelte.js';
	import { ApiError } from '#lib/api/client.js';
	import { abandonExam, createExam, getPlan, listExams } from '#lib/api/exams.js';
	import { resource } from '#lib/api/resource.svelte.js';
	import { examTitle } from '#lib/data/exams.js';
	import { SUBJECTS } from '#lib/data/subjects.js';
	import { LEVELS } from '#lib/data/levels.js';
	import { account, loadMe, refreshMe } from '#lib/state/account.svelte.js';
	import { studyLevel } from '#lib/state/level.svelte.js';
	import type { ExamLevel, ExamType, QuestionCount, SubjectSlug } from '#lib/types.js';
	import { cn } from '#lib/utils.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	// The auth gate loads the catalog before the page shows, so it is there.
	const levels = $derived(catalog.current?.levels ?? []);
	const counts = $derived(catalog.current?.questionCounts ?? [10, 20, 30, 40, 50, 60]);
	const minutesPerQuestion = $derived(catalog.current?.minutesPerQuestion ?? 1);

	let level = $state<ExamLevel>(studyLevel.current);
	let type = $state<ExamType>('full');
	let subject = $state<SubjectSlug>('math');
	let count = $state<QuestionCount>(60);
	let timed = $state(true);

	// Start from the student's defaults (Settings) once /me arrives, unless they already changed them.
	let touched = { count: false, timed: false };
	loadMe()
		.then((me) => {
			if (!touched.count) count = me.settings.defaultCount;
			if (!touched.timed) timed = me.settings.timerOnByDefault;
		})
		.catch(() => {});

	const levelInfo = $derived(levels.find((l) => l.slug === level));
	const examSubjects = $derived(levelInfo?.subjects ?? []);
	const ready = $derived(levelInfo?.isOpen ?? false);
	const subjectName = (slug: SubjectSlug) =>
		examSubjects.find((s) => s.slug === slug)?.name ?? SUBJECTS[slug].name;

	function pickLevel(next: ExamLevel) {
		level = next;
		studyLevel.current = next;
		// Keep the subject picker valid: high school has English and Abstract Reasoning instead.
		const slugs = (levels.find((l) => l.slug === next)?.subjects ?? []).map((s) => s.slug);
		if (slugs.length && !slugs.includes(subject)) subject = slugs[0];
	}

	// The split and today's usage, from the same builder that makes the exam.
	const plan = resource((signal) =>
		ready
			? getPlan(
					{ level, type, subject: type === 'subject' ? subject : undefined, perSubject: count },
					signal
				)
			: Promise.resolve(null)
	);
	// At most one exam can be in progress: offer to continue or discard it.
	const running = resource((signal) => listExams({ status: 'in-progress', limit: 1 }, signal));
	const pending = $derived(running.current?.items[0] ?? null);
	// The form waits for that answer (or its failure), so the in-progress card and the form paint
	// together; a card arriving later pushed the whole form down under the student's finger.
	const runningChecked = $derived(running.current !== undefined || running.error !== undefined);

	const subjectCount = $derived(type === 'full' ? examSubjects.length : 1);
	// Until the plan arrives, the plain sums stand in (they only differ when a topic runs short).
	const total = $derived(plan.current?.total ?? count * subjectCount);
	const minutesEach = $derived(Math.round(count * minutesPerQuestion));
	const minutes = $derived(plan.current?.minutes ?? minutesEach * subjectCount);
	const usage = $derived(plan.current?.usage ?? account.me?.usage ?? null);
	const left = $derived(usage?.left ?? 0);
	const over = $derived(usage !== null && total > left);

	// The plan behind "New questions left" and the repeats notice: undefined while the first one
	// loads, null when there is none (a level that is not open) or it failed (the usage line
	// offers Try again).
	const shown = $derived(plan.error ? null : plan.current);

	const listNames = (names: string[]) =>
		names.length < 2 ? (names[0] ?? '') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;

	// Tell the student before they start when the exam brings back questions they have seen, or
	// comes out shorter than they asked because a subject has too few questions.
	const notice = $derived.by(() => {
		if (!shown || (shown.repeats === 0 && shown.shortBy === 0)) return null;
		const several = shown.subjects.length > 1;
		const lines: string[] = [];
		if (shown.repeats > 0) {
			const repeating = shown.subjects.filter((s) => s.repeats > 0).map((s) => subjectName(s.slug));
			lines.push(
				several
					? `You've already answered most of our ${listNames(repeating)} questions. This exam repeats ${num(shown.repeats)} of them, starting with the ones you saw longest ago.`
					: `You've answered most of the ${repeating[0]} questions we have. ${num(shown.repeats)} of these ${num(shown.total)} are repeats, starting with the ones you saw longest ago.`
			);
		}
		for (const s of shown.subjects.filter((s) => s.shortBy > 0)) {
			const name = subjectName(s.slug);
			const requested = s.total + s.shortBy;
			lines.push(
				several
					? `${name} only has ${num(s.total)} questions right now, so it gets ${num(s.total)} in this exam, not ${num(requested)}.`
					: `${name} only has ${num(s.total)} questions right now, so this exam has ${num(s.total)} questions, not ${num(requested)}.`
			);
		}
		return {
			title: shown.repeats > 0 ? 'Some questions will be repeats' : 'This exam has fewer questions',
			text: lines.join(' ')
		};
	});

	// Topics that get extra questions, from the weak-topic split.
	const extra = $derived.by(() => {
		const subjects = plan.current?.subjects ?? [];
		if (type === 'subject') {
			return (subjects[0]?.topics ?? [])
				.toSorted((a, b) => b.count - a.count)
				.map((t) => ({ name: t.name, count: t.count, subject }));
		}
		// Full exam: the three topics missed most, if there is any history yet.
		return subjects
			.flatMap((s) => s.topics.map((t) => ({ ...t, subject: s.slug })))
			.filter((t) => t.missed !== null && t.missed > 0)
			.toSorted((a, b) => (b.missed ?? 0) - (a.missed ?? 0))
			.slice(0, 3);
	});

	let check = $state<ReturnType<typeof TurnstileCheck>>();
	let token = $state<string | null>(null);
	let starting = $state(false);
	let startError = $state('');

	const blocker = $derived(
		!ready
			? `${levelInfo?.name ?? LEVELS[level].name} questions are coming soon. Pick another level for now.`
			: pending
				? 'Continue or discard your exam in progress first.'
				: over
					? `This exam needs ${num(total)} questions, but you have ${num(left)} left today. Pick fewer questions, or come back tomorrow.`
					: ''
	);

	async function start() {
		startError = '';
		if (!token) {
			startError = 'The bot check is still running. Wait for it to finish, then press Start again.';
			return;
		}
		starting = true;
		try {
			const created = await createExam({
				level,
				type,
				subject: type === 'subject' ? subject : undefined,
				perSubject: count,
				timed,
				turnstileToken: token
			});
			refreshMe().catch(() => {});
			await goto(resolve(`app/exams/${created.id}`));
		} catch (error) {
			starting = false;
			// Tokens are single-use, so every failed start needs a fresh check.
			check?.reset();
			if (error instanceof ApiError) {
				if (error.code === 'in_progress') running.retry();
				if (error.code === 'daily_limit') plan.retry();
				startError = error.message;
			} else {
				startError = 'We could not start the exam. Check your connection, then try again.';
			}
		}
	}

	let confirmDiscard = $state(false);
	let discarding = $state(false);
	let discardError = $state('');

	async function discard() {
		if (!pending) return;
		discarding = true;
		discardError = '';
		try {
			await abandonExam(pending.id);
			confirmDiscard = false;
			running.retry();
		} catch (error) {
			discardError =
				error instanceof ApiError
					? error.message
					: 'We could not discard the exam. Check your connection, then try again.';
		} finally {
			discarding = false;
		}
	}
</script>

<svelte:head>
	<title>New exam · Oplan Aral</title>
</svelte:head>

<PageHeader title={data.head.title} description={data.head.description} />

{#if !runningChecked}
	<!-- Skeleton in the shape of the form and its summary, as the auth gate draws them -->
	<div class="grid grid-cols-1 gap-3.5 lg:grid-cols-12" aria-busy="true">
		<div class="card-surface flex flex-col gap-3 p-[18px] lg:col-span-8" aria-hidden="true">
			<div class="h-5 w-40 rounded bg-muted motion-safe:animate-pulse"></div>
			<div class="h-16 rounded-2xl bg-muted motion-safe:animate-pulse"></div>
			<div class="h-16 rounded-2xl bg-muted motion-safe:animate-pulse"></div>
			<div class="h-4 w-2/3 rounded bg-muted motion-safe:animate-pulse"></div>
		</div>
		<div class="card-surface flex flex-col gap-3 p-[18px] lg:col-span-4" aria-hidden="true">
			<div class="h-5 w-28 rounded bg-muted motion-safe:animate-pulse"></div>
			<div class="h-24 rounded-xl bg-muted motion-safe:animate-pulse"></div>
		</div>
		<span class="sr-only" role="status">Loading the exam options</span>
	</div>
{:else if pending}
	<!-- At most one exam in progress: continue it, or discard it to start another -->
	<section
		class="card-surface mb-3.5 flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-[18px]"
		aria-labelledby="pending-title"
	>
		<span
			class="grid size-10 flex-none place-items-center rounded-full bg-brand-soft text-brand-strong"
		>
			<PlayCircle class="size-5" aria-hidden="true" />
		</span>
		<div class="flex min-w-0 flex-1 flex-col gap-1">
			<h2 id="pending-title" class="text-sm font-semibold">You have an exam in progress</h2>
			<p class="text-sm text-muted-foreground">
				{examTitle(pending)}, {pending.answered ?? 0} of {pending.questionCount} answered. Continue it,
				or discard it to start a new one.
			</p>
		</div>
		<div class="flex flex-wrap gap-2">
			<Button href={resolve(`app/exams/${pending.id}`)} class={pill}>
				Continue exam
				<ArrowRight data-icon="inline-end" />
			</Button>
			<Button variant="ghost" class={pill} onclick={() => (confirmDiscard = true)}>
				Discard exam
			</Button>
		</div>
	</section>
{/if}

{#if runningChecked}
	<div class="grid grid-cols-1 gap-3.5 md:grid-cols-2 lg:grid-cols-12">
		<!-- Choices -->
		<!-- The form is the page's main content, so it shows at first paint with no entrance;
	     only the summary beside it reveals. (A hidden-then-revealed form pushed LCP to 4.3s on a slow phone.) -->
		<Panel class="md:col-span-2 lg:col-span-8">
			<Field.Group class="gap-7">
				<!-- Exam -->
				<Field.Set>
					<Field.Legend>Exam</Field.Legend>
					<RadioGroup.Root
						bind:value={() => level, (v) => pickLevel(v as ExamLevel)}
						class="grid gap-2.5 @md:grid-cols-2"
					>
						{#each levels as l (l.slug)}
							<Field.Label for="level-{l.slug}" class="has-[>[data-slot=field]]:rounded-2xl">
								<Field.Field orientation="horizontal" class="min-h-16 p-3.5!">
									<Field.Content>
										<Field.Title>
											{LEVELS[l.slug].name}
											{#if !l.isOpen}<Badge variant="secondary">Coming soon</Badge>{/if}
										</Field.Title>
										<Field.Description class="text-xs">
											{l.subjects.map((s) => s.name).join(', ')}
										</Field.Description>
									</Field.Content>
									<RadioGroup.Item
										value={l.slug}
										id="level-{l.slug}"
										aria-label={LEVELS[l.slug].name}
									/>
								</Field.Field>
							</Field.Label>
						{/each}
					</RadioGroup.Root>
					{#if !ready}
						<Alert.Root>
							<Info />
							<Alert.Title>{LEVELS[level].name} questions are coming soon</Alert.Title>
							<Alert.Description>
								We are still building this question bank. You can look around, but exams at this
								level cannot start yet.
							</Alert.Description>
						</Alert.Root>
					{/if}
				</Field.Set>

				<!-- Type -->
				<Field.Set>
					<Field.Legend>Type</Field.Legend>
					<Field.Description>
						A full exam has every subject. One subject is shorter, and still counts toward your weak
						topics.
					</Field.Description>
					<Segmented
						label="Exam type"
						bind:value={type}
						stretch
						class="max-w-sm"
						options={[
							{ value: 'full', label: 'Full exam' },
							{ value: 'subject', label: 'One subject' }
						]}
					/>
					{#if type === 'subject'}
						<RadioGroup.Root bind:value={subject} class="grid grid-cols-1 gap-2 @md:grid-cols-2">
							{#each examSubjects as s (s.slug)}
								<Field.Label for="subject-{s.slug}" class="has-[>[data-slot=field]]:rounded-2xl">
									<Field.Field orientation="horizontal" class="min-h-12 px-3.5! py-3!">
										<Field.Content>
											<Field.Title>
												<span class="size-2 rounded-full" style:background={SUBJECTS[s.slug].color}
												></span>
												{s.name}
											</Field.Title>
										</Field.Content>
										<RadioGroup.Item value={s.slug} id="subject-{s.slug}" aria-label={s.name} />
									</Field.Field>
								</Field.Label>
							{/each}
						</RadioGroup.Root>
					{/if}
				</Field.Set>

				<!-- Count -->
				<Field.Set>
					<Field.Legend>{type === 'full' ? 'Questions per subject' : 'Questions'}</Field.Legend>
					<Field.Description>
						Your default is {account.me?.settings.defaultCount ?? 60}. You can change it in
						<a href={resolve('app/settings')}>Settings</a>.
					</Field.Description>
					<Segmented
						label={type === 'full' ? 'Questions per subject' : 'Questions'}
						bind:value={count}
						onchange={() => (touched.count = true)}
						stretch
						class="max-w-md"
						options={counts.map((n) => ({ value: n, label: String(n) }))}
					/>
					{#if extra.length}
						<div class="rounded-2xl bg-muted p-3.5 text-sm">
							<p class="text-muted-foreground">
								Half of each subject's questions are spread evenly across its topics. The other half
								go to topics you missed more in your last exam.
								{type === 'full' ? 'These get the most:' : 'This time:'}
							</p>
							<ul class="mt-2.5 flex flex-col gap-1.5">
								{#each extra as t (t.name)}
									<li class="flex items-center gap-2">
										<span
											class="size-2 flex-none rounded-full"
											style:background={SUBJECTS[t.subject].color}
										></span>
										<span class="min-w-0 flex-1 truncate">{t.name}</span>
										<span class="text-muted-foreground tabular">
											<span class="font-medium text-foreground">{t.count}</span> of {count}
										</span>
									</li>
								{/each}
							</ul>
						</div>
					{/if}
				</Field.Set>

				<!-- Time limit -->
				<Field.Field orientation="horizontal" class="rounded-2xl bg-muted p-3.5">
					<Field.Content>
						<Field.Label for="timer" id="timer-label">Time limit</Field.Label>
						<Field.Description class="text-xs">
							{#if timed}
								{minutesEach} minutes for each subject. You can turn it off during the exam.
							{:else}
								No time limit. Practice at your own pace.
							{/if}
						</Field.Description>
					</Field.Content>
					<Switch
						id="timer"
						aria-labelledby="timer-label"
						bind:checked={timed}
						onCheckedChange={() => (touched.timed = true)}
					/>
				</Field.Field>
			</Field.Group>
		</Panel>

		<!-- Summary and start -->
		<Panel
			title="Your exam"
			i={2}
			class="md:col-span-2 lg:sticky lg:top-0 lg:col-span-4 lg:self-start"
		>
			<dl class="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
				<dt class="text-muted-foreground">Exam</dt>
				<dd class="text-right font-medium">
					{LEVELS[level].short}, {type === 'full' ? 'full' : subjectName(subject)}
				</dd>
				<dt class="text-muted-foreground">Questions</dt>
				<dd class="text-right font-medium tabular">
					{#if type === 'full' && total === count * subjectCount}{subjectCount} × {count} = {num(
							total
						)}{:else}{num(total)}{/if}
				</dd>
				<dt class="text-muted-foreground">Time</dt>
				<dd class="text-right font-medium tabular">{timed ? `${minutes} minutes` : 'No limit'}</dd>
				{#if shown !== null}
					<dt class="text-muted-foreground">New questions left</dt>
					<dd class="font-medium">
						{#if shown}
							<ul class="flex flex-col items-end gap-1">
								{#each shown.subjects as s (s.slug)}
									<li class="flex items-center gap-1.5">
										<span
											class="size-2 flex-none rounded-full"
											style:background={SUBJECTS[s.slug].color}
											aria-hidden="true"
										></span>
										<span class="font-normal text-muted-foreground">{SUBJECTS[s.slug].short}</span>
										<span class="tabular">{num(s.unseen)}</span>
									</li>
								{/each}
							</ul>
						{:else}
							<div
								class="mt-0.5 ml-auto h-4 w-24 rounded bg-muted motion-safe:animate-pulse"
								aria-hidden="true"
							></div>
							<span class="sr-only">Loading</span>
						{/if}
					</dd>
				{/if}
			</dl>

			<!-- Always present, so a notice that appears after a change of count or type is announced -->
			<div aria-live="polite" aria-atomic="true">
				{#if notice}
					<!-- role={null}: the wrapper announces it politely; the Alert's own role="alert" would interrupt -->
					<Alert.Root role={null} class="mt-4">
						<Info />
						<Alert.Title>{notice.title}</Alert.Title>
						<Alert.Description>{notice.text}</Alert.Description>
					</Alert.Root>
				{/if}
			</div>

			<div class="mt-5 flex flex-col gap-2.5 border-t pt-4">
				{#if usage}
					<p class="text-sm" aria-live="polite">
						This uses <span class={cn('font-semibold tabular', over && 'text-danger')}
							>{num(total)}</span
						>
						of your <span class="font-semibold tabular">{num(left)}</span> questions left today.
					</p>
					<DailyMeter {left} limit={usage.dailyLimit} using={total} />
				{:else if plan.error}
					<p class="text-sm text-muted-foreground">
						We could not check today's question limit.
						<button
							type="button"
							class="font-medium text-foreground underline underline-offset-4"
							onclick={plan.retry}>Try again</button
						>
					</p>
				{:else}
					<div class="flex flex-col gap-2.5" aria-hidden="true">
						<div class="h-5 w-64 max-w-full rounded bg-muted motion-safe:animate-pulse"></div>
						<div class="h-2 rounded-full bg-muted motion-safe:animate-pulse"></div>
					</div>
				{/if}
			</div>

			<!-- Cloudflare Turnstile: the server checks its token before it builds the exam -->
			<div class="mt-5">
				<TurnstileCheck bind:this={check} action="start-exam" ontoken={(t) => (token = t)} />
			</div>

			<div class="mt-5 flex flex-col gap-2">
				{#if !blocker}
					<Button onclick={start} disabled={starting} class={cn(pill, 'w-full')}>
						{starting ? 'Starting your exam…' : 'Start exam'}
						<ArrowRight data-icon="inline-end" />
					</Button>
					<p class="text-xs leading-relaxed text-danger empty:hidden" role="status">{startError}</p>
				{:else}
					<Button disabled aria-describedby="start-blocker" class={cn(pill, 'w-full')}>
						Start exam
						<ArrowRight data-icon="inline-end" />
					</Button>
					<p
						id="start-blocker"
						class={cn('text-xs leading-relaxed', ready ? 'text-danger' : 'text-muted-foreground')}
						aria-live="polite"
					>
						{blocker}
					</p>
				{/if}
				<Button href={resolve('app')} variant="ghost" class={cn(pill, 'w-full')}>Cancel</Button>
			</div>
		</Panel>
	</div>
{/if}

<Modal
	bind:open={confirmDiscard}
	title="Discard this exam?"
	description="Your answers will be lost. The questions it used still count toward today's limit."
>
	{#if discardError}
		<p class="text-sm text-danger" role="alert">{discardError}</p>
	{/if}
	{#snippet actions()}
		<Button variant="ghost" class={pill} onclick={() => (confirmDiscard = false)}>Keep exam</Button>
		<Button variant="destructive" class={pill} onclick={discard} disabled={discarding}>
			{discarding ? 'Discarding…' : 'Discard exam'}
		</Button>
	{/snippet}
</Modal>
