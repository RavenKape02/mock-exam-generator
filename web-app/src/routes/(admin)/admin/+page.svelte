<script lang="ts">
	// A1 Overview: bank, ready pool, runs, explanations, reports and study numbers at a glance.
	import { resolve } from '$app/paths';
	import ArrowUpRight from '@lucide/svelte/icons/arrow-up-right';
	import LoadError from '#lib/components/common/LoadError.svelte';
	import PageHeader from '#lib/components/common/PageHeader.svelte';
	import CountUp from '#lib/components/common/CountUp.svelte';
	import ScoreRing from '#lib/components/data-viz/ScoreRing.svelte';
	import BarList from '#lib/components/data-viz/BarList.svelte';
	import CountBars from '#lib/components/admin/CountBars.svelte';
	import Segmented from '#lib/components/common/Segmented.svelte';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import { Separator } from '#lib/components/ui/separator/index.js';
	import * as Table from '#lib/components/ui/table/index.js';
	import {
		getOverview,
		getStudy,
		type LevelCounts,
		type StudyAccounts,
		type StudyWeek
	} from '#lib/api/admin.js';
	import { resource } from '#lib/api/resource.svelte.js';
	import { setOpenReports } from '#lib/state/reports.svelte.js';
	import { LEVELS, LEVEL_ORDER } from '#lib/data/levels.js';
	import { SUBJECTS } from '#lib/data/subjects.js';
	import type { SubjectSlug } from '#lib/types.js';
	import { cn } from '#lib/utils.js';
	import { formatDate, formatNumber, runLabel } from '#lib/components/admin/format.js';
	import type { PageProps } from './$types';

	let { data: pageData }: PageProps = $props();

	// The overview's open-report count also updates the Reports badge in the navigation.
	const overview = resource(async (signal) => {
		const loaded = await getOverview(signal);
		setOpenReports(loaded.openReports);
		return loaded;
	});
	const data = $derived(overview.current);

	// Study numbers load on their own, so the rest of the overview never waits for them.
	const accountOptions: { value: StudyAccounts; label: string }[] = [
		{ value: 'students', label: 'Students' },
		{ value: 'test', label: 'Test accounts' }
	];
	let studyAccounts = $state<StudyAccounts>('students');
	const study = resource((signal) => getStudy(studyAccounts, signal));
	const studyData = $derived(study.current);

	const studyNote = $derived(
		[
			'Admins are never counted.',
			studyAccounts === 'students' && 'Test accounts are left out.',
			'Weeks run Monday to Sunday, Manila time.',
			'Practice sessions count as exams; score change uses full mock exams only.'
		]
			.filter(Boolean)
			.join(' ')
	);

	/** "1 student", "12 students" */
	const count = (n: number, one: string, many = `${one}s`) =>
		`${formatNumber(n)} ${n === 1 ? one : many}`;

	// A week start is a Manila date (YYYY-MM-DD); read it as that calendar day, without the year.
	const weekFormat = new Intl.DateTimeFormat('en-US', {
		month: 'short',
		day: 'numeric',
		timeZone: 'UTC'
	});
	const weekOf = (day: string) => weekFormat.format(new Date(`${day}T00:00:00Z`));

	/** A week on one line, for phones: "3 sign-ups, 12 exams started, 9 finished, 7 students" */
	const weekLine = (week: StudyWeek) =>
		[
			count(week.signUps, 'sign-up'),
			count(week.examsStarted, 'exam started', 'exams started'),
			`${formatNumber(week.examsDone)} finished`,
			count(week.activeStudents, 'student')
		].join(', ');

	/** "+6.5 points", "−2.0 points" (a real minus sign), "0.0 points" */
	const points = (change: number) =>
		`${change > 0 ? '+' : change < 0 ? '−' : ''}${Math.abs(change).toFixed(1)} points`;

	/** Each level's subjects in the order the API lists them (the level's own order), with a total. */
	const byLevel = (counts: LevelCounts) =>
		LEVEL_ORDER.map((level) => {
			const rows = Object.entries(counts[level] ?? {}).map(([subject, value]) => ({
				subject: subject as SubjectSlug,
				value: value ?? 0
			}));
			return { level, rows, total: rows.reduce((n, r) => n + r.value, 0) };
		});

	const bank = $derived(data ? byLevel(data.bankCounts) : []);
	const pool = $derived(data ? byLevel(data.poolCounts) : []);
	const poolTotal = $derived(pool.reduce((n, l) => n + l.total, 0));

	/** Share of a subject's bank questions with an explanation; 100 only when none is missing. */
	const coverage = (explained: number, total: number) =>
		total ? Math.min(explained < total ? 99 : 100, Math.round((explained / total) * 100)) : 0;

	// Per level: how many bank questions have an explanation, as one bar per subject that has questions.
	const explanations = $derived(
		data
			? bank.map(({ level, rows, total }) => {
					const counts = data.explainedCounts[level] ?? {};
					const subjects = rows
						.filter((r) => r.value > 0)
						.map((r) => ({ ...r, explained: counts[r.subject] ?? 0 }));
					return {
						level,
						total,
						explained: subjects.reduce((n, r) => n + r.explained, 0),
						rows: subjects.map((r) => ({
							label: SUBJECTS[r.subject].name,
							percent: coverage(r.explained, r.value),
							detail: `${formatNumber(r.explained)} of ${formatNumber(r.value)}`,
							color: SUBJECTS[r.subject].color
						}))
					};
				})
			: []
	);

	const latest = $derived(data?.latestRun ?? null);
	const latestRate = $derived(
		latest && latest.generated ? Math.round((latest.disagreements / latest.generated) * 100) : 0
	);

	const students = $derived(
		data
			? [
					{ label: 'Sign-ups', value: data.studentStats.signUps },
					{ label: 'Exams this week', value: data.studentStats.examsThisWeek },
					{ label: 'Active today', value: data.studentStats.activeToday }
				]
			: []
	);

	// The whole card is the link target: the heading link stretches over it.
	const linkCard =
		'card-surface relative flex flex-col p-[18px] transition-[transform,box-shadow] duration-300 ease-standard hover:-translate-y-0.5 hover:shadow-lift has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-ring';
	const stretchedLink =
		'after:absolute after:inset-0 after:rounded-[var(--radius-card)] after:content-[""] focus-visible:outline-none';

	// The Explanations card counts active bank questions, so its link opens the list on that set.
	const missingExplanationsHref = `${resolve('admin/bank')}?status=active&explanation=missing`;
