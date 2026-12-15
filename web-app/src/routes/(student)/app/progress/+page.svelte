<script lang="ts">
	// S7 Progress for the chosen level: score trend per subject (points open Results), accuracy
	// per topic across all exams, and the weakest topics with a link to retry the level's mistakes.
	import { resolve } from '$app/paths';
	import Bookmark from '@lucide/svelte/icons/bookmark';
	import Plus from '@lucide/svelte/icons/plus';
	import RotateCcw from '@lucide/svelte/icons/rotate-ccw';
	import LoadError from '#lib/components/common/LoadError.svelte';
	import PageHeader from '#lib/components/common/PageHeader.svelte';
	import Segmented from '#lib/components/common/Segmented.svelte';
	import BarList from '#lib/components/data-viz/BarList.svelte';
	import TrendChart from '#lib/components/data-viz/TrendChart.svelte';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Empty from '#lib/components/ui/empty/index.js';
	import LevelSwitch from '#lib/components/student/LevelSwitch.svelte';
	import Panel from '#lib/components/student/Panel.svelte';
	import WeakTopicList from '#lib/components/student/WeakTopicList.svelte';
	import { SHORT_SUBJECT, percent, shortDate } from '#lib/components/student/format.js';
	import { pill } from '#lib/components/student/styles.js';
	import { getProgress, type TrendPoint } from '#lib/api/insights.js';
	import { resource } from '#lib/api/resource.svelte.js';
	import { mistakesPracticeHref } from '#lib/data/exams.js';
	import { LEVELS } from '#lib/data/levels.js';
	import { SUBJECTS } from '#lib/data/subjects.js';
	import { topicName } from '#lib/data/topics.js';
	import { studyLevel } from '#lib/state/level.svelte.js';
	import type { SubjectSlug } from '#lib/types.js';
	import { cn } from '#lib/utils.js';
	import type { PageProps } from './$types';

	let { data: pageData }: PageProps = $props();

	type View = 'all' | SubjectSlug;

	const report = resource((signal) => getProgress(studyLevel.current, signal));
	const data = $derived(report.current);
	const level = $derived(studyLevel.current);

	// Picking a subject sets it; another level has other subjects, so it starts again from all.
	let view = $derived<View>(studyLevel.current && 'all');

	/** The level's subjects in its own order */
	const subjectOrder = $derived(data?.subjects.map((s) => s.slug) ?? []);
	/**
	 * Nothing finished yet. The trends count mock exams only, so a student with only practice has
	 * none, yet practice still fills the topics, the weakest and the mistakes.
	 */
	const fresh = $derived(
		!!data &&
			data.subjects.every((s) => s.trend.length === 0) &&
			data.topics.every((t) => t.total === 0) &&
			data.mistakes === 0
	);

	// A full exam has every subject, so it is in every trend; a one-subject exam is in one.
	const fullIds = $derived.by(() => {
		if (!data?.subjects.length) return new Set<string>();
		const [first, ...rest] = data.subjects;
		return new Set(
			first.trend
				.map((p) => p.examId)
				.filter((id) => rest.every((s) => s.trend.some((p) => p.examId === id)))
		);
	});

	const point = (p: TrendPoint) => ({
		label: shortDate(p.date),
		value: p.percent,
		href: resolve(`app/exams/${p.examId}/results`)
	});

	// All subjects: one line each across full exams. One subject: every exam that had it.
	const series = $derived(
		(data?.subjects ?? [])
			.filter((s) => view === 'all' || s.slug === view)
			.map((s) => ({
				name: SUBJECTS[s.slug].name,
				color: SUBJECTS[s.slug].color,
				points: (view === 'all' ? s.trend.filter((p) => fullIds.has(p.examId)) : s.trend).map(point)
			}))
	);
	const hasPoints = $derived(series.some((s) => s.points.length > 0));

	// Topic accuracy across every exam that has topic results.
	const topicTotals = $derived(
		(data?.topics ?? []).map((t) => ({
			...t,
			name: topicName(level, t.subject, t.topic),
			percent: percent(t.correct, t.total)
		}))
	);

	const weakest = $derived(data?.weakest ?? []);
	const isWeak = (subject: SubjectSlug, topic: string) =>
		weakest.some((w) => w.subject === subject && w.topic === topic);

	const groups = $derived(
		subjectOrder
			.filter((slug) => view === 'all' || view === slug)
			.map((slug) => ({
				slug,
				rows: topicTotals
					.filter((t) => t.subject === slug)
					.map((t) => ({
						label: t.name,
						percent: t.percent,
						detail: `${t.correct}/${t.total}`,
						color: SUBJECTS[slug].color,
						weak: isWeak(slug, t.topic)
					}))
			}))
			.filter((g) => g.rows.length > 0)
	);
