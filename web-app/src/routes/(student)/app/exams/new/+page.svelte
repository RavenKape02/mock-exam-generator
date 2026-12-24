<script lang="ts">
	// S2 New exam: a mock exam (level, type, question count and timer) or a practice session (10,
	// 20 or 30 questions, no timer) of new questions from one subject or topic, or of the student's
	// mistakes (all subjects or one, from all their exams or one). The API previews the split and
	// what it costs from today's question limit. Start passes the Turnstile check, creates the exam
	// and opens it (S3). A student has at most one exam in progress, practice included.
	import { tick } from 'svelte';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import ArrowRight from '@lucide/svelte/icons/arrow-right';
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import Info from '@lucide/svelte/icons/info';
	import PlayCircle from '@lucide/svelte/icons/circle-play';
	import Modal from '#lib/components/common/Modal.svelte';
	import NativeSelect from '#lib/components/common/NativeSelect.svelte';
	import PageHeader from '#lib/components/common/PageHeader.svelte';
	import Segmented from '#lib/components/common/Segmented.svelte';
	import * as Alert from '#lib/components/ui/alert/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Switch } from '#lib/components/ui/switch/index.js';
	import OptionRow from '#lib/components/student/OptionRow.svelte';
	import Panel from '#lib/components/student/Panel.svelte';
	import TurnstileCheck from '#lib/components/student/TurnstileCheck.svelte';
	import { num, shortDate } from '#lib/components/student/format.js';
	import { pill } from '#lib/components/student/styles.js';
	import { catalog, type CatalogLevel } from '#lib/api/catalog.svelte.js';
	import { ApiError } from '#lib/api/client.js';
	import {
		PRACTICE_COUNTS,
		abandonExam,
		createExam,
		getPlan,
		listExams,
		type ExamChoice
	} from '#lib/api/exams.js';
	import { resource } from '#lib/api/resource.svelte.js';
	import { getExam } from '#lib/api/results.js';
	import { examTitle } from '#lib/data/exams.js';
	import { SUBJECTS } from '#lib/data/subjects.js';
	import { LEVELS } from '#lib/data/levels.js';
	import { account, loadMe, refreshMe } from '#lib/state/account.svelte.js';
	import { studyLevel } from '#lib/state/level.svelte.js';
	import type {
		ExamLevel,
		ExamMode,
		ExamType,
		PracticeSource,
		QuestionCount,
		SubjectSlug
	} from '#lib/types.js';
	import { cn } from '#lib/utils.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	// The auth gate loads the catalog before the page shows, so it is there.
	const levels = $derived(catalog.current?.levels ?? []);
	const counts = $derived(catalog.current?.questionCounts ?? [10, 20, 30, 40, 50, 60]);
	const minutesPerQuestion = $derived(catalog.current?.minutesPerQuestion ?? 1);

	const PRACTICE_MAX = PRACTICE_COUNTS.at(-1) ?? 30;
	const forPractice = (n: QuestionCount): QuestionCount => (n > PRACTICE_MAX ? PRACTICE_MAX : n);

	const EXAM_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

	/**
	 * Links to this page can fill it in: `?mode=practice&level=…&subject=…&topic=…` from a weak
	 * topic, `?mode=practice&source=mistakes&level=…[&fromExam=…]` from Results, Review and
	 * Progress. A value this page does not know (an old topic, a closed subject) is dropped without
	 * an error, and the rest still apply.
	 */
	function readPrefill(
		params: { get(name: string): string | null },
		all: CatalogLevel[],
		fallback: ExamLevel
	) {
		const wanted = params.get('mode');
		const mode: ExamMode | undefined =
			wanted === 'practice' || wanted === 'mock' ? wanted : undefined;
		const named = all.find((l) => l.slug === params.get('level'));
		const subject = (named ?? all.find((l) => l.slug === fallback))?.subjects.find(
			(s) => s.slug === params.get('subject')
		);
		const from = params.get('source');
		const source: PracticeSource | undefined =
			mode === 'practice' && (from === 'fresh' || from === 'mistakes') ? from : undefined;
		// Only a practice of new questions keeps to one topic; only a mistakes one comes from an exam.
		const topic =
			mode === 'practice' && source !== 'mistakes'
				? subject?.topics.find((t) => t.slug === params.get('topic'))
				: undefined;
		const exam = params.get('fromExam');
		const fromExam = source === 'mistakes' && exam && EXAM_ID.test(exam) ? exam : undefined;
		return {
			mode,
			level: named?.slug,
			subject: subject?.slug,
			topic: topic?.slug,
			source,
			fromExam
		};
	}

	const prefill = readPrefill(
		page.url.searchParams,
		catalog.current?.levels ?? [],
		studyLevel.current
	);

	let mode = $state<ExamMode>(prefill.mode ?? 'mock');
	let level = $state<ExamLevel>(prefill.level ?? studyLevel.current);
	// A mock link that names a subject opens a one-subject exam.
	let type = $state<ExamType>(prefill.subject ? 'subject' : 'full');
	let subject = $state<SubjectSlug>(prefill.subject ?? 'math');
	let source = $state<PracticeSource>(prefill.source ?? 'fresh');
	/** The done exam a mistakes practice retries, or null for the mistakes of every exam */
	let fromExam = $state<string | null>(prefill.fromExam ?? null);
	/** A mistakes practice of every subject in scope; picking one subject turns it off */
	let allSubjects = $state(!prefill.subject);
	/** A topic's slug, or '' for all of the subject's topics */
	let topic = $state(prefill.topic ?? '');
	let count = $state<QuestionCount>(prefill.mode === 'practice' ? PRACTICE_MAX : 60);
	let timed = $state(true);
	/** The mock count to bring back when the student leaves practice without picking a count there */
	let mockCount: QuestionCount | null = null;

	const practice = $derived(mode === 'practice');
	const mistakesRun = $derived(practice && source === 'mistakes');

	// Start from the student's defaults (Settings) once /me arrives, unless they already changed
	// them. Practice caps the default at 30 and keeps the full default for a switch back to a mock.
	let touched = { count: false, timed: false };
	loadMe()
		.then((me) => {
			const fallback = me.settings.defaultCount;
			if (!touched.count) {
				count = practice ? forPractice(fallback) : fallback;
				mockCount = practice && fallback > PRACTICE_MAX ? fallback : null;
			}
			if (!touched.timed) timed = me.settings.timerOnByDefault;
		})
		.catch(() => {});

	const levelInfo = $derived(levels.find((l) => l.slug === level));
	const examSubjects = $derived(levelInfo?.subjects ?? []);
	const ready = $derived(levelInfo?.isOpen ?? false);
	const subjectName = (slug: SubjectSlug) =>
		examSubjects.find((s) => s.slug === slug)?.name ?? SUBJECTS[slug].name;
	/** The one topic a fresh practice keeps to, or undefined for the whole subject */
	const topicInfo = $derived(
		practice && source === 'fresh'
			? examSubjects.find((s) => s.slug === subject)?.topics.find((t) => t.slug === topic)
			: undefined
	);
	/** Practice always has one subject. */
	const examType = $derived<ExamType>(practice ? 'subject' : type);

	function pickLevel(next: ExamLevel) {
		level = next;
		studyLevel.current = next;
		// Topics belong to one level's subject, so a new level starts from all topics. The exam
		// whose mistakes were picked belongs to the old level.
		topic = '';
		fromExam = null;
		// Keep the subject picker valid: high school has English and Abstract Reasoning instead.
		const slugs = (levels.find((l) => l.slug === next)?.subjects ?? []).map((s) => s.slug);
		if (slugs.length && !slugs.includes(subject)) subject = slugs[0];
	}

	function pickSubject(next: SubjectSlug | 'all') {
		if (next === 'all') {
			allSubjects = true;
			return;
		}
		allSubjects = false;
		if (next !== subject) topic = '';
		subject = next;
	}

	// The exam a mistakes practice retries, for the "From your …" line and its subjects. An exam
	// that is gone or not finished is dropped (the API would not find it either), and one from
	// another level brings that level along, since its mistakes can only be retried there.
	const fromRecord = resource(async (signal) => {
		const id = fromExam;
		if (!id) return null;
		try {
			const exam = await getExam(id, signal);
			if (exam.status !== 'done') {
				fromExam = null;
				return null;
			}
			if (exam.level !== level) level = exam.level;
			return exam;
		} catch (error) {
			if (error instanceof ApiError && error.status === 404) {
				fromExam = null;
				return null;
			}
			throw error;
		}
	});
	const sourceExam = $derived(
		fromExam && fromRecord.current?.id === fromExam ? fromRecord.current : null
	);

	/** The subjects a mistakes practice can keep to: the source exam's, else the level's */
	const pickable = $derived(
		mistakesRun && sourceExam
			? examSubjects.filter((s) => sourceExam.subjects.some((e) => e.slug === s.slug))
			: examSubjects
	);
	/** "All subjects" is offered when a mistakes practice has more than one subject to keep to. */
	const offerAll = $derived(mistakesRun && pickable.length > 1);
	const wholeScope = $derived(offerAll ? allSubjects : pickable.length === 0);
	/** The one subject of a practice: the pick, or the first one the source exam has */
	const practiceSubject = $derived(
		!mistakesRun || pickable.some((s) => s.slug === subject)
			? subject
			: (pickable[0]?.slug ?? subject)
	);

	// Practice has 10, 20 or 30 questions: a bigger count becomes 30 and comes back for a mock,
	// unless the student picks another count while practicing.
	function pickMode(next: ExamMode) {
		if (next === 'practice') {
			mockCount = count > PRACTICE_MAX ? count : null;
			count = forPractice(count);
		} else if (mockCount !== null) {
			count = mockCount;
			mockCount = null;
		}
	}

	function pickCount() {
		touched.count = true;
		mockCount = null;
	}

	const choice = $derived<ExamChoice>(
		mistakesRun
			? {
					level,
					type: wholeScope ? 'full' : 'subject',
					subject: wholeScope ? undefined : practiceSubject,
					perSubject: count,
					mode: 'practice',
					source,
					fromExam: fromExam ?? undefined
				}
			: practice
				? {
						level,
						type: 'subject',
						subject,
						perSubject: count,
						mode: 'practice',
						source,
						topic: topicInfo?.slug
					}
				: { level, type, subject: type === 'subject' ? subject : undefined, perSubject: count }
	);

	// While the source exam loads, its subjects (and maybe its level) are not known yet.
	const waiting = $derived(
		mistakesRun && fromExam !== null && !sourceExam && fromRecord.error === undefined
	);

	// The split and today's usage, from the same builder that makes the exam. A source exam the API
	// cannot find (deleted since the link was made) is dropped, and the plan asks again without it.
	const plan = resource(async (signal) => {
		if (!ready || waiting) return null;
		try {
			return await getPlan(choice, signal);
		} catch (error) {
			if (error instanceof ApiError && error.status === 404 && choice.fromExam) fromExam = null;
			throw error;
		}
	});
	// At most one exam can be in progress: offer to continue or discard it.
	const running = resource((signal) => listExams({ status: 'in-progress', limit: 1 }, signal));
	const pending = $derived(running.current?.items[0] ?? null);
	// The form waits for that answer (or its failure), so the in-progress card and the form paint
	// together; a card arriving later pushed the whole form down under the student's finger.
	const runningChecked = $derived(running.current !== undefined || running.error !== undefined);

	const subjectCount = $derived(examType === 'full' ? examSubjects.length : 1);
	// Until the plan arrives, the plain sums stand in (they only differ when a topic runs short).
	const total = $derived(plan.current?.total ?? count * subjectCount);
	const minutesEach = $derived(Math.round(count * minutesPerQuestion));
	const minutes = $derived(plan.current?.minutes ?? minutesEach * subjectCount);
	const usage = $derived(plan.current?.usage ?? account.me?.usage ?? null);
	const left = $derived(usage?.left ?? 0);
	// Retrying mistakes is not charged.
	const over = $derived(!mistakesRun && usage !== null && total > left);

	// The plan behind "New questions left" and the repeats notice: undefined while the first one
	// loads, null when there is none (a level that is not open) or it failed (the usage line
	// offers Try again).
	const shown = $derived(plan.error ? null : plan.current);
	/** The plan's topics of the practice subject, for the unseen counts in the Topic picker */
	const planTopics = $derived(
		practice ? shown?.subjects.find((s) => s.slug === subject)?.topics : undefined
	);
	const unseenIn = (slug: string) => planTopics?.find((t) => t.slug === slug)?.unseen;

	const topicOptions = $derived([
		{ value: '', label: 'All topics' },
		...(examSubjects.find((s) => s.slug === subject)?.topics ?? []).map((t) => {
			const unseen = unseenIn(t.slug);
			return {
				value: t.slug,
				label:
					unseen === undefined
						? t.name
						: unseen === 0
							? `${t.name} · all seen`
							: `${t.name} · ${num(unseen)} new`
			};
		})
	]);

	const noun = $derived(practice ? 'practice' : 'exam');

	const listNames = (names: string[]) =>
		names.length < 2 ? (names[0] ?? '') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;

	// Tell the student before they start when the exam brings back questions they have seen, or
	// comes out shorter than they asked because a subject (or the practice topic) has too few.
	const notice = $derived.by(() => {
		// A mistakes practice has no repeats (its questions were all seen) and never runs short.
		if (mistakesRun || !shown || (shown.repeats === 0 && shown.shortBy === 0)) return null;
		const several = shown.subjects.length > 1;
		const lines: string[] = [];
		if (shown.repeats > 0) {
			const repeating = shown.subjects.filter((s) => s.repeats > 0).map((s) => subjectName(s.slug));
			lines.push(
				several
					? `You've already seen most of our ${listNames(repeating)} questions. This exam repeats ${num(shown.repeats)} of them, starting with the ones you saw longest ago.`
					: `You've already seen most of the ${topicInfo?.name ?? repeating[0]} questions we have. ${num(shown.repeats)} of these ${num(shown.total)} are repeats, starting with the ones you saw longest ago.`
			);
		}
		for (const s of shown.subjects.filter((s) => s.shortBy > 0)) {
			const name = topicInfo?.name ?? subjectName(s.slug);
			const requested = s.total + s.shortBy;
			lines.push(
				several
					? `${name} only has ${num(s.total)} questions right now, so it gets ${num(s.total)} in this exam, not ${num(requested)}.`
					: `${name} only has ${num(s.total)} questions right now, so this ${noun} has ${num(s.total)} questions, not ${num(requested)}.`
			);
		}
		return {
			title:
				shown.repeats > 0 ? 'Some questions will be repeats' : `This ${noun} has fewer questions`,
			text: lines.join(' ')
		};
	});

	// Topics that get extra questions, from the weak-topic split. A one-topic practice has no split.
	const extra = $derived.by(() => {
		if (topicInfo || mistakesRun) return [];
		const subjects = plan.current?.subjects ?? [];
		if (examType === 'subject') {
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

	// The "From your …" line closes with its button, so focus goes back to My mistakes.
	async function useAllExams() {
		fromExam = null;
		await tick();
		document.querySelector<HTMLElement>('[data-value=mistakes]')?.focus();
	}

	/**
	 * One exam's mistakes as graded, against those the plan can still offer: fewer when a question
	 * was taken out of the bank since, its topic or figure is off, or it is in the exam in
	 * progress. Null when nothing is missing.
	 */
	const retired = $derived.by(() => {
		if (!mistakesRun || !sourceExam || !shown || shown.mistakes === null) return null;
		const graded = sourceExam.subjects
			.filter((s) => wholeScope || s.slug === practiceSubject)
			.reduce((n, s) => n + s.total - s.correct, 0);
		return shown.mistakes < graded ? { servable: shown.mistakes, graded } : null;
	});

	/** Under "Questions from", once My mistakes is chosen */
	const mistakesNote = $derived(
		!mistakesRun || plan.error
			? undefined
			: !shown || shown.mistakes === null
				? 'Counting your mistakes…'
				: shown.mistakes
					? `${num(shown.mistakes)} you got wrong or left blank`
					: 'No mistakes to retry yet'
	);

	let check = $state<ReturnType<typeof TurnstileCheck>>();
	let token = $state<string | null>(null);
	let starting = $state(false);
	let startError = $state('');
	const CHECK_PENDING =
		'The bot check is not done yet. If it shows a box, tick it. Then press Start again.';

	function setToken(value: string | null) {
		token = value;
		// The check went through: stop asking for it.
		if (value && startError === CHECK_PENDING) startError = '';
	}

	const blocker = $derived(
		!ready
			? `${levelInfo?.name ?? LEVELS[level].name} questions are coming soon. Pick another level for now.`
			: pending
				? 'Continue or discard your exam in progress first.'
				: mistakesRun && shown?.mistakes === 0
					? 'You have no mistakes to retry here. Pick New questions instead.'
					: practice && !mistakesRun && shown?.total === 0
						? topicInfo
							? 'There are no questions for this topic yet. Pick another topic.'
							: 'There are no questions for this subject yet. Pick another subject.'
						: over
							? `This ${noun} needs ${num(total)} questions, but you have ${num(left)} left today. Pick fewer questions, or come back tomorrow.`
							: ''
	);
	const startLabel = $derived(practice ? 'Start practice' : 'Start exam');

	async function start() {
		startError = '';
		if (!token) {
			startError = CHECK_PENDING;
			return;
		}
		starting = true;
		try {
			const created = await createExam({
				...choice,
				timed: practice ? false : timed,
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
				// The exam whose mistakes were picked is gone: retry every exam's mistakes instead.
				if (error.status === 404 && choice.fromExam) fromExam = null;
				startError = error.message;
			} else {
				startError = `We could not start the ${noun}. Check your connection, then try again.`;
			}
		}
	}

	let confirmDiscard = $state(false);
	/** What the discard dialog calls the pending session, fixed while it is open. */
	let discardWord = $state<'exam' | 'practice'>('exam');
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
	<title>{practice ? 'New practice' : 'New exam'} · Oplan Aral</title>
</svelte:head>

<PageHeader title={practice ? 'New practice' : data.head.title} />

{#snippet subjectPicker()}
	<OptionRow label="Subject">
		<Segmented
			label="Subject"
			bind:value={
				() => (mistakesRun ? (wholeScope ? 'all' : practiceSubject) : subject),
				(v) => pickSubject(v)
			}
			options={[
				// A mistakes practice can take every subject in scope at once
				...(offerAll ? [{ value: 'all' as const, label: 'All' }] : []),
				...(mistakesRun ? pickable : examSubjects).map((s) => ({
					value: s.slug,
					label: SUBJECTS[s.slug].short
				}))
			]}
		/>
	</OptionRow>
{/snippet}

{#if !runningChecked}
	<!-- Skeleton in the shape of the form and its summary, as the auth gate draws them -->
	<div
		class="grid grid-cols-1 items-start gap-3.5 lg:grid-cols-[minmax(0,1fr)_21rem]"
		aria-busy="true"
	>
		<div class="card-surface flex flex-col gap-4 p-[18px]" aria-hidden="true">
			{#each { length: 5 }, k (k)}
				<div class="flex items-center justify-between gap-4">
					<div class="h-4 w-24 rounded bg-muted motion-safe:animate-pulse"></div>
					<div class="h-10 w-40 rounded-full bg-muted motion-safe:animate-pulse"></div>
				</div>
			{/each}
		</div>
		<div class="card-surface flex flex-col gap-3 p-[18px]" aria-hidden="true">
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
			<h2 id="pending-title" class="text-sm font-semibold">
				{pending.mode === 'practice'
					? 'You have a practice in progress'
					: 'You have an exam in progress'}
			</h2>
			<p class="text-sm text-muted-foreground">
				{examTitle(pending)}, {pending.answered ?? 0} of {pending.questionCount} answered. Continue it,
				or discard it to start a new one.
			</p>
		</div>
		<div class="flex flex-wrap gap-2">
			<Button href={resolve(`app/exams/${pending.id}`)} class={pill}>
				{pending.mode === 'practice' ? 'Continue practice' : 'Continue exam'}
				<ArrowRight data-icon="inline-end" />
			</Button>
			<Button
				variant="ghost"
				class={pill}
				onclick={() => {
					discardWord = pending?.mode === 'practice' ? 'practice' : 'exam';
					confirmDiscard = true;
				}}
			>
				{pending.mode === 'practice' ? 'Discard practice' : 'Discard exam'}
			</Button>
		</div>
	</section>
{/if}

{#if runningChecked}
	<div class="grid grid-cols-1 items-start gap-3.5 lg:grid-cols-[minmax(0,1fr)_21rem]">
		<!-- The form is the page's main content, so it shows at first paint with no entrance. (A
		     hidden-then-revealed form pushed LCP to 4.3s on a slow phone.) -->
		<Panel>
			<div class="-my-1.5">
				<OptionRow label="Mode" note={practice ? 'Answers as you go' : 'Answers at the end'}>
					<Segmented
						label="Mode"
						bind:value={mode}
						onchange={pickMode}
						options={[
							{ value: 'mock', label: 'Mock exam' },
							{ value: 'practice', label: 'Practice' }
						]}
					/>
				</OptionRow>
				<OptionRow label="Exam">
					<Segmented
						label="Exam"
						bind:value={() => level, (v) => pickLevel(v)}
						options={levels.map((l) => ({ value: l.slug, label: LEVELS[l.slug].short }))}
					/>
				</OptionRow>
				{#if !ready}
					<Alert.Root class="mb-3">
						<Info />
						<Alert.Title>{LEVELS[level].name} questions are coming soon</Alert.Title>
						<Alert.Description>
							We are still building this question bank. You can look around, but exams at this level
							cannot start yet.
						</Alert.Description>
					</Alert.Root>
				{/if}

				{#if practice}
					<OptionRow label="Questions from" note={mistakesNote}>
						<Segmented
							label="Questions from"
							bind:value={source}
							options={[
								{ value: 'fresh', label: 'New questions' },
								{ value: 'mistakes', label: 'My mistakes' }
							]}
						/>
					</OptionRow>
					{#if mistakesRun && fromExam}
						<!-- One exam's mistakes; the button widens it to every exam of the level -->
						<OptionRow
							label={sourceExam
								? `From your ${examTitle(sourceExam)} on ${shortDate(sourceExam.date)}`
								: fromRecord.error
									? 'From one of your exams'
									: 'Loading the exam…'}
						>
							<Button
								type="button"
								variant="secondary"
								class={cn(pill, 'pointer-fine:min-h-9')}
								onclick={useAllExams}
							>
								Use all my exams
							</Button>
						</OptionRow>
					{/if}
					{@render subjectPicker()}
					{#if source === 'fresh'}
						<OptionRow label="Topic" for="topic">
							<NativeSelect
								id="topic"
								label="Topic"
								variant="field"
								options={topicOptions}
								bind:value={topic}
								class="w-72 max-w-full"
							/>
						</OptionRow>
					{/if}
				{:else}
					<OptionRow label="Type">
						<Segmented
							label="Exam type"
							bind:value={type}
							options={[
								{ value: 'full', label: 'Full exam' },
								{ value: 'subject', label: 'One subject' }
							]}
						/>
					</OptionRow>
					{#if type === 'subject'}
						{@render subjectPicker()}
					{/if}
				{/if}

				<OptionRow label={examType === 'full' && !practice ? 'Questions per subject' : 'Questions'}>
					<Segmented
						label={examType === 'full' ? 'Questions per subject' : 'Questions'}
						bind:value={count}
						onchange={pickCount}
						options={(practice ? PRACTICE_COUNTS : counts).map((n) => ({
							value: n,
							label: String(n)
						}))}
					/>
				</OptionRow>
				{#if !practice}
					<OptionRow
						label="Time limit"
						for="timer"
						labelId="timer-label"
						note={timed
							? `${minutesEach} minutes${type === 'full' ? ' for each subject' : ''}`
							: 'None'}
					>
						<Switch
							id="timer"
							aria-labelledby="timer-label"
							bind:checked={timed}
							onCheckedChange={() => (touched.timed = true)}
						/>
					</OptionRow>
				{/if}

				{#if extra.length}
					<details class="group border-t py-1">
						<summary
							class="-mx-2 flex min-h-11 cursor-pointer touch-manipulation list-none items-center gap-2 rounded-xl px-2 text-sm text-muted-foreground transition-colors duration-150 hover:bg-muted [&::-webkit-details-marker]:hidden"
						>
							<ChevronRight
								class="size-4 flex-none transition-transform duration-150 group-open:rotate-90"
								aria-hidden="true"
							/>
							How your topics are picked
						</summary>
						<div class="pt-1 pb-3 pl-6 text-sm">
							<p class="max-w-[65ch] leading-relaxed text-muted-foreground">
								Half of each subject's questions are spread evenly across its topics. The other half
								go to topics you missed more in your last exam.
								{examType === 'full' ? 'These get the most:' : 'This time:'}
							</p>
							<ul class="mt-2 flex max-w-md flex-col gap-1">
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
					</details>
				{/if}
			</div>
		</Panel>

		<!-- Summary and start -->
		<Panel class="lg:sticky lg:top-0">
			<h2 class="text-lg leading-snug font-semibold tracking-[-0.02em] tabular">
				{num(total)}
				{total === 1 ? 'question' : 'questions'}{#if !practice}{timed
						? `, ${num(minutes)} minutes`
						: ', no time limit'}{/if}
			</h2>
			<p class="mt-0.5 text-sm text-muted-foreground tabular">
				{LEVELS[level].short}
				{#if !practice}
					{type === 'full' ? 'full exam' : `exam, ${subjectName(subject)}`}
				{:else if mistakesRun}
					practice, {wholeScope
						? 'all subjects'
						: subjectName(practiceSubject)}{#if shown?.mistakes && total < shown.mistakes}, from {num(
							shown.mistakes
						)} mistakes{/if}
				{:else}
					practice, {topicInfo?.name ?? subjectName(subject)}
				{/if}
			</p>

			{#if retired}
				<!-- Some graded mistakes cannot be served now: taken out of the bank, switched off, or in
				     the exam in progress -->
				<p class="mt-3 text-xs leading-relaxed text-muted-foreground">
					{num(retired.servable)} of your {num(retired.graded)} mistakes can be retried. The others can't
					be used right now.
				</p>
			{/if}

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

			<div class="mt-3">
				{#if mistakesRun}
					{#if plan.error}
						<p class="text-sm text-muted-foreground">
							{plan.error instanceof ApiError && plan.error.status < 500
								? plan.error.message
								: 'We could not count your mistakes.'}
							<button
								type="button"
								class="font-medium text-foreground underline underline-offset-4"
								onclick={plan.retry}>Try again</button
							>
						</p>
					{:else}
						<p class="text-sm text-muted-foreground">
							Retrying mistakes doesn't use your daily questions.
						</p>
					{/if}
				{:else if usage}
					<p class="text-sm text-muted-foreground tabular" aria-live="polite">
						Uses {num(total)} of your
						<span class={cn('font-medium', over ? 'text-danger' : 'text-foreground')}
							>{num(left)}</span
						> questions left today
					</p>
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
					<div
						class="h-5 w-64 max-w-full rounded bg-muted motion-safe:animate-pulse"
						aria-hidden="true"
					></div>
				{/if}
			</div>

			<!-- Cloudflare Turnstile: the server checks its token before it builds the exam -->
			<div class="mt-4">
				<TurnstileCheck bind:this={check} action="start-exam" ontoken={setToken} />
			</div>

			<div class="mt-4 flex flex-col gap-2">
				{#if !blocker}
					<Button onclick={start} disabled={starting} class={cn(pill, 'w-full')}>
						{starting ? `Starting your ${noun}…` : startLabel}
						<ArrowRight data-icon="inline-end" />
					</Button>
					<p class="text-xs leading-relaxed text-danger empty:hidden" role="status">{startError}</p>
				{:else}
					<Button disabled aria-describedby="start-blocker" class={cn(pill, 'w-full')}>
						{startLabel}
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
			</div>
		</Panel>
	</div>
{/if}

<Modal
	bind:open={confirmDiscard}
	title="Discard this {discardWord}?"
	description="Your answers will be lost. The questions it used still count toward today's limit."
>
	{#if discardError}
		<p class="text-sm text-danger" role="alert">{discardError}</p>
	{/if}
	{#snippet actions()}
		<Button variant="ghost" class={pill} onclick={() => (confirmDiscard = false)}
			>Keep {discardWord}</Button
		>
		<Button variant="destructive" class={pill} onclick={discard} disabled={discarding}>
			{discarding ? 'Discarding…' : `Discard ${discardWord}`}
		</Button>
	{/snippet}
</Modal>
