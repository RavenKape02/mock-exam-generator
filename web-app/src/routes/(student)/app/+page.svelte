<script lang="ts">
	// S1 Dashboard. First viewport: Continue / Start hero, questions left today, last score,
	// weak topics and the score trend (see .impeccable/surfaces/…-student-app-page-svelte.md).
	import { resolve } from '$app/paths';
	import ArrowRight from '@lucide/svelte/icons/arrow-right';
	import Plus from '@lucide/svelte/icons/plus';
	import Bloom from '#lib/components/brand/Bloom.svelte';
	import CountUp from '#lib/components/common/CountUp.svelte';
	import BarList from '#lib/components/data-viz/BarList.svelte';
	import ScoreRing from '#lib/components/data-viz/ScoreRing.svelte';
	import TrendChart from '#lib/components/data-viz/TrendChart.svelte';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Empty from '#lib/components/ui/empty/index.js';
	import DailyMeter from '#lib/components/student/DailyMeter.svelte';
	import ExamListItem from '#lib/components/student/ExamListItem.svelte';
	import Panel from '#lib/components/student/Panel.svelte';
	import {
		SHORT_SUBJECT,
		examQuestionCount,
		examTypeLabel,
		num,
		percent,
		shortDate
	} from '#lib/components/student/format.js';
	import { cardLink, pill } from '#lib/components/student/styles.js';
	import LevelSwitch from '#lib/components/student/LevelSwitch.svelte';
	import LoadError from '#lib/components/common/LoadError.svelte';
	import { getDashboard } from '#lib/api/insights.js';
	import { resource } from '#lib/api/resource.svelte.js';
	import { examScore, examTitle, topicPracticeHref } from '#lib/data/exams.js';
	import { SUBJECTS } from '#lib/data/subjects.js';
	import { LEVELS } from '#lib/data/levels.js';
	import { studyLevel } from '#lib/state/level.svelte.js';
	import { cn } from '#lib/utils.js';

	/** Questions in a full exam at 60 per subject (both levels have four subjects). */
	const FULL_EXAM = 240;

	const dashboard = resource((signal) => getDashboard(studyLevel.current, signal));
	const data = $derived(dashboard.current);

	const saved = $derived(data?.inProgress ?? null);
	const savedTotal = $derived(saved ? examQuestionCount(saved) : 0);
	const left = $derived(data?.usage.left ?? 0);
	const limit = $derived(data?.usage.dailyLimit ?? 0);
	const fullExamsLeft = $derived(Math.floor(left / FULL_EXAM));

	const last = $derived(data?.latestDone ?? null);
	/** No finished exam of this level yet */
	const fresh = $derived(last === null);
	const lastScore = $derived(last ? examScore(last) : null);
	const recent = $derived(data?.recent ?? []);
	/** Full exams, oldest first: one "Overall" line (one-subject exams would skew it) */
	const fullTrend = $derived(data?.fullTrend ?? []);
	const latestFull = $derived(fullTrend.at(-1));
	const previousFull = $derived(fullTrend.at(-2));
	const trendSeries = $derived([
		{
			name: 'Overall',
			color: 'var(--brand)',
			points: fullTrend.map((t) => ({
				label: shortDate(t.date),
				value: t.percent,
				href: resolve(`app/exams/${t.id}/results`)
			}))
		}
	]);
	// The weak topics come from `last`, so its level is theirs; each row starts a topic practice.
	const weak = $derived(
		last
			? (data?.weakTopics ?? []).map((t) => ({
					label: t.name,
					percent: t.percent,
					detail: `${t.correct}/${t.total}`,
					color: SUBJECTS[t.subject].color,
					href: topicPracticeHref(last.level, t.subject, t.topic)
				}))
			: []
	);

	const heading =
		'text-[clamp(1.375rem,2.3vw,1.75rem)] leading-[1.12] font-semibold tracking-[-0.03em] text-balance';
</script>

<svelte:head>
	<title>Dashboard · Oplan Aral</title>
</svelte:head>

