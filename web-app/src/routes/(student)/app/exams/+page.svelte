<script lang="ts">
	// S4 History: every finished exam, newest first, a page at a time. A table from 768px up,
	// stacked rows on phones. Rows go to Results (S5); New exam goes to S2. The filter picks full or
	// one-subject mock exams, or practice; a practice row carries a "Practice" badge.
	import { resolve } from '$app/paths';
	import ArrowRight from '@lucide/svelte/icons/arrow-right';
	import Bookmark from '@lucide/svelte/icons/bookmark';
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import Plus from '@lucide/svelte/icons/plus';
	import LoadError from '#lib/components/common/LoadError.svelte';
	import PageHeader from '#lib/components/common/PageHeader.svelte';
	import Segmented from '#lib/components/common/Segmented.svelte';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Empty from '#lib/components/ui/empty/index.js';
	import * as Table from '#lib/components/ui/table/index.js';
	import ExamListItem from '#lib/components/student/ExamListItem.svelte';
	import Panel from '#lib/components/student/Panel.svelte';
	import {
		SHORT_SUBJECT,
		examQuestionCount,
		examTypeLabel,
		percent,
		shortDate
	} from '#lib/components/student/format.js';
	import { pill } from '#lib/components/student/styles.js';
	import { ApiError } from '#lib/api/client.js';
	import { listExams, type ExamPage, type ExamQuery } from '#lib/api/exams.js';
	import { resource } from '#lib/api/resource.svelte.js';
	import { LEVELS } from '#lib/data/levels.js';
	import { examScore, examTitle } from '#lib/data/exams.js';
	import { SUBJECTS } from '#lib/data/subjects.js';
	import type { ExamType } from '#lib/types.js';
	import { cn } from '#lib/utils.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	type Filter = 'all' | ExamType | 'practice';

	const PAGE_SIZE = 20;

	let filter = $state<Filter>('all');
	const FILTERS: { value: Filter; label: string }[] = [
		{ value: 'all', label: 'All' },
		{ value: 'full', label: 'Full' },
		{ value: 'subject', label: 'One subject' },
		{ value: 'practice', label: 'Practice' }
	];

	// The filter's buttons, narrowed while the list card is under 19rem wide (a 320px phone)
	const filterFit = '[&>button]:px-2 @[19rem]:[&>button]:px-3.5';

	/** "Full" and "One subject" list mock exams only; "Practice" lists practice of any kind. */
	function filterQuery(f: Filter): Pick<ExamQuery, 'type' | 'mode'> {
		if (f === 'all') return {};
		if (f === 'practice') return { mode: 'practice' };
		return { type: f, mode: 'mock' };
	}

	// The first page reloads when the filter changes; "Show more" adds the pages after it.
	const history = resource((signal) =>
		listExams({ status: 'done', ...filterQuery(filter), limit: PAGE_SIZE }, signal)
	);
	// An unfinished exam gets a banner. It is a nicety, so a failed load just leaves it out.
	const running = resource((signal) => listExams({ status: 'in-progress', limit: 1 }, signal));

	const shown = $derived(history.current?.items ?? []);
	const saved = $derived(running.current?.items[0]);

	// The list waits for the banner's answer, so it never jumps down under a late banner. Only
	// briefly, though: once the list itself has loaded, it waits at most BANNER_GRACE_MS more, and a
	// slow banner then arrives above it.
	const BANNER_GRACE_MS = 300;
	let bannerGraceOver = $state(false);
	$effect(() => {
		if (bannerGraceOver || (history.current === undefined && history.error === undefined)) return;
		const timer = setTimeout(() => (bannerGraceOver = true), BANNER_GRACE_MS);
		return () => clearTimeout(timer);
	});
	const waitForBanner = $derived(running.loading && !bannerGraceOver);

	let loadingMore = $state(false);
	let moreError = $state('');

	async function showMore() {
		const base = history.current;
		if (!base?.nextCursor || loadingMore) return;
		loadingMore = true;
		moreError = '';
		try {
			const page: ExamPage = await listExams({
				status: 'done',
				...filterQuery(filter),
				limit: PAGE_SIZE,
				cursor: base.nextCursor
			});
			// The filter may have changed while this page loaded; then it belongs to an old list.
			if (history.current === base) {
				history.set({ items: [...base.items, ...page.items], nextCursor: page.nextCursor });
			}
		} catch (error) {
			moreError =
				error instanceof ApiError
					? error.message
					: 'Something went wrong. Check your connection, then try again.';
		} finally {
			loadingMore = false;
		}
	}

	const emptyTitle = $derived(
		filter === 'full'
			? 'No full exams yet'
			: filter === 'subject'
				? 'No one-subject exams yet'
				: filter === 'practice'
					? 'No practice yet'
					: 'No exams yet'
	);