</script>

<svelte:head><title>Overview · Oplan Aral admin</title></svelte:head>

<PageHeader title={pageData.head.title} description={pageData.head.description} />

{#if overview.error}
	<LoadError
		error={overview.error}
		title="We could not load the overview"
		onretry={overview.retry}
	/>
{:else if !data}
	<!-- Loading: the seven cards in grey -->
	<div class="grid grid-cols-1 gap-3.5 md:grid-cols-2 lg:grid-cols-12" aria-busy="true">
		{#each ['lg:col-span-7', 'lg:col-span-5', 'lg:col-span-7', 'lg:col-span-5', 'lg:col-span-7', 'lg:col-span-5', 'md:col-span-2 lg:col-span-12'] as span, i (i)}
			<div class="card-surface flex flex-col gap-3.5 p-[18px] {span}" aria-hidden="true">
				<div class="mb-1 h-5 w-32 rounded bg-muted motion-safe:animate-pulse"></div>
				{#each [0, 1, 2, 3] as row (row)}
					<div class="flex items-center gap-3">
						<div class="size-9 flex-none rounded-xl bg-muted motion-safe:animate-pulse"></div>
						<div class="flex flex-1 flex-col gap-1.5">
							<div class="h-3.5 w-1/3 rounded bg-muted motion-safe:animate-pulse"></div>
							<div class="h-1.5 w-full rounded-full bg-muted motion-safe:animate-pulse"></div>
						</div>
					</div>
				{/each}
			</div>
		{/each}
		<span class="sr-only" role="status">Loading the overview</span>
	</div>
{:else}
	<div class="grid grid-cols-1 gap-3.5 md:grid-cols-2 lg:grid-cols-12">
		<section class="{linkCard} reveal lg:col-span-7" style="--i: 1" aria-labelledby="bank-title">
			<div class="mb-4 flex items-center justify-between gap-3">
				<h2 id="bank-title" class="text-sm font-semibold tracking-[-0.01em]">
					<a href={resolve('admin/bank')} class={stretchedLink}>Question bank</a>
				</h2>
				<span class="flex items-center gap-1 text-xs text-muted-foreground" aria-hidden="true">
					Browse <ArrowUpRight class="size-3.5" />
				</span>
			</div>

			{#each bank as level, i (level.level)}
				{#if i > 0}<Separator class="my-4" />{/if}
				<div class="mb-3 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1.5">
					<h3 class="text-xs font-medium">{LEVELS[level.level].name}</h3>
					<span class="flex items-center gap-2 text-xs text-muted-foreground tabular">
						{#if level.total}
							<span>
								<span class="font-medium text-foreground">{formatNumber(level.total)}</span>
								hand-checked questions
							</span>
						{:else}
							No questions yet
							<Badge variant="secondary">Not loaded</Badge>
						{/if}
					</span>
				</div>
				{#if level.total}
					<CountBars rows={level.rows} unit="questions" />
				{/if}
			{/each}
		</section>

		<section class="{linkCard} reveal lg:col-span-5" style="--i: 2" aria-labelledby="runs-title">
			<div class="mb-4 flex items-center justify-between gap-3">
				<h2 id="runs-title" class="text-sm font-semibold tracking-[-0.01em]">
					<a href={resolve('admin/runs')} class={stretchedLink}>Runs</a>
				</h2>
				<span class="flex items-center gap-1 text-xs text-muted-foreground" aria-hidden="true">
					All runs <ArrowUpRight class="size-3.5" />
				</span>
			</div>

			<div class="flex flex-1 flex-wrap items-center gap-x-6 gap-y-5">
				<ScoreRing
					value={data.runsDone}
					max={data.runsPlanned}
					size={136}
					stroke={11}
					label="{data.runsDone} of {data.runsPlanned} runs done"
				>
					<CountUp
						value={data.runsDone}
						class="text-[1.75rem] leading-none font-semibold tracking-[-0.03em]"
					/>
					<small class="mt-1 text-xs text-muted-foreground">of {data.runsPlanned} runs</small>
				</ScoreRing>

				<div class="min-w-44 flex-1">
					{#if latest}
						<p class="text-xs font-medium">
							Latest: {runLabel(latest.id)}
							<span class="font-normal text-muted-foreground">· {LEVELS[latest.level].name}</span>
						</p>
						<p class="text-xs text-muted-foreground">{formatDate(latest.date)}</p>
						<dl class="mt-3 grid grid-cols-[1fr_auto] gap-x-4 gap-y-2 text-xs tabular">
							<dt class="text-muted-foreground">Generated</dt>
							<dd class="text-right font-medium">{latest.generated}</dd>
							<dt class="text-muted-foreground">Disagreements</dt>
							<dd class="text-right font-medium">
								{latest.disagreements}
								<span class="font-normal text-muted-foreground">({latestRate}%)</span>
							</dd>
							<dt class="text-muted-foreground">Bank fallbacks</dt>
							<dd class="text-right font-medium">{latest.fallbacks}</dd>
						</dl>
					{:else}
						<p class="text-xs font-medium">No runs yet</p>
						<p class="mt-1 text-xs leading-relaxed text-muted-foreground">
							Runs show up here once the batch pipeline finishes one.
						</p>
					{/if}
				</div>
			</div>
		</section>

		<section class="{linkCard} reveal lg:col-span-7" style="--i: 3" aria-labelledby="pool-title">
			<div class="mb-1 flex items-center justify-between gap-3">
				<h2 id="pool-title" class="text-sm font-semibold tracking-[-0.01em]">
					<a href={resolve('admin/pool')} class={stretchedLink}>Ready pool</a>
				</h2>
				<span class="flex items-center gap-1 text-xs text-muted-foreground" aria-hidden="true">
					Browse <ArrowUpRight class="size-3.5" />
				</span>
			</div>
			<p class="mb-4 text-xs text-muted-foreground">
				Questions that passed the check, left to serve:
				<span class="font-medium text-foreground tabular">{formatNumber(poolTotal)}</span>
			</p>
			{#if poolTotal}
				{#each pool.filter((l) => l.total > 0) as level, i (level.level)}
					{#if i > 0}<Separator class="my-4" />{/if}
					<h3 class="mb-3 text-xs font-medium">{LEVELS[level.level].name}</h3>
					<CountBars rows={level.rows} unit="left" />
				{/each}
			{:else}
				<p class="text-xs text-muted-foreground">
					The pool is empty. Generated questions land here after a run checks them.
				</p>
			{/if}
		</section>

		<section
			class="card-surface reveal flex flex-col p-[18px] lg:col-span-5"
			style="--i: 4"
			aria-labelledby="students-title"
		>
			<h2 id="students-title" class="mb-4 text-sm font-semibold tracking-[-0.01em]">Students</h2>
			<dl class="grid flex-1 grid-cols-3 content-center gap-3">
				{#each students as stat (stat.label)}
					<div class="flex min-w-0 flex-col gap-1.5">
						<dt class="order-2 text-xs leading-snug text-muted-foreground">{stat.label}</dt>
						<dd
							class="order-1 text-[clamp(1.5rem,4vw,2rem)] leading-none font-semibold tracking-[-0.035em]"
						>
							<CountUp value={stat.value} />
						</dd>
					</div>
				{/each}
			</dl>
			<p class="mt-4 text-xs text-muted-foreground tabular">
				Plus {data.studentStats.testAccounts} RQ3 test
				{data.studentStats.testAccounts === 1 ? 'account' : 'accounts'}, not counted in sign-ups.
			</p>
		</section>

		<section
			class="{linkCard} reveal lg:col-span-7"
			style="--i: 5"
			aria-labelledby="explanations-title"
		>
			<div class="mb-4 flex items-center justify-between gap-3">
				<h2 id="explanations-title" class="text-sm font-semibold tracking-[-0.01em]">
					<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- resolve() plus a query -->
					<a href={missingExplanationsHref} class={stretchedLink}>Explanations</a>
				</h2>
				<span class="flex items-center gap-1 text-xs text-muted-foreground" aria-hidden="true">
					Find missing <ArrowUpRight class="size-3.5" />
				</span>
			</div>

			{#each explanations as level, i (level.level)}
				{#if i > 0}<Separator class="my-4" />{/if}
				<div class="mb-3 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1.5">
					<h3 class="text-[0.8125rem] font-medium">{LEVELS[level.level].name}</h3>
					<span class="text-xs text-muted-foreground tabular">
						{#if level.total}
							<span class="font-medium text-foreground">{formatNumber(level.explained)}</span>
							of {formatNumber(level.total)} have one
						{:else}
							No questions loaded yet.
						{/if}
					</span>
				</div>
				{#if level.total}
					<BarList rows={level.rows} />
				{/if}
			{/each}
		</section>

		<section class="{linkCard} reveal lg:col-span-5" style="--i: 6" aria-labelledby="reports-title">
			<div class="mb-4 flex items-center justify-between gap-3">
				<h2 id="reports-title" class="text-sm font-semibold tracking-[-0.01em]">
					<a href={resolve('admin/reports')} class={stretchedLink}>Reports</a>
				</h2>
				<span class="flex items-center gap-1 text-xs text-muted-foreground" aria-hidden="true">
					Review <ArrowUpRight class="size-3.5" />
				</span>
			</div>
			<div class="flex flex-1 flex-col justify-center gap-2">
				<p class="flex items-baseline gap-2">
					<CountUp
						value={data.openReports}
						class="text-[clamp(1.5rem,4vw,2rem)] leading-none font-semibold tracking-[-0.035em]"
					/>
					<span class="text-xs text-muted-foreground">
						open {data.openReports === 1 ? 'report' : 'reports'}
					</span>
				</p>
				<p class="max-w-[60ch] text-xs text-muted-foreground">
					{data.openReports
						? 'Questions students think are wrong or unclear, waiting for a look.'
						: 'No open reports. Questions students report from their answer review show up here.'}
				</p>
			</div>
		</section>

		<section
			class="card-surface reveal flex min-w-0 flex-col p-[18px] md:col-span-2 lg:col-span-12"
			style="--i: 7"
			aria-labelledby="study-title"
		>
			<div class="mb-1 flex flex-wrap items-center justify-between gap-x-3 gap-y-2.5">
				<h2 id="study-title" class="text-sm font-semibold tracking-[-0.01em]">Study numbers</h2>
				<!-- With large text the row scrolls, never the page -->
				<div class="-m-1 max-w-[calc(100%+0.5rem)] overflow-x-auto p-1">
					<Segmented label="Which accounts" options={accountOptions} bind:value={studyAccounts} />
				</div>
			</div>
			<p class="mb-5 max-w-[75ch] text-xs leading-relaxed text-muted-foreground">{studyNote}</p>
			<span class="sr-only" role="status">{study.loading ? 'Loading the study numbers' : ''}</span>

			{#if study.error}
				<LoadError
					error={study.error}
					title="We could not load the study numbers"
					onretry={study.retry}
					class="py-12 shadow-none"
				/>
			{:else if !studyData}
				<!-- Loading: the figures on the left, the 12 weeks on the right -->
				<div
					class="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-8"
					aria-hidden="true"
				>
					<div class="grid content-start gap-5 sm:grid-cols-3 lg:grid-cols-1">
						{#each [0, 1, 2] as item (item)}
							<div class="flex flex-col gap-2">
								<div class="h-3.5 w-40 rounded bg-muted motion-safe:animate-pulse"></div>
								<div class="h-6 w-24 rounded bg-muted motion-safe:animate-pulse"></div>
								<div class="h-3 w-56 max-w-full rounded bg-muted motion-safe:animate-pulse"></div>
							</div>
						{/each}
					</div>
					<div class="flex flex-col gap-2.5">
						<div class="mb-1 h-3.5 w-28 rounded bg-muted motion-safe:animate-pulse"></div>
						{#each Array.from({ length: 12 }, (_, i) => i) as row (row)}
							<div class="h-4 w-full rounded bg-muted motion-safe:animate-pulse"></div>
						{/each}
					</div>
				</div>
			{:else}
				<!-- Dimmed while the other group of accounts loads -->
				<div
					class={cn(
						'grid gap-6 transition-opacity duration-150 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-8',
						study.loading && 'opacity-60'
					)}
					aria-busy={study.loading}
				>
					<dl class="grid content-start gap-5 sm:grid-cols-3 lg:grid-cols-1">
						<div class="flex flex-col gap-1">
							<dt class="text-[0.8125rem] font-medium">Took a second exam</dt>
							{#if studyData.repeat.students && studyData.repeat.percent !== null}
								<dd class="text-2xl leading-tight font-semibold tracking-[-0.03em]">
									<CountUp value={studyData.repeat.percent} suffix="%" />
								</dd>
								<dd class="text-xs text-muted-foreground tabular">
									{formatNumber(studyData.repeat.repeaters)} of {count(
										studyData.repeat.students,
										'student'
									)}
								</dd>
							{:else}
								<dd class="text-xs text-muted-foreground">No finished exams yet.</dd>
							{/if}
						</div>
						{#each studyData.scoreChange as change (change.level)}
							<div class="flex flex-col gap-1">
								<dt class="text-[0.8125rem] font-medium">
									Score change, {LEVELS[change.level].name}
								</dt>
								{#if change.averageChange !== null}
									<dd class="text-2xl leading-tight font-semibold tracking-[-0.03em] tabular">
										{points(change.averageChange)}
									</dd>
									<dd class="text-xs text-muted-foreground tabular">
										First to latest full mock exam, {count(change.students, 'student')},
										{formatNumber(change.improved)} improved
									</dd>
								{:else}
									<dd class="text-xs text-muted-foreground">Not enough students yet (5 needed).</dd>
								{/if}
							</div>
						{/each}
					</dl>

					<div class="flex min-w-0 flex-col gap-2">
						<h3 class="text-[0.8125rem] font-medium">Last 12 weeks</h3>

						<!-- 640px and up: a table -->
						<div class="hidden sm:block">
							<Table.Root>
								<Table.Caption class="sr-only">Weekly totals, last 12 weeks</Table.Caption>
								<Table.Header>
									<Table.Row class="hover:bg-transparent">
										<Table.Head
											scope="col"
											class="h-auto px-3 py-2 align-bottom text-xs font-medium text-muted-foreground"
											>Week of</Table.Head
										>
										{#each ['Sign-ups', 'Exams started', 'Exams finished', 'Students who started an exam'] as column (column)}
											<Table.Head
												scope="col"
												class="h-auto px-3 py-2 text-right align-bottom text-xs font-medium whitespace-normal text-muted-foreground"
												>{column}</Table.Head
											>
										{/each}
									</Table.Row>
								</Table.Header>
								<Table.Body>
									{#each studyData.weeks as week, i (week.weekStart)}
										<Table.Row class="border-border/70">
											<Table.Head
												scope="row"
												class="h-auto px-3 py-2 text-[0.8125rem] font-medium tabular"
											>
												{weekOf(week.weekStart)}
												{#if i === studyData.weeks.length - 1}
													<span class="font-normal text-muted-foreground">(so far)</span>
												{/if}
											</Table.Head>
											{#each [week.signUps, week.examsStarted, week.examsDone, week.activeStudents] as value, col (col)}
												<Table.Cell class="px-3 py-2 text-right text-[0.8125rem] tabular">
													{formatNumber(value)}
												</Table.Cell>
											{/each}
										</Table.Row>
									{/each}
								</Table.Body>
							</Table.Root>
						</div>

						<!-- Phones: one line per week -->
						<ul class="flex flex-col sm:hidden">
							{#each studyData.weeks as week, i (week.weekStart)}
								<li
									class="border-b border-border/70 py-2 text-[0.8125rem] leading-snug tabular last:border-0"
								>
									<span class="font-medium"
										>{weekOf(week.weekStart)}{i === studyData.weeks.length - 1
											? ' (so far)'
											: ''}:</span
									>
									<span class="text-muted-foreground">{weekLine(week)}</span>
								</li>
							{/each}
						</ul>
					</div>
				</div>
			{/if}
		</section>
	</div>
{/if}
