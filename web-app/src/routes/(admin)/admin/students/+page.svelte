<script lang="ts">
	// Students: every account by Clerk ID only (no names or emails), newest first, 50 at a time with
	// "Show more". One box searches the accounts, or opens an exam when its ID or link is pasted. The
	// researcher marks the study accounts they gave out with the switch on each row. A table from
	// 768px; stacked rows on phones.
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { onDestroy } from 'svelte';
	import SearchIcon from '@lucide/svelte/icons/search';
	import LoadError from '#lib/components/common/LoadError.svelte';
	import PageHeader from '#lib/components/common/PageHeader.svelte';
	import Segmented from '#lib/components/common/Segmented.svelte';
	import EmptyNote from '#lib/components/admin/EmptyNote.svelte';
	import StudyAccountSwitch from '#lib/components/admin/StudyAccountSwitch.svelte';
	import * as Table from '#lib/components/ui/table/index.js';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import { ApiError } from '#lib/api/client.js';
	import { listUsers, type AdminUserQuery, type AdminUserRow } from '#lib/api/admin.js';
	import { resource } from '#lib/api/resource.svelte.js';
	import { formatDate, formatNumber } from '#lib/components/admin/format.js';
	import { cn } from '#lib/utils.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let query = $state('');

	// ---- Open an exam ----
	const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;
	/** The exam ID in the box, so a pasted results or review link works too */
	const examId = $derived(query.match(UUID)?.[0].toLowerCase());

	function openExam(event: SubmitEvent) {
		event.preventDefault();
		if (examId) void goto(resolve(`admin/exams/${examId}`));
	}

	// ---- Accounts ----
	type Who = 'all' | 'study' | 'others';
	const PAGE_SIZE = 50;

	let who = $state<Who>('all');
	/** The search sent to the server: the box's text once typing pauses */
	let search = $state('');

	let searchTimer: ReturnType<typeof setTimeout> | undefined;
	function oninput() {
		clearTimeout(searchTimer);
		// An exam ID is not a search: the list stays as it is.
		searchTimer = setTimeout(() => (search = examId ? '' : query.trim().slice(0, 64)), 300);
	}
	onDestroy(() => clearTimeout(searchTimer));

	const filters = $derived<AdminUserQuery>({
		test: who === 'all' ? undefined : who === 'study',
		q: search || undefined,
		limit: PAGE_SIZE
	});
	const filtered = $derived(who !== 'all' || search !== '');

	// The first page reloads whenever a filter changes; "Show more" adds the pages after it.
	const list = resource((signal) => listUsers(filters, signal));
	const shown = $derived(list.current?.items ?? []);
	const total = $derived(list.current?.total ?? 0);

	let loadingMore = $state(false);
	let moreError = $state('');

	async function showMore() {
		const base = list.current;
		if (!base?.nextCursor || loadingMore) return;
		const asked = filters;
		loadingMore = true;
		moreError = '';
		try {
			const page = await listUsers({ ...asked, cursor: base.nextCursor });
			// A filter may have changed while this page loaded; then it belongs to an old list. A
			// switch saved meanwhile replaces `list.current`, so the check is on the cursor instead.
			const now = list.current;
			if (filters === asked && now?.nextCursor === base.nextCursor) {
				list.set({ ...page, items: [...now.items, ...page.items] });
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

	/** Accounts whose last switch save failed, by Clerk id */
	let failed = $state<Record<string, boolean>>({});

	function saved(row: AdminUserRow) {
		const current = list.current;
		if (!current) return;
		list.set({
			...current,
			items: current.items.map((u) => (u.clerkId === row.clerkId ? row : u))
		});
	}

	function clearFilters() {
		who = 'all';
		query = '';
		search = '';
		clearTimeout(searchTimer);
	}

	const whoOptions: { value: Who; label: string }[] = [
		{ value: 'all', label: 'All' },
		{ value: 'study', label: 'Study accounts' },
		{ value: 'others', label: 'Others' }
	];
	const head = 'h-9 px-3 text-xs font-medium text-muted-foreground';
	const cell = 'px-3 py-2 text-[0.8125rem] tabular pointer-coarse:py-3.5';
	const accountHref = (u: AdminUserRow) => resolve(`admin/students/${u.clerkId}`);
	const examsDone = (n: number) => `${formatNumber(n)} ${n === 1 ? 'exam' : 'exams'} done`;
</script>

<svelte:head><title>Students · Oplan Aral admin</title></svelte:head>

<PageHeader title={data.head.title} />

{#snippet adminBadge(u: AdminUserRow)}
	{#if u.isAdmin}
		<Badge variant="secondary" class="flex-none">Admin</Badge>
	{/if}
{/snippet}

{#snippet saveError(u: AdminUserRow, className: string)}
	{#if failed[u.clerkId]}
		<p class={cn('text-xs text-destructive', className)} role="alert">Could not save. Try again.</p>
	{/if}
{/snippet}

<section class="card-surface reveal overflow-hidden" style="--i: 1" aria-label="Accounts">
	<div class="flex flex-col gap-2 border-b p-3 md:flex-row md:flex-wrap md:items-center">
		<form class="flex min-w-0 flex-1 gap-2 md:basis-72" onsubmit={openExam}>
			<div class="relative min-w-0 flex-1">
				<SearchIcon
					class="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
					aria-hidden="true"
				/>
				<Input
					type="search"
					bind:value={query}
					{oninput}
					maxlength={300}
					autocomplete="off"
					autocapitalize="none"
					spellcheck={false}
					placeholder="Clerk ID, exam ID or link"
					aria-label="Search accounts, or paste an exam ID or link"
					class="h-11 rounded-full pl-10 pointer-fine:h-9"
				/>
			</div>
			{#if examId}
				<Button type="submit" class="h-11 rounded-full px-4 pointer-fine:h-9">Open exam</Button>
			{/if}
		</form>
		<div class="-m-1 overflow-x-auto p-1">
			<Segmented label="Which accounts" options={whoOptions} bind:value={who} />
		</div>
	</div>

	{#if list.error}
		<LoadError
			class="py-6 shadow-none"
			error={list.error}
			title="We could not load the accounts"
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
					<li class="flex items-center gap-4 border-b border-border/70 py-2.5 last:border-0">
						<div class="flex flex-1 flex-col gap-1.5">
							<div class="h-4 w-48 max-w-full rounded bg-muted motion-safe:animate-pulse"></div>
							<div class="h-3.5 w-36 rounded bg-muted motion-safe:animate-pulse md:hidden"></div>
						</div>
						<div class="hidden h-4 w-24 rounded bg-muted motion-safe:animate-pulse md:block"></div>
						<div class="hidden h-4 w-24 rounded bg-muted motion-safe:animate-pulse md:block"></div>
						<div class="hidden h-4 w-10 rounded bg-muted motion-safe:animate-pulse md:block"></div>
						<div
							class="h-[18px] w-8 flex-none rounded-full bg-muted motion-safe:animate-pulse"
						></div>
					</li>
				{/each}
			</ul>
			<span class="sr-only" role="status">Loading accounts</span>
		</div>
	{:else if total === 0 && !filtered}
		<EmptyNote text="No accounts yet." />
	{:else if shown.length === 0}
		<EmptyNote text="No accounts match." action="Clear filters" onclick={clearFilters} />
	{:else}
		<div
			class="flex min-h-9 items-center justify-between gap-3 px-4 pt-1 text-xs text-muted-foreground"
		>
			<p aria-live="polite">
				<span class="font-medium text-foreground tabular">{formatNumber(total)}</span>
				{total === 1 ? 'account' : 'accounts'}
				{#if shown.length < total}
					<span class="hidden sm:inline">· showing {shown.length}</span>
				{/if}
			</p>
			{#if filtered}
				<Button
					variant="ghost"
					class="-mr-2 h-11 rounded-full px-3 pointer-fine:h-8"
					onclick={clearFilters}
				>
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
					<Table.Caption class="sr-only">Accounts, newest first</Table.Caption>
					<Table.Header>
						<Table.Row class="hover:bg-transparent">
							<Table.Head class={head}>Account</Table.Head>
							<Table.Head class="{head} w-32">Joined</Table.Head>
							<Table.Head class="{head} w-32">Last active</Table.Head>
							<Table.Head class="{head} w-28 text-right">Exams done</Table.Head>
							<Table.Head class="{head} w-36">Study account</Table.Head>
						</Table.Row>
					</Table.Header>
					<Table.Body>
						{#each shown as u (u.clerkId)}
							<Table.Row class="border-border/70">
								<Table.Cell class={cell}>
									<span class="flex min-w-0 items-center gap-2">
										<a
											href={accountHref(u)}
											title={u.clerkId}
											class="truncate text-[0.8125rem] font-medium text-foreground tabular hover:underline"
										>
											{u.clerkId}
										</a>
										{@render adminBadge(u)}
									</span>
								</Table.Cell>
								<Table.Cell class="{cell} text-muted-foreground">
									{formatDate(u.createdAt)}
								</Table.Cell>
								<Table.Cell class="{cell} text-muted-foreground">
									{formatDate(u.lastActiveAt)}
								</Table.Cell>
								<Table.Cell class="{cell} text-right">
									{formatNumber(u.examCount)}
								</Table.Cell>
								<!-- The padding holds the switch's 44px tap area inside the row (the table scrolls sideways) -->
								<Table.Cell class="{cell} whitespace-normal">
									<span class="flex flex-col items-start gap-1.5">
										<StudyAccountSwitch
											user={u}
											onsaved={saved}
											onfailed={(f) => (failed[u.clerkId] = f)}
										/>
										{@render saveError(u, '')}
									</span>
								</Table.Cell>
							</Table.Row>
						{/each}
					</Table.Body>
				</Table.Root>
			</div>

			<!-- Phones: stacked rows -->
			<ul class="flex flex-col md:hidden">
				{#each shown as u (u.clerkId)}
					<li class="flex flex-col gap-1 border-b border-border/70 px-4 py-1 last:border-0">
						<div class="flex items-center gap-3">
							<a
								href={accountHref(u)}
								class="flex min-h-11 min-w-0 flex-1 flex-col justify-center gap-0.5 rounded-xl hover:underline"
							>
								<span class="flex min-w-0 items-center gap-2">
									<span class="truncate text-[0.8125rem] font-medium tabular">{u.clerkId}</span>
									{@render adminBadge(u)}
								</span>
								<span class="text-xs text-muted-foreground tabular">
									<span class="whitespace-nowrap">Joined {formatDate(u.createdAt)}</span> ·
									<span class="whitespace-nowrap">{examsDone(u.examCount)}</span>
								</span>
							</a>
							<label
								class="flex min-h-11 flex-none items-center gap-2 text-xs text-muted-foreground"
							>
								Study
								<StudyAccountSwitch
									user={u}
									onsaved={saved}
									onfailed={(f) => (failed[u.clerkId] = f)}
								/>
							</label>
						</div>
						{@render saveError(u, 'pb-1')}
					</li>
				{/each}
			</ul>
		</div>

		{#if list.current.nextCursor}
			<div class="flex flex-col items-center gap-2 border-t p-2">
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
