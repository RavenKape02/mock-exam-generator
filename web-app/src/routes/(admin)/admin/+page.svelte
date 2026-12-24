<script lang="ts">
	// A1 Overview: the numbers of the day, the questions per subject, and the study numbers.
	import { resolve } from '$app/paths';
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import LoadError from '#lib/components/common/LoadError.svelte';
	import PageHeader from '#lib/components/common/PageHeader.svelte';
	import StatStrip from '#lib/components/admin/StatStrip.svelte';
	import Segmented from '#lib/components/common/Segmented.svelte';
	import * as Table from '#lib/components/ui/table/index.js';
	import { getOverview, getStudy, type StudyAccounts, type StudyWeek } from '#lib/api/admin.js';
	import { resource } from '#lib/api/resource.svelte.js';
	import { setOpenReports } from '#lib/state/reports.svelte.js';
	import { LEVELS, LEVEL_ORDER } from '#lib/data/levels.js';
	import { SUBJECTS } from '#lib/data/subjects.js';
	import type { ExamLevel, SubjectSlug } from '#lib/types.js';
	import { cn } from '#lib/utils.js';
	import { formatNumber } from '#lib/components/admin/format.js';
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
			'Practice sessions count as exams. Score change is first to latest full mock exam.',
			'Active students started an exam that week.'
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

	/** Share of a subject's questions with an explanation; 100 only when none is missing. */
	const coverage = (explained: number, total: number) =>
		total ? Math.min(explained < total ? 99 : 100, Math.round((explained / total) * 100)) : 0;

	/** Each level's subjects in the order the API lists them (the level's own order), with totals. */
	const levels = $derived(
		data
			? LEVEL_ORDER.map((level) => {
					const rows = Object.entries(data.bankCounts[level] ?? {}).map(([slug, value]) => {
						const subject = slug as SubjectSlug;
						return {
							subject,
							bank: value ?? 0,
							explained: data.explainedCounts[level]?.[subject] ?? 0,
							pool: data.poolCounts[level]?.[subject] ?? 0
						};
					});
					const sum = (key: 'bank' | 'explained' | 'pool') => rows.reduce((n, r) => n + r[key], 0);
					return { level, rows, bank: sum('bank'), explained: sum('explained'), pool: sum('pool') };
				})
			: []
	);
	const poolTotal = $derived(levels.reduce((n, l) => n + l.pool, 0));

	const stats = $derived(
		data
			? [
					{ label: 'Open reports', value: data.openReports, href: resolve('admin/reports') },
					{
						label: 'Sign-ups',
						value: data.studentStats.signUps,
						note: data.studentStats.testAccounts
							? `+${data.studentStats.testAccounts} test`
							: undefined,
						href: resolve('admin/students')
					},
					{ label: 'Exams this week', value: data.studentStats.examsThisWeek },
					{ label: 'Active today', value: data.studentStats.activeToday },
					{
						label: 'Runs done',
						value: `${data.runsDone} of ${data.runsPlanned}`,
						href: resolve('admin/runs')
					},
					{ label: 'Ready pool', value: poolTotal, href: resolve('admin/pool') }
				]
			: []
	);

	const bankHref = (level: ExamLevel, subject?: SubjectSlug) =>
		`${resolve('admin/bank')}?level=${level}${subject ? `&subject=${subject}` : ''}`;
	// The counts are of active questions, so the link to the missing ones opens on that set.
	const missingHref = (level: ExamLevel, subject?: SubjectSlug) =>
		`${bankHref(level, subject)}&status=active&explanation=missing`;

	const head = 'h-9 px-2 text-xs sm:px-3 font-medium text-muted-foreground';
	const cell = 'px-2 py-2 text-[0.8125rem] sm:px-3 pointer-coarse:py-3';
</script>

<svelte:head><title>Overview · Oplan Aral admin</title></svelte:head>

<PageHeader title={pageData.head.title} />

