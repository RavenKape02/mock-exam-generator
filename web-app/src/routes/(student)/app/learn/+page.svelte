<script lang="ts">
	// The Learn tab: today's tasks, the study days and the exam date, then every topic of the chosen
	// subject. See .impeccable/surfaces/web-app-src-routes-student-app-learn.md.
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { getLearnHome, type LearnHome } from '#lib/api/learn.js';
	import { getClerk } from '#lib/auth/clerk.js';
	import LoadError from '#lib/components/common/LoadError.svelte';
	import PageHeader from '#lib/components/common/PageHeader.svelte';
	import Segmented from '#lib/components/common/Segmented.svelte';
	import { LEVELS, LEVEL_ORDER } from '#lib/data/levels.js';
	import {
		KEEP_OPEN,
		isWaiting,
		onAtRisk,
		onSent,
		openOutbox,
		settle
	} from '#lib/state/learn-outbox.js';
	import { studyLevel } from '#lib/state/level.svelte.js';
	import type { ExamLevel, SubjectSlug } from '#lib/types.js';
	import type { PageProps } from './$types';
	import { GRID } from './grid.js';
	import Skeleton from './Skeleton.svelte';
	import StudyBoard from './StudyBoard.svelte';
	import Today from './Today.svelte';
	import Topics from './Topics.svelte';

	let { data }: PageProps = $props();

	// The level and subject are in the address, so Back and the way out of a lesson find them again.
	const asked = page.url.searchParams.get('level');
	const known = LEVEL_ORDER.find((slug) => slug === asked);
	if (known) studyLevel.current = known;

	const level = $derived(studyLevel.current);

	/** What the server last said, for each level opened on this visit */
	let homes = $state.raw<Partial<Record<ExamLevel, LearnHome>>>({});
	let error = $state.raw<unknown>(null);
	/** Some answers could not be sent yet */
	let unsaved = $state(false);
	/** and they are lost if this page closes */
	let atRisk = $state(false);
	let dateOpen = $state(false);
	let dateFailed = $state(false);
	/** The date form comes after the page: its fields weigh as much as the rest of Learn. */
	let ExamDate = $state.raw<typeof import('#lib/components/learn/ExamDate.svelte').default>();

	const home = $derived(homes[level]);

	/**
	 * The subject to open on: the one just worked on, else the weakest topic's. Kept from the first
	 * answer of each level, so a quiet reload never changes the list under the student's thumb.
	 */
	let firstSubjects = $state.raw<Partial<Record<ExamLevel, SubjectSlug>>>({});
	const subject = $derived.by(() => {
		const inAddress = page.url.searchParams.get('subject');
		const topics = home?.topics ?? [];
		return topics.find((t) => t.subject === inAddress)?.subject ?? firstSubjects[level];
	});

	function firstSubject({ topicDone, topics }: LearnHome): SubjectSlug | undefined {
		const worked = topics.find((t) => t.subject === topicDone?.subject);
		return (worked ?? topics.toSorted((a, b) => a.rank - b.rank)[0])?.subject;
	}

	function keepInAddress(query: { level: ExamLevel; subject?: SubjectSlug }) {
		// eslint-disable-next-line svelte/no-navigation-without-resolve -- resolve() plus a query
		void goto(`${resolve('app/learn')}?${new URLSearchParams(query)}`, {
			replace: true,
			reset: false
		});
	}

	// ---- Loading: the first time, "Try again", when the page is shown again, and after a send ----
	let running: AbortController | undefined;
	/** The reload that is waiting for answers to be sent, before it asks the server */
	let settling: AbortController | null = null;

	async function reload() {
		running?.abort();
		const mine = (running = new AbortController());
		const { signal } = mine;
		error = null;
		try {
			const clerk = await getClerk();
			if (signal.aborted) return;
			if (clerk.user) openOutbox(clerk.user.id);
			// A task just finished is usually on its way: without it, today's list would be old.
			if (isWaiting()) {
				settling = mine;
				await settle();
				if (settling === mine) settling = null;
				if (signal.aborted) return;
			}
			unsaved = isWaiting();
			const next = await getLearnHome(level, signal);
			const first = firstSubjects[next.level] ?? firstSubject(next);
			firstSubjects = { ...firstSubjects, [next.level]: first };
			homes = { ...homes, [next.level]: next };
			fetchDateForm().catch(() => {}); // the button tries again
		} catch (failure) {
			if (!signal.aborted) error = failure;
		}
	}

	$effect(() => {
		void level; // another level is another list
		void reload();
		return () => running?.abort();
	});

	onMount(() =>
		onSent(() => {
			if (!settling) void reload();
		})
	);
	onMount(() => onAtRisk((now) => (atRisk = now)));

	function onpageshow(event: PageTransitionEvent) {
		if (event.persisted) void reload();
	}
	function onvisibilitychange() {
		if (document.visibilityState === 'visible') void reload();
	}

	// ---- Exam date -------------------------------------------------------------------------------
	async function fetchDateForm() {
		ExamDate ??= (await import('#lib/components/learn/ExamDate.svelte')).default;
	}

	async function openDate() {
		dateFailed = false;
		try {
			await fetchDateForm();
			dateOpen = true;
		} catch {
			dateFailed = true;
		}
	}

	function onsaved(examDate: string | null, daysLeft: number | null) {
		// Shown at once, at both levels; the reload then brings the plan that goes with it.
		homes = Object.fromEntries(
			Object.entries(homes).map(([slug, h]) => [slug, { ...h, examDate, daysLeft }])
		);
		void reload();
	}
</script>

<svelte:window {onpageshow} />
<svelte:document {onvisibilitychange} />
<svelte:head>
	<title>Learn · Oplan Aral</title>
</svelte:head>

<div data-learn class="wrap-break-word">
	<PageHeader title={data.head.title}>
		{#snippet actions()}
			<!-- With large text the switch scrolls sideways in its own box, not the page. -->
			<div class="-m-1 max-w-[calc(100vw-2.5rem)] overflow-x-auto p-1">
				<Segmented
					label="Exam level"
					bind:value={
						() => level,
						(next) => {
							studyLevel.current = next;
							keepInAddress({ level: next });
						}
					}
					options={LEVEL_ORDER.map((slug) => ({ value: slug, label: LEVELS[slug].short }))}
				/>
			</div>
		{/snippet}
	</PageHeader>

	<!-- Always there, so a screen reader hears a line when it comes. -->
	<div role="status">
		{#if unsaved || atRisk}
			<p class="mx-1 mb-3.5 text-sm text-muted-foreground">
				{atRisk ? KEEP_OPEN : "Your last answers will be saved when you're back online."}
			</p>
		{/if}
		{#if dateFailed}
			<p class="mx-1 mb-3.5 text-sm text-muted-foreground">
				The date form did not load. Check your connection, then try again.
			</p>
		{/if}
	</div>

	{#if home}
		<div class={GRID}>
			<div class="flex flex-col gap-3.5">
				<Today {home} />
				<StudyBoard {home} ondate={openDate} />
			</div>
			{#if subject}
				<Topics
					{home}
					{subject}
					from={page.url.searchParams.get('topic')}
					onsubject={(next) => keepInAddress({ level, subject: next })}
				/>
			{/if}
		</div>
		{#if ExamDate}
			<ExamDate bind:open={dateOpen} saved={home.examDate} {onsaved} />
		{/if}
	{:else if error}
		<LoadError {error} title="We could not load your tasks" onretry={reload} />
	{:else}
		<Skeleton />
	{/if}
</div>
