<script lang="ts">
	// Reports: the questions students flagged from their answer review, newest first. The server
	// filters and pages it (50 at a time, "Show more" for the next). A table from 768px; stacked
	// rows on phones. Each row opens the question, where the report is resolved or dismissed.
	import { resolve } from '$app/paths';
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import MessageSquareWarning from '@lucide/svelte/icons/message-square-warning';
	import SearchX from '@lucide/svelte/icons/search-x';
	import LoadError from '#lib/components/common/LoadError.svelte';
	import NativeSelect from '#lib/components/common/NativeSelect.svelte';
	import PageHeader from '#lib/components/common/PageHeader.svelte';
	import Segmented from '#lib/components/common/Segmented.svelte';
	import SubjectTile from '#lib/components/admin/SubjectTile.svelte';
	import * as Table from '#lib/components/ui/table/index.js';
	import * as Empty from '#lib/components/ui/empty/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import { ApiError } from '#lib/api/client.js';
	import {
		listReports,
		type AdminReport,
		type AdminReportQuery,
		type ReportReason,
		type ReportStatus
	} from '#lib/api/reports.js';
	import { resource } from '#lib/api/resource.svelte.js';
	import { LEVELS, LEVEL_ORDER } from '#lib/data/levels.js';
	import { REASON_LABELS, REPORT_REASONS, STATUS_LABELS } from '#lib/data/reports.js';
	import { SUBJECTS } from '#lib/data/subjects.js';
	import { setOpenReports } from '#lib/state/reports.svelte.js';
	import { formatDate } from '#lib/components/admin/format.js';
	import type { ExamLevel } from '#lib/types.js';
	import { cn } from '#lib/utils.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const ALL = 'all';
	const PAGE_SIZE = 50;

	let status = $state<ReportStatus>('open');
	let level = $state<ExamLevel | typeof ALL>(ALL);
	let reason = $state<ReportReason | typeof ALL>(ALL);

	const filters = $derived<AdminReportQuery>({
		status,
		level: level === ALL ? undefined : level,
		reason: reason === ALL ? undefined : reason,
		limit: PAGE_SIZE
	});
	const filtered = $derived(level !== ALL || reason !== ALL);

	// The first page reloads whenever a filter changes; "Show more" adds the pages after it.
	// The unfiltered open queue's total is the nav badge's number, so it keeps the badge in step.
	const list = resource(async (signal) => {
		const query = filters;
		const page = await listReports(query, signal);
		if (query.status === 'open' && !query.level && !query.reason) setOpenReports(page.total);
		return page;
	});
	const shown = $derived(list.current?.items ?? []);
	const total = $derived(list.current?.total ?? 0);

	let loadingMore = $state(false);
	let moreError = $state('');

	async function showMore() {
		const base = list.current;
		if (!base?.nextCursor || loadingMore) return;
		loadingMore = true;
		moreError = '';
		try {
			const page = await listReports({ ...filters, cursor: base.nextCursor });
			// A filter may have changed while this page loaded; then it belongs to an old list.
			if (list.current === base) {
				list.set({ ...page, items: [...base.items, ...page.items] });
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

	function clearFilters() {
		level = ALL;
		reason = ALL;
	}

	// Straight to the question's Reports panel; `from` gives its back link and the edit page's
	// return a way back here.
	const href = (r: AdminReport) =>
		`${resolve(`admin/questions/${r.questionId}`)}?from=reports#reports`;
	const statusOptions = (Object.keys(STATUS_LABELS) as ReportStatus[]).map((value) => ({
		value,
		label: STATUS_LABELS[value]
	}));
	const levelOptions: { value: ExamLevel | typeof ALL; label: string }[] = [
		{ value: ALL, label: 'All' },
		...LEVEL_ORDER.map((slug) => ({ value: slug, label: LEVELS[slug].name }))
	];
	const reasonOptions: { value: ReportReason | typeof ALL; label: string }[] = [
		{ value: ALL, label: 'All' },
		...REPORT_REASONS.map((value) => ({ value, label: REASON_LABELS[value] }))
	];
	const filter = 'w-full md:w-auto md:min-w-44';

	/** "Resolved Nov 2, 2026" for a closed report */
	const closedOn = (r: AdminReport) =>
		r.resolvedAt ? `${STATUS_LABELS[r.status]} ${formatDate(r.resolvedAt)}` : '';
	const emptyTitle = $derived(
		status === 'open' ? 'No open reports' : `No ${STATUS_LABELS[status].toLowerCase()} reports yet`
	);
</script>

<!-- eslint-disable svelte/no-navigation-without-resolve -- row links use href(): resolve() plus a query and hash -->

<svelte:head><title>Reports · Oplan Aral admin</title></svelte:head>

<PageHeader title={data.head.title} description={data.head.description} />

{#snippet openCount(r: AdminReport)}
	{#if r.openCount > 1}
		<span class="text-xs text-muted-foreground tabular">{r.openCount} open on this question</span>
	{/if}
{/snippet}

<section class="card-surface reveal overflow-hidden" style="--i: 1" aria-label="Reports">
	<div class="flex flex-col gap-2.5 border-b p-3 md:flex-row md:flex-wrap md:items-center md:p-4">
		<div class="-mx-1 overflow-x-auto px-1 pb-0.5 md:flex-1">
			<Segmented label="Status" options={statusOptions} bind:value={status} />
		</div>
		<div class="grid grid-cols-2 gap-2 md:flex md:flex-wrap">
			<NativeSelect label="Level" options={levelOptions} bind:value={level} class={filter} />
			<NativeSelect label="Reason" options={reasonOptions} bind:value={reason} class={filter} />
		</div>
	</div>

	{#if list.error}
		<LoadError
			class="py-12 shadow-none"
			error={list.error}
			title="We could not load the reports"
			onretry={list.retry}
		/>
	{:else if !list.current}
		<!-- Loading: grey rows shaped like the table and the phone list -->
		<div class="p-3 md:px-4" aria-busy="true">
			<div
				class="mb-3 h-3.5 w-24 rounded bg-muted motion-safe:animate-pulse"
				aria-hidden="true"
			></div>
			<ul class="flex flex-col" aria-hidden="true">
				{#each Array.from({ length: 6 }, (_, i) => i) as row (row)}
					<li class="flex items-center gap-4 border-b border-border/70 py-3.5 last:border-0">
						<div
							class="size-9 flex-none rounded-xl bg-muted motion-safe:animate-pulse md:hidden"
						></div>
						<div class="flex flex-1 flex-col gap-1.5 md:flex-none md:basis-64">
							<div class="h-4 w-28 rounded bg-muted motion-safe:animate-pulse"></div>
							<div class="h-3.5 w-full rounded bg-muted motion-safe:animate-pulse md:hidden"></div>
						</div>
						<div class="hidden h-4 w-32 rounded bg-muted motion-safe:animate-pulse md:block"></div>
						<div
							class="hidden h-4 flex-1 rounded bg-muted motion-safe:animate-pulse md:block"
						></div>
						<div class="hidden h-4 w-20 rounded bg-muted motion-safe:animate-pulse md:block"></div>
					</li>
				{/each}
			</ul>
			<span class="sr-only" role="status">Loading reports</span>
		</div>
	{:else if total === 0 && !filtered}
		<Empty.Root class="py-14">
			<Empty.Header>
				<Empty.Media variant="icon"><MessageSquareWarning /></Empty.Media>
				<Empty.Title>{emptyTitle}</Empty.Title>
				<Empty.Description>
					{status === 'open'
						? 'When a student reports a question from their answer review, it shows up here.'
						: `Reports you ${status === 'resolved' ? 'resolve' : 'dismiss'} on a question's page show up here.`}
				</Empty.Description>
			</Empty.Header>
			{#if status !== 'open'}
				<Empty.Content>
					<Button
						variant="outline"
						class="h-11 rounded-full px-4"
						onclick={() => (status = 'open')}
					>
						Show open reports
					</Button>
				</Empty.Content>
			{/if}
		</Empty.Root>
	{:else if shown.length === 0}
		<Empty.Root class="py-14">
			<Empty.Header>
				<Empty.Media variant="icon"><SearchX /></Empty.Media>
				<Empty.Title>No reports match</Empty.Title>
				<Empty.Description>Try another level or reason, or clear the filters.</Empty.Description>
			</Empty.Header>
			<Empty.Content>
				<Button variant="outline" class="h-11 rounded-full px-4" onclick={clearFilters}>
					Clear filters
				</Button>
			</Empty.Content>
		</Empty.Root>
	{:else}
		<div
			class="flex items-center justify-between gap-3 px-4 pt-3 pb-1 text-xs text-muted-foreground"
		>
			<p aria-live="polite">
				<span class="font-medium text-foreground tabular">{total.toLocaleString('en-US')}</span>
				{STATUS_LABELS[status].toLowerCase()}
				{total === 1 ? 'report' : 'reports'}
				{#if shown.length < total}
					<span class="hidden sm:inline">· showing {shown.length}</span>
				{/if}
			</p>
			{#if filtered}
				<Button variant="ghost" class="-mr-2 h-11 rounded-full px-3" onclick={clearFilters}>
					Clear filters
				</Button>
			{/if}
		</div>

		<!-- Dimmed while other filters load -->
		<div
			class={cn('transition-opacity duration-150', list.loading && 'opacity-60')}
			aria-busy={list.loading}
		>
			<!-- Tablet and desktop: table -->
			<div class="hidden px-2 pb-2 md:block">
				<Table.Root class="table-fixed">
					<Table.Header>
						<Table.Row class="hover:bg-transparent">
							<Table.Head class="w-[38%] px-3 text-xs font-medium text-muted-foreground"
								>Question</Table.Head
							>
							<Table.Head
								class="hidden w-44 px-3 text-xs font-medium text-muted-foreground lg:table-cell"
								>Topic</Table.Head
							>
							<Table.Head class="px-3 text-xs font-medium text-muted-foreground">Report</Table.Head>
							<Table.Head class="w-32 px-3 text-right text-xs font-medium text-muted-foreground"
								>Reported</Table.Head
							>
						</Table.Row>
					</Table.Header>
					<Table.Body>
						{#each shown as r (r.id)}
							<Table.Row class="relative border-border/70 align-top">
								<Table.Cell class="px-3 py-3 whitespace-normal">
									<span class="flex min-w-0 flex-col gap-0.5">
										<a
											href={href(r)}
											class="w-fit text-[13px] font-medium text-foreground tabular after:absolute after:inset-0 after:content-[''] hover:underline focus-visible:outline-none"
										>
											{r.questionId}
										</a>
										<span class="line-clamp-2 text-[13px] text-muted-foreground">{r.stem}</span>
									</span>
								</Table.Cell>
								<Table.Cell class="hidden px-3 py-3 lg:table-cell">
									<span class="flex min-w-0 items-center gap-2">
										<span
											class="size-2 flex-none rounded-full"
											style:background={SUBJECTS[r.subject].color}
											aria-hidden="true"
										></span>
										<span class="flex min-w-0 flex-col">
											<span class="truncate text-[13px]">{r.topicName}</span>
											<span class="truncate text-xs text-muted-foreground">
												{SUBJECTS[r.subject].name} · {LEVELS[r.level].short}
											</span>
										</span>
									</span>
								</Table.Cell>
								<Table.Cell class="px-3 py-3 whitespace-normal">
									<span class="flex min-w-0 flex-col gap-0.5">
										<span class="text-[13px] font-medium">{REASON_LABELS[r.reason]}</span>
										{#if r.note}
											<span class="line-clamp-2 text-[13px] text-muted-foreground">“{r.note}”</span>
										{/if}
										{#if r.status !== 'open'}
											<span class="text-xs text-muted-foreground">
												{closedOn(r)}{r.resolutionNote ? `: ${r.resolutionNote}` : ''}
											</span>
										{/if}
										{@render openCount(r)}
									</span>
								</Table.Cell>
								<Table.Cell class="px-3 py-3 text-right text-[13px] text-muted-foreground tabular">
									{formatDate(r.createdAt)}
								</Table.Cell>
							</Table.Row>
						{/each}
					</Table.Body>
				</Table.Root>
			</div>

			<!-- Phones: stacked rows -->
			<ul class="flex flex-col p-1.5 md:hidden">
				{#each shown as r (r.id)}
					<li>
						<a
							href={href(r)}
							class="flex items-start gap-3 rounded-2xl p-2.5 transition-colors duration-150 hover:bg-muted active:bg-muted"
						>
							<SubjectTile subject={r.subject} class="mt-0.5" />
							<span class="flex min-w-0 flex-1 flex-col gap-1">
								<span class="text-[13px] leading-snug font-medium">{REASON_LABELS[r.reason]}</span>
								{#if r.note}
									<span class="line-clamp-2 text-[13px] leading-snug">“{r.note}”</span>
								{/if}
								<span class="line-clamp-1 text-xs text-muted-foreground">{r.stem}</span>
								<span class="truncate text-xs text-muted-foreground">
									<span class="tabular">{r.questionId}</span> · {formatDate(r.createdAt)}
								</span>
								{#if r.status !== 'open'}
									<span class="text-xs text-muted-foreground">{closedOn(r)}</span>
								{/if}
								{@render openCount(r)}
							</span>
							<ChevronRight
								class="mt-2.5 size-4 flex-none text-muted-foreground"
								aria-hidden="true"
							/>
						</a>
					</li>
				{/each}
			</ul>
		</div>

		{#if list.current.nextCursor}
			<div class="flex flex-col items-center gap-2 border-t p-3">
				{#if moreError}
					<p class="text-center text-sm text-destructive" role="alert">{moreError}</p>
				{/if}
				<Button
					variant="secondary"
					class="h-11 rounded-full px-5"
					onclick={showMore}
					disabled={loadingMore || list.loading}
				>
					{loadingMore
						? 'Loading…'
						: moreError
							? 'Try again'
							: `Show ${Math.min(PAGE_SIZE, total - shown.length)} more`}
				</Button>
			</div>
		{/if}
	{/if}
</section>