</script>

<svelte:head>
	<title>History · Oplan Aral</title>
</svelte:head>

<PageHeader title={data.head.title} description={data.head.description}>
	{#snippet actions()}
		<!-- No count here: this list has every level, and saved questions are counted per level -->
		<Button href={resolve('app/saved')} variant="ghost" class={pill}>
			<Bookmark data-icon="inline-start" />
			Saved questions
		</Button>
		<Button href={resolve('app/exams/new')} class={pill}>
			<Plus data-icon="inline-start" />
			New exam
		</Button>
	{/snippet}
</PageHeader>

<div class="flex flex-col gap-3.5">
	{#if waitForBanner}
		<!-- Until it is known whether there is an unfinished exam (or the grace above runs out), one
		     card: the banner and the list then appear together. -->
		<Panel i={2}>
			{@render listHeading(false)}
			{@render skeleton()}
		</Panel>
	{:else}
		{#if saved}
			<div
				class="reveal card-surface flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 sm:px-[18px]"
				style:--i={1}
			>
				<p class="min-w-0 flex-1 text-sm">
					<span class="font-medium">{examTitle(saved)}</span>
					<span class="text-muted-foreground">
						is not finished: {saved.answered} of {examQuestionCount(saved)} answered.
					</span>
				</p>
				<Button
					href={resolve(`app/exams/${saved.id}`)}
					variant="secondary"
					class={cn(pill, 'min-h-10')}
				>
					{saved.mode === 'practice' ? 'Continue practice' : 'Continue exam'}
					<ArrowRight data-icon="inline-end" />
				</Button>
			</div>
		{/if}

		<!-- No entrance: it takes the place of the card above, which already had one -->
		<Panel>
			{@render listHeading(true)}

			{#if history.error}
				<LoadError
					class="shadow-none"
					error={history.error}
					title="We could not load your exams"
					onretry={history.retry}
				/>
			{:else if !history.current}
				{@render skeleton()}
			{:else if shown.length === 0}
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
						<Empty.Title class="text-base font-semibold">{emptyTitle}</Empty.Title>
						<Empty.Description>
							{filter === 'all'
								? 'Finished exams show up here with your score for each subject.'
								: 'Try another filter, or start one now.'}
						</Empty.Description>
					</Empty.Header>
					<Empty.Content>
						<Button href={resolve('app/exams/new')} class={pill}>Start an exam</Button>
					</Empty.Content>
				</Empty.Root>
			{:else}
				<!-- Dimmed while another filter loads -->
				<div
					class={cn('transition-opacity duration-150', history.loading && 'opacity-60')}
					aria-busy={history.loading}
				>
					<!-- Phones: stacked rows -->
					<ul class="-mx-2 flex flex-col md:hidden">
						{#each shown as e (e.id)}
							<li>
								<ExamListItem exam={e} href={resolve(`app/exams/${e.id}/results`)} showSubjects />
							</li>
						{/each}
					</ul>

					<!-- Tablet and up: table; the whole row is the link -->
					<div class="hidden md:block">
						<Table.Root>
							<Table.Header>
								<Table.Row class="hover:bg-transparent">
									<Table.Head>Exam</Table.Head>
									<Table.Head>Date</Table.Head>
									<Table.Head>Type</Table.Head>
									<Table.Head class="text-right">Questions</Table.Head>
									<Table.Head class="text-right">Score</Table.Head>
									<Table.Head class="hidden lg:table-cell">By subject</Table.Head>
									<Table.Head class="w-8"><span class="sr-only">Open</span></Table.Head>
								</Table.Row>
							</Table.Header>
							<Table.Body>
								{#each shown as e (e.id)}
									{@const score = examScore(e)}
									<Table.Row class="group relative">
										<Table.Cell class="py-3.5 font-medium">
											<a
												href={resolve(`app/exams/${e.id}/results`)}
												class="inline-flex items-center gap-2 rounded-sm after:absolute after:inset-0 after:content-['']"
											>
												{LEVELS[e.level].name}
												{#if e.mode === 'practice'}
													<Badge variant="secondary">Practice</Badge>
												{/if}
												<span class="sr-only"
													>, {examTypeLabel(e)}, {shortDate(e.date)}. See results</span
												>
											</a>
										</Table.Cell>
										<Table.Cell class="text-muted-foreground tabular"
											>{shortDate(e.date)}</Table.Cell
										>
										<Table.Cell>{examTypeLabel(e)}</Table.Cell>
										<Table.Cell class="text-right tabular">{examQuestionCount(e)}</Table.Cell>
										<Table.Cell class="text-right tabular">
											<span class="font-semibold">{score.percent}%</span>
											<span class="ml-1 text-xs text-muted-foreground">
												{score.correct}/{score.total}
											</span>
										</Table.Cell>
										<Table.Cell class="hidden lg:table-cell">
											<span class="flex gap-3.5 text-xs text-muted-foreground">
												{#each e.subjects as s (s.slug)}
													<span class="inline-flex items-center gap-1.5 tabular">
														<span
															class="size-1.5 rounded-full"
															style:background={SUBJECTS[s.slug].color}
														></span>
														{SHORT_SUBJECT[s.slug]}
														<span class="font-medium text-foreground">
															{percent(s.correct, s.total)}%
														</span>
													</span>
												{/each}
											</span>
										</Table.Cell>
										<Table.Cell class="text-right">
											<ChevronRight
												class="ml-auto size-4 text-muted-foreground transition-transform duration-150 group-hover:translate-x-0.5"
												aria-hidden="true"
											/>
										</Table.Cell>
									</Table.Row>
								{/each}
							</Table.Body>
						</Table.Root>
					</div>
				</div>

				{#if history.current.nextCursor}
					<div class="mt-3 flex flex-col items-center gap-2 border-t border-border pt-3">
						{#if moreError}
							<p class="text-center text-sm text-destructive" role="alert">{moreError}</p>
						{/if}
						<Button
							variant="secondary"
							class={cn(pill, 'min-h-10')}
							onclick={showMore}
							disabled={loadingMore || history.loading}
						>
							{loadingMore ? 'Loading…' : moreError ? 'Try again' : 'Show more exams'}
						</Button>
					</div>
				{/if}
			{/if}
		</Panel>
	{/if}
</div>

<!-- The list card's heading row: the count (grey until the list shows) and the filter. In the
     placeholder card the filter is a grey pill of the same size; the real one appears with the
     list, so its sliding indicator starts once, where it stays. -->
{#snippet listHeading(live: boolean)}
	<div class="mb-3 flex flex-wrap items-center justify-between gap-3">
		<h2 class="text-sm font-semibold tracking-[-0.01em]">
			{#if live && history.current}
				{shown.length}{history.current.nextCursor ? '+' : ''}
				{shown.length === 1 ? 'exam' : 'exams'}
			{:else}
				<span class="sr-only">Finished exams</span>
				<span class="block h-4 w-16 rounded bg-muted motion-safe:animate-pulse" aria-hidden="true"
				></span>
			{/if}
		</h2>
		<!-- With large text the row scrolls, never the page -->
		<div class="-m-1 max-w-[calc(100%+0.5rem)] overflow-x-auto p-1">
			{#if live}
				<!-- Four options: on a 320px phone they only fit with tighter padding -->
				<Segmented label="Show" bind:value={filter} options={FILTERS} class={filterFit} />
			{:else}
				<div
					class="inline-flex flex-none rounded-full bg-muted p-[3px] motion-safe:animate-pulse"
					aria-hidden="true"
				>
					{#each FILTERS as option (option.value)}
						<span
							class="invisible grid min-h-11 place-items-center px-2 text-[0.8125rem] font-medium whitespace-nowrap @[19rem]:px-3.5 pointer-fine:min-h-9"
							>{option.label}</span
						>
					{/each}
				</div>
			{/if}
		</div>
	</div>
{/snippet}

<!-- Loading: grey rows shaped like the phone list and the table -->
{#snippet skeleton()}
	<div aria-busy="true">
		<ul class="flex flex-col md:hidden" aria-hidden="true">
			{#each [0, 1, 2, 3] as row (row)}
				<li class="flex items-center gap-3 py-2.5">
					<div class="h-9 w-[3.75rem] rounded-[50%] bg-muted motion-safe:animate-pulse"></div>
					<div class="flex flex-1 flex-col gap-1.5">
						<div class="h-4 w-48 max-w-[85%] rounded bg-muted motion-safe:animate-pulse"></div>
						<div class="h-3 w-36 max-w-[65%] rounded bg-muted motion-safe:animate-pulse"></div>
					</div>
				</li>
			{/each}
		</ul>
		<ul class="hidden flex-col md:flex" aria-hidden="true">
			{#each [0, 1, 2, 3, 4] as row (row)}
				<li class="flex items-center gap-4 border-b border-border py-3.5 last:border-0">
					<div class="h-4 w-32 rounded bg-muted motion-safe:animate-pulse"></div>
					<div class="h-4 w-16 rounded bg-muted motion-safe:animate-pulse"></div>
					<div class="h-4 w-20 rounded bg-muted motion-safe:animate-pulse"></div>
					<div class="ml-auto h-4 w-12 rounded bg-muted motion-safe:animate-pulse"></div>
					<div class="hidden h-4 w-48 rounded bg-muted motion-safe:animate-pulse lg:block"></div>
				</li>
			{/each}
		</ul>
		<span class="sr-only" role="status">Loading your exams</span>
	</div>
{/snippet}