{#snippet figure(label: string, value: string | null, note: string)}
	<div class="flex min-w-0 flex-col">
		<dt class="order-2 text-xs text-muted-foreground">{label}</dt>
		<dd class="order-1 text-lg leading-tight font-semibold tracking-[-0.02em] tabular">
			{value ?? '–'}
		</dd>
		<dd class="order-3 text-xs text-muted-foreground tabular">{note}</dd>
	</div>
{/snippet}

{#if overview.error}
	<LoadError
		error={overview.error}
		title="We could not load the overview"
		onretry={overview.retry}
	/>
{:else if !data}
	<!-- Loading: the number strip and the two question tables in grey -->
	<div class="flex flex-col gap-3.5" aria-busy="true">
		<div
			class="card-surface h-[4.25rem] motion-safe:animate-pulse max-sm:h-52"
			aria-hidden="true"
		></div>
		<div class="grid gap-3.5 lg:grid-cols-2" aria-hidden="true">
			{#each [0, 1] as card (card)}
				<div class="card-surface flex flex-col gap-4 p-4">
					<div class="h-4 w-32 rounded bg-muted motion-safe:animate-pulse"></div>
					{#each [0, 1, 2, 3] as row (row)}
						<div class="h-5 w-full rounded bg-muted motion-safe:animate-pulse"></div>
					{/each}
				</div>
			{/each}
		</div>
		<span class="sr-only" role="status">Loading the overview</span>
	</div>
{:else}
	<div class="flex flex-col gap-3.5">
		<StatStrip {stats} label="Today" />

		<!-- eslint-disable svelte/no-navigation-without-resolve -- bankHref and missingHref: resolve() plus a query -->
		<div class="grid items-start gap-3.5 lg:grid-cols-2">
			{#each levels as level, i (level.level)}
				<section
					class="card-surface reveal min-w-0 overflow-hidden"
					style="--i: {i + 1}"
					aria-labelledby="{level.level}-title"
				>
					<div class="flex flex-wrap items-baseline justify-between gap-x-3 px-4 pt-3.5 pb-1">
						<h2 id="{level.level}-title" class="text-sm font-semibold">
							{LEVELS[level.level].name}
						</h2>
						<p class="text-xs text-muted-foreground tabular">
							{level.bank ? `${formatNumber(level.bank)} questions` : 'No questions yet'}
						</p>
					</div>
					{#if level.bank}
						<div class="px-2 pb-1.5 sm:px-1">
							<Table.Root>
								<Table.Caption class="sr-only"
									>{LEVELS[level.level].name}: questions per subject</Table.Caption
								>
								<Table.Header>
									<Table.Row class="hover:bg-transparent">
										<Table.Head scope="col" class={head}>Subject</Table.Head>
										<Table.Head scope="col" class="{head} text-right">Total</Table.Head>
										<Table.Head scope="col" class="{head} text-right">Explained</Table.Head>
										{#if poolTotal}
											<Table.Head scope="col" class="{head} text-right">Pool</Table.Head>
										{/if}
									</Table.Row>
								</Table.Header>
								<Table.Body>
									{#each level.rows as row (row.subject)}
										<Table.Row class="relative border-border/70">
											<Table.Cell class="{cell} whitespace-normal">
												<span class="flex items-center gap-2">
													<span
														class="size-2 flex-none rounded-full"
														style:background={SUBJECTS[row.subject].color}
														aria-hidden="true"
													></span>
													<a
														href={bankHref(level.level, row.subject)}
														class="font-medium after:absolute after:inset-0 after:content-[''] hover:underline"
													>
														{SUBJECTS[row.subject].name}
													</a>
												</span>
											</Table.Cell>
											<Table.Cell class="{cell} text-right tabular"
												>{formatNumber(row.bank)}</Table.Cell
											>
											<Table.Cell class="{cell} text-right tabular">
												{#if row.explained < row.bank}
													<a
														href={missingHref(level.level, row.subject)}
														class="relative z-10 -m-2 inline-block p-2 underline underline-offset-2"
														aria-label="{coverage(
															row.explained,
															row.bank
														)}% explained. See the {formatNumber(row.bank - row.explained)} missing"
														>{coverage(row.explained, row.bank)}%</a
													>
												{:else}
													<span class="text-muted-foreground">{row.bank ? '100%' : '–'}</span>
												{/if}
											</Table.Cell>
											{#if poolTotal}
												<Table.Cell class="{cell} text-right tabular"
													>{formatNumber(row.pool)}</Table.Cell
												>
											{/if}
										</Table.Row>
									{/each}
								</Table.Body>
							</Table.Root>
						</div>
					{/if}
				</section>
			{/each}
		</div>
		<!-- eslint-enable svelte/no-navigation-without-resolve -->

		<section
			class="card-surface reveal flex min-w-0 flex-col gap-3 p-4"
			style="--i: 3"
			aria-labelledby="study-title"
		>
			<div class="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
				<h2 id="study-title" class="text-sm font-semibold">Study numbers</h2>
				<!-- With large text the row scrolls, never the page -->
				<div class="-m-1 max-w-[calc(100%+0.5rem)] overflow-x-auto p-1">
					<Segmented label="Which accounts" options={accountOptions} bind:value={studyAccounts} />
				</div>
			</div>
			<span class="sr-only" role="status">{study.loading ? 'Loading the study numbers' : ''}</span>

			{#if study.error}
				<LoadError
					error={study.error}
					title="We could not load the study numbers"
					onretry={study.retry}
					class="py-6 shadow-none"
				/>
			{:else if !studyData}
				<div class="grid gap-4 sm:grid-cols-3" aria-hidden="true">
					{#each [0, 1, 2] as item (item)}
						<div class="flex flex-col gap-2 py-0.5">
							<div class="h-5 w-24 rounded bg-muted motion-safe:animate-pulse"></div>
							<div class="h-3 w-40 max-w-full rounded bg-muted motion-safe:animate-pulse"></div>
						</div>
					{/each}
				</div>
			{:else}
				<!-- Dimmed while the other group of accounts loads -->
				<div
					class={cn('transition-opacity duration-150', study.loading && 'opacity-60')}
					aria-busy={study.loading}
				>
					<dl class="grid gap-x-4 gap-y-3 sm:grid-cols-3">
						{@render figure(
							'Took a second exam',
							studyData.repeat.students && studyData.repeat.percent !== null
								? `${studyData.repeat.percent}%`
								: null,
							studyData.repeat.students
								? `${formatNumber(studyData.repeat.repeaters)} of ${count(studyData.repeat.students, 'student')}`
								: 'no finished exams yet'
						)}
						{#each studyData.scoreChange as change (change.level)}
							{@render figure(
								`Score change, ${LEVELS[change.level].short}`,
								change.averageChange !== null ? points(change.averageChange) : null,
								change.averageChange !== null
									? `${count(change.students, 'student')}, ${formatNumber(change.improved)} improved`
									: 'needs 5 students'
							)}
						{/each}
					</dl>

					<details class="group mt-3 border-t">
						<summary
							class="-mb-2 flex min-h-11 cursor-pointer list-none items-center gap-1.5 rounded-lg text-[0.8125rem] font-medium [&::-webkit-details-marker]:hidden"
						>
							<ChevronRight
								class="size-4 flex-none text-muted-foreground transition-transform duration-150 group-open:rotate-90"
								aria-hidden="true"
							/>
							Last 12 weeks
						</summary>

						<!-- 640px and up: a table -->
						<div class="mt-2 hidden sm:block">
							<Table.Root>
								<Table.Caption class="sr-only">Weekly totals, last 12 weeks</Table.Caption>
								<Table.Header>
									<Table.Row class="hover:bg-transparent">
										<Table.Head scope="col" class={head}>Week of</Table.Head>
										{#each ['Sign-ups', 'Exams started', 'Exams finished', 'Active students'] as column (column)}
											<Table.Head scope="col" class="{head} text-right">{column}</Table.Head>
										{/each}
									</Table.Row>
								</Table.Header>
								<Table.Body>
									{#each studyData.weeks as week, i (week.weekStart)}
										<Table.Row class="border-border/70">
											<Table.Head
												scope="row"
												class="h-auto px-3 py-1.5 text-[0.8125rem] font-medium tabular"
											>
												{weekOf(week.weekStart)}
												{#if i === studyData.weeks.length - 1}
													<span class="font-normal text-muted-foreground">(so far)</span>
												{/if}
											</Table.Head>
											{#each [week.signUps, week.examsStarted, week.examsDone, week.activeStudents] as value, col (col)}
												<Table.Cell class="px-3 py-1.5 text-right text-[0.8125rem] tabular">
													{formatNumber(value)}
												</Table.Cell>
											{/each}
										</Table.Row>
									{/each}
								</Table.Body>
							</Table.Root>
						</div>

						<!-- Phones: one line per week -->
						<ul class="mt-2 flex flex-col sm:hidden">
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
						<p class="mt-2 max-w-[75ch] text-xs leading-relaxed text-muted-foreground">
							{studyNote}
						</p>
					</details>
				</div>
			{/if}
		</section>
	</div>
{/if}