</script>

<svelte:head>
	<title>Progress · Oplan Aral</title>
</svelte:head>

<PageHeader title={pageData.head.title} description={pageData.head.description}>
	{#snippet actions()}
		<!-- The level's saved questions; the count shows once the report has loaded -->
		<Button href={resolve('app/saved')} variant="ghost" class={pill}>
			<Bookmark data-icon="inline-start" />
			Saved questions{data ? ` (${data.saved})` : ''}
		</Button>
		<Button href={resolve('app/exams/new')} class={pill}>
			<Plus data-icon="inline-start" />
			Start an exam
		</Button>
	{/snippet}
</PageHeader>

<div
	class="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 pt-1 pb-3 md:pt-0 md:pb-3.5"
>
	<p class="text-sm text-muted-foreground">
		Showing your {LEVELS[level].name.toLowerCase()} exams
	</p>
	<LevelSwitch />
</div>

{#if report.error}
	<LoadError error={report.error} title="We could not load your progress" onretry={report.retry} />
{:else if !data}
	{@render skeleton()}
{:else if fresh}
	<Panel i={1}>
		<Empty.Root class="py-10">
			<Empty.Header>
				<Empty.Media>
					<enhanced:img
						src="#lib/assets/art/empty-history.png"
						sizes="176px"
						alt=""
						class="h-auto w-44"
					/>
				</Empty.Media>
				<Empty.Title class="text-base font-semibold">Nothing to show yet</Empty.Title>
				<Empty.Description>
					Finish a {LEVELS[level].name.toLowerCase()} exam to see your score trend and how you do in each
					topic.
				</Empty.Description>
			</Empty.Header>
			<Empty.Content>
				<Button href={resolve('app/exams/new')} class={pill}>Start an exam</Button>
			</Empty.Content>
		</Empty.Root>
	</Panel>
{:else}
	<div
		class={cn(
			'grid grid-cols-1 gap-3.5 transition-opacity duration-150 md:grid-cols-2 lg:grid-cols-12',
			report.loading && 'opacity-60'
		)}
		aria-busy={report.loading}
	>
		<!-- Score trend -->
		<Panel title="Score trend" i={1} class="md:col-span-2 lg:col-span-8">
			<div class="-mx-1 mb-4 overflow-x-auto px-1 pb-1">
				<Segmented
					label="Subject"
					bind:value={view}
					options={[
						{ value: 'all', label: 'All subjects' },
						...subjectOrder.map((slug) => ({ value: slug, label: SHORT_SUBJECT[slug] }))
					]}
				/>
			</div>
			{#if hasPoints}
				<TrendChart
					{series}
					height={220}
					label="Score per {view === 'all' ? 'subject' : SUBJECTS[view].name} across exams"
				/>
			{:else}
				<p
					class="grid h-[220px] place-items-center rounded-2xl bg-muted px-6 text-center text-sm text-muted-foreground"
				>
					{view === 'all'
						? 'No full mock exams yet. Pick a subject to see your one-subject exams.'
						: `No mock exams with ${SUBJECTS[view].name} yet.`}
				</p>
			{/if}
			<p class="mt-3 text-xs text-muted-foreground">
				{view === 'all'
					? 'Full exams only. Pick a subject to include your one-subject exams.'
					: `Every exam with ${SUBJECTS[view].name}.`} Tap a point to open that exam's results.
			</p>
		</Panel>

		<!-- Weakest topics -->
		<Panel title="Weakest topics" i={2} class="md:col-span-2 lg:col-span-4 lg:self-start">
			{#if weakest.length}
				<WeakTopicList
					topics={weakest}
					{level}
					detail={(t) => `${t.correct} of ${t.total} right, ${SHORT_SUBJECT[t.subject]}`}
				/>
				<p class="mt-3 text-xs leading-relaxed text-muted-foreground">
					Tap a topic to practice it now. Your next exam also gives these topics more questions.
				</p>
			{:else}
				<p class="text-sm text-muted-foreground">
					No weak topics yet. Every topic you've answered is all right so far.
				</p>
			{/if}
			{#if data.mistakes > 0}
				<!-- Every question whose latest answer in this level was wrong or blank -->
				<Button href={mistakesPracticeHref(level)} variant="secondary" class="{pill} mt-4 w-full">
					<RotateCcw data-icon="inline-start" />
					Retry my mistakes ({data.mistakes})
				</Button>
			{:else}
				<Button href={resolve('app/exams/new')} variant="secondary" class="{pill} mt-4 w-full">
					Start a new exam
				</Button>
			{/if}
		</Panel>

		<!-- Topic accuracy -->
		<Panel title="Accuracy by topic" i={3} class="md:col-span-2 lg:col-span-12">
			{#snippet action()}
				<span class="text-xs text-muted-foreground">All exams so far</span>
			{/snippet}
			<div class="grid gap-x-10 gap-y-6 @3xl:grid-cols-2">
				{#each groups as group (group.slug)}
					<section class="flex flex-col gap-3">
						<h3 class="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
							<span class="size-2 rounded-full" style:background={SUBJECTS[group.slug].color}
							></span>
							{SUBJECTS[group.slug].name}
						</h3>
						<BarList rows={group.rows} />
					</section>
				{/each}
			</div>
		</Panel>
	</div>
{/if}

<!-- Loading: the page's own grid with grey blocks where the chart, topics and bars go -->
{#snippet skeleton()}
	<div class="grid grid-cols-1 gap-3.5 md:grid-cols-2 lg:grid-cols-12" aria-busy="true">
		<div
			class="card-surface flex flex-col gap-4 p-4 sm:p-[18px] md:col-span-2 lg:col-span-8"
			aria-hidden="true"
		>
			<div class="h-5 w-28 rounded bg-muted motion-safe:animate-pulse"></div>
			<div class="h-11 w-full max-w-md rounded-full bg-muted motion-safe:animate-pulse"></div>
			<div class="h-[220px] w-full rounded-2xl bg-muted motion-safe:animate-pulse"></div>
		</div>
		<div
			class="card-surface flex flex-col gap-2 p-4 sm:p-[18px] md:col-span-2 lg:col-span-4 lg:self-start"
			aria-hidden="true"
		>
			<div class="mb-1 h-5 w-32 rounded bg-muted motion-safe:animate-pulse"></div>
			{#each [0, 1, 2, 3] as row (row)}
				<div class="h-[60px] rounded-[14px] bg-muted motion-safe:animate-pulse"></div>
			{/each}
		</div>
		<div
			class="card-surface flex flex-col gap-4 p-4 sm:p-[18px] md:col-span-2 lg:col-span-12"
			aria-hidden="true"
		>
			<div class="h-5 w-36 rounded bg-muted motion-safe:animate-pulse"></div>
			{#each [0, 1, 2, 3] as row (row)}
				<div class="flex flex-col gap-1.5">
					<div class="h-3.5 w-1/3 rounded bg-muted motion-safe:animate-pulse"></div>
					<div class="h-2 w-full rounded-full bg-muted motion-safe:animate-pulse"></div>
				</div>
			{/each}
		</div>
		<span class="sr-only" role="status">Loading your progress</span>
	</div>
{/snippet}