<!-- Loading: the dashboard's own grid with grey blocks where the cards go. The cards are as tall as
     the real ones are after a full exam, so little moves when the data arrives. -->
{#snippet skeleton()}
	<div class="grid grid-cols-1 gap-3.5 md:grid-cols-2 lg:grid-cols-12" aria-busy="true">
		<div
			class="flex min-h-50 flex-col justify-center gap-3 rounded-[var(--radius-card)] p-5 shadow-card sm:p-[26px] md:col-span-2 md:min-h-53 lg:col-span-8 lg:min-h-54.5"
			style:background="var(--hero-gradient)"
			aria-hidden="true"
		>
			<div class="h-7 w-64 max-w-[80%] rounded-lg bg-card/70 motion-safe:animate-pulse"></div>
			<div class="h-4 w-80 max-w-[90%] rounded bg-card/70 motion-safe:animate-pulse"></div>
			<div class="mt-2 h-11 w-40 rounded-full bg-card/70 motion-safe:animate-pulse"></div>
		</div>
		{#each ['min-h-54', 'min-h-55 lg:min-h-80.5', 'min-h-79.5', 'min-h-70'] as height, i (i)}
			<div
				class={cn('card-surface flex flex-col gap-3 p-4 sm:p-[18px] lg:col-span-4', height)}
				aria-hidden="true"
			>
				<div class="h-5 w-36 rounded bg-muted motion-safe:animate-pulse"></div>
				<div class="h-10 w-28 rounded-lg bg-muted motion-safe:animate-pulse"></div>
				<div class="h-2 w-full rounded-full bg-muted motion-safe:animate-pulse"></div>
				<div class="h-4 w-4/5 rounded bg-muted motion-safe:animate-pulse"></div>
			</div>
		{/each}
		<div
			class="card-surface @container p-4 sm:p-[18px] md:col-span-2 lg:col-span-12"
			aria-hidden="true"
		>
			<div class="mt-1.5 mb-5 h-5 w-32 rounded bg-muted motion-safe:animate-pulse"></div>
			<div class="grid gap-x-4 @3xl:grid-cols-2">
				{#each [0, 1] as row (row)}
					<div class="flex h-16 items-center gap-3">
						<div class="h-9 w-[3.75rem] rounded-[50%] bg-muted motion-safe:animate-pulse"></div>
						<div class="flex flex-1 flex-col gap-1.5">
							<div class="h-4 w-56 max-w-[80%] rounded bg-muted motion-safe:animate-pulse"></div>
							<div class="h-3 w-40 max-w-[60%] rounded bg-muted motion-safe:animate-pulse"></div>
						</div>
					</div>
				{/each}
			</div>
		</div>
		<span class="sr-only" role="status">Loading your dashboard</span>
	</div>
{/snippet}

<div
	class="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 pt-1 pb-3 md:pt-0 md:pb-3.5"
>
	<p class="text-sm text-muted-foreground">
		Showing your {LEVELS[studyLevel.current].name.toLowerCase()} exams
	</p>
	<LevelSwitch />
</div>

{#if dashboard.error}
	<LoadError
		error={dashboard.error}
		title="We could not load your dashboard"
		onretry={dashboard.retry}
	/>
{:else if dashboard.loading || !data}
	{@render skeleton()}
{:else}
	<div class="grid grid-cols-1 gap-3.5 md:grid-cols-2 lg:grid-cols-12">
		<!-- Hero: continue the saved exam, or start one -->
		<section
			class="reveal @container relative isolate flex min-h-[184px] items-center overflow-hidden rounded-[var(--radius-card)] p-5 shadow-card sm:p-[26px] md:col-span-2 lg:col-span-8"
			style:background="var(--hero-gradient)"
			style:--i={0}
			aria-labelledby="hero-title"
		>
			<div class="relative z-10 flex max-w-[25rem] min-w-0 flex-col items-start gap-2.5">
				{#if saved}
					<h1 id="hero-title" class={heading}>
						Continue your {LEVELS[saved.level].short.toLowerCase()}
						{saved.mode === 'practice' ? 'practice' : 'mock exam'}
					</h1>
					<p class="text-sm leading-normal text-foreground/75">
						{#if saved.mode === 'practice'}
							{examTypeLabel(saved)}, {saved.questionCount} questions. Your answers are saved.
						{:else}
							{examTypeLabel(saved)}, {saved.perSubject} questions{saved.type === 'full'
								? ' per subject'
								: ''}. Your answers and time left are saved.
						{/if}
					</p>
					<div class="mt-1 flex w-full max-w-72 flex-col gap-1.5">
						<div class="flex justify-between text-xs text-foreground/75 tabular">
							<span>{saved.answered} of {savedTotal} answered</span>
							{#if saved.timed && saved.msLeft != null}<span
									>{Math.ceil(saved.msLeft / 60_000)} min left</span
								>{/if}
						</div>
						<div class="h-1.5 overflow-hidden rounded-full bg-card/70">
							<span
								class="block h-full origin-left animate-grow-x rounded-full bg-brand [animation-delay:200ms]"
								style:width="{((saved.answered ?? 0) / savedTotal) * 100}%"
							></span>
						</div>
					</div>
					<div class="mt-2 flex flex-wrap items-center gap-2">
						<Button href={resolve(`app/exams/${saved.id}`)} class={pill}>
							{saved.mode === 'practice' ? 'Continue practice' : 'Continue exam'}
							<ArrowRight data-icon="inline-end" />
						</Button>
						<Button href={resolve('app/exams/new')} variant="ghost" class={cn(pill, 'px-4')}>
							New exam
						</Button>
					</div>
				{:else}
					<h1 id="hero-title" class={heading}>
						{fresh ? 'Start your first mock exam' : 'Start a mock exam'}
					</h1>
					<p class="text-sm leading-normal text-foreground/75">
						Take a full mock exam, or one subject at a time. After your first exam, the next ones
						give more questions to the topics you miss.
					</p>
					<Button href={resolve('app/exams/new')} class={cn(pill, 'mt-2')}>
						<Plus data-icon="inline-start" />
						Start an exam
					</Button>
				{/if}
			</div>
			<div class="pointer-events-none absolute top-1/2 right-[3%] -translate-y-1/2 @max-lg:hidden">
				<Bloom size={170} spin />
			</div>
		</section>

		<!-- Questions left today -->
		<Panel title="Questions left today" i={1} class="lg:col-span-4">
			<p class="flex flex-wrap items-baseline gap-1.5">
				<!-- The screen's one chalk-yellow mark: a marker stroke under today's number -->
				<span
					class="relative isolate inline-block text-[2.5rem] leading-none font-semibold tracking-[-0.035em]"
				>
					<span
						class="absolute inset-x-[-0.12em] bottom-[0.02em] -z-10 h-[0.4em] origin-left animate-grow-x rounded-[3px] bg-sidebar-primary/40 [animation-delay:320ms]"
						aria-hidden="true"
					></span>
					<CountUp value={left} />
				</span>
				<span class="text-sm text-muted-foreground">of {num(limit)}</span>
			</p>
			<DailyMeter {left} {limit} class="mt-4" />
			<p class="mt-3 text-xs leading-relaxed text-muted-foreground">
				Each exam and Quick 5 uses up its question count. That's enough for {fullExamsLeft} full exams
				at 60 questions per subject.
			</p>
		</Panel>

		<!-- Practice is listed in Recent exams but never scored here: with only practice done, the
		     score panels say so and the rest of the dashboard still shows. -->
		{#if recent.length === 0 && !last}
			<Panel i={2} class="md:col-span-2 lg:col-span-12">
				<Empty.Root class="py-8">
					<Empty.Header>
						<Empty.Media>
							<enhanced:img
								src="#lib/assets/art/empty-history.png"
								sizes="160px"
								alt=""
								class="h-auto w-40"
							/>
						</Empty.Media>
						<Empty.Title class="text-base font-semibold">No exams yet</Empty.Title>
						<Empty.Description>
							Your scores, weak topics and score trend show up here after your first exam.
						</Empty.Description>
					</Empty.Header>
					<Empty.Content>
						<Button href={resolve('app/exams/new')} class={pill}>Start an exam</Button>
					</Empty.Content>
				</Empty.Root>
			</Panel>
		{:else}
			<!-- Last score -->
			{#if !last || !lastScore}
				<Panel title="Last score" i={2} class="lg:col-span-4">
					<p class="text-sm leading-relaxed text-muted-foreground">
						No mock exam yet. Practice isn't scored here, so your score shows up after your first
						mock exam.
					</p>
				</Panel>
			{:else}
				<Panel title="Last score" i={2} class="lg:col-span-4">
					{#snippet action()}
						<a href={resolve(`app/exams/${last.id}/results`)} class={cardLink}>See results</a>
					{/snippet}
					<div class="flex items-center gap-5 @max-[18rem]:flex-col @max-[18rem]:items-start">
						<ScoreRing
							value={lastScore.correct}
							max={lastScore.total}
							size={120}
							stroke={11}
							label="Last score: {lastScore.percent}%"
						>
							<CountUp
								value={lastScore.percent}
								suffix="%"
								class="text-[1.625rem] leading-none font-semibold tracking-[-0.03em]"
							/>
							<span class="mt-1 text-xs text-muted-foreground tabular">
								{lastScore.correct} of {lastScore.total}
							</span>
						</ScoreRing>
						<div class="flex w-full min-w-0 flex-1 flex-col gap-2">
							<p class="text-xs text-muted-foreground">{examTitle(last)}, {shortDate(last.date)}</p>
							<ul class="flex flex-col gap-1.5">
								{#each last.subjects as s (s.slug)}
									<li class="flex items-center gap-2 text-sm">
										<span class="size-2 rounded-full" style:background={SUBJECTS[s.slug].color}
										></span>
										<span class="flex-1 truncate">{SHORT_SUBJECT[s.slug]}</span>
										<span class="font-medium tabular">{percent(s.correct, s.total)}%</span>
									</li>
								{/each}
							</ul>
						</div>
					</div>
				</Panel>
			{/if}

			<!-- Weak topics -->
			<Panel title="Topics to work on" i={3} class="lg:col-span-4">
				{#if weak.length}
					<BarList rows={weak} />
					<p class="mt-4 text-xs leading-relaxed text-muted-foreground">
						Tap a topic to practice it now. Your next exam also gives these topics more questions.
					</p>
				{:else if last}
					<p class="text-sm text-muted-foreground">No weak topics in your last exam.</p>
				{:else}
					<p class="text-sm leading-relaxed text-muted-foreground">
						Your weak topics show up here after your first mock exam.
					</p>
				{/if}
			</Panel>

			<!-- Score trend: overall score of each full exam on a 0–100 plot; points open Results -->
			<Panel title="Score trend" i={4} class="lg:col-span-4">
				{#snippet action()}
					<a href={resolve('app/progress')} class={cardLink}>
						Progress
						<ArrowRight class="size-3.5" aria-hidden="true" />
					</a>
				{/snippet}
				{#if latestFull}
					<p class="flex flex-wrap items-baseline gap-x-2 gap-y-1">
						<span class="text-[2.5rem] leading-none font-semibold tracking-[-0.035em] tabular">
							{latestFull.percent}%
						</span>
						<span class="text-xs text-muted-foreground tabular">
							{#if previousFull}
								{latestFull.percent >= previousFull.percent ? '+' : '−'}{Math.abs(
									latestFull.percent - previousFull.percent
								)} points since {shortDate(previousFull.date)}
							{:else}
								your first full exam
							{/if}
						</span>
					</p>
					<div class="mt-3">
						<TrendChart
							series={trendSeries}
							height={150}
							label="Overall score of your last {fullTrend.length} full exams"
						/>
					</div>
				{:else}
					<p class="text-sm leading-relaxed text-muted-foreground">
						Your score trend starts after your first full exam.
					</p>
				{/if}
			</Panel>

			<!-- Recent exams -->
			<Panel title="Recent exams" i={5} class="md:col-span-2 lg:col-span-12">
				{#snippet action()}
					<a href={resolve('app/exams')} class={cardLink}>See all</a>
				{/snippet}
				<ul class="-mx-2 grid grid-cols-1 gap-x-4 @3xl:grid-cols-2">
					{#each recent as e (e.id)}
						<li>
							<ExamListItem exam={e} href={resolve(`app/exams/${e.id}/results`)} />
						</li>
					{/each}
				</ul>
			</Panel>
		{/if}
	</div>
{/if}
