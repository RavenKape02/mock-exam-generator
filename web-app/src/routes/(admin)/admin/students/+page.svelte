<script lang="ts">
	// Students: find any exam by its ID, and every account by Clerk ID only (no names or emails),
	// newest first, 50 at a time with "Show more". The researcher marks the study accounts they
	// gave out with the switch on each row. A table from 768px; stacked rows on phones.
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { onDestroy } from 'svelte';
	import SearchIcon from '@lucide/svelte/icons/search';
	import SearchX from '@lucide/svelte/icons/search-x';
	import Users from '@lucide/svelte/icons/users';
	import LoadError from '#lib/components/common/LoadError.svelte';
	import PageHeader from '#lib/components/common/PageHeader.svelte';
	import Segmented from '#lib/components/common/Segmented.svelte';
	import StudyAccountSwitch from '#lib/components/admin/StudyAccountSwitch.svelte';
	import * as Table from '#lib/components/ui/table/index.js';
	import * as Empty from '#lib/components/ui/empty/index.js';
	import * as Field from '#lib/components/ui/field/index.js';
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

	// ---- Find an exam ----
	const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;
	let examText = $state('');
	let findError = $state('');

	// Takes the first exam ID in the text, so a pasted results or review link works too.
	function openExam(event: SubmitEvent) {
		event.preventDefault();
		const id = examText.match(UUID)?.[0];
		if (!id) {
			findError = "Paste an exam ID, or a link to the exam's results or review.";
			return;
		}
		findError = '';
		void goto(resolve(`admin/exams/${id.toLowerCase()}`));
	}

	// ---- Accounts ----
	type Who = 'all' | 'study' | 'others';
	const PAGE_SIZE = 50;

	let who = $state<Who>('all');
	let query = $state('');
	/** The search sent to the server: the box's text once typing pauses */
	let search = $state('');

	let searchTimer: ReturnType<typeof setTimeout> | undefined;
	function oninput() {
		clearTimeout(searchTimer);
		searchTimer = setTimeout(() => (search = query.trim()), 300);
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
	const accountHref = (u: AdminUserRow) => resolve(`admin/students/${u.clerkId}`);
	const examsDone = (n: number) => `${formatNumber(n)} ${n === 1 ? 'exam' : 'exams'} done`;
</script>

<svelte:head><title>Students · Oplan Aral admin</title></svelte:head>

<PageHeader title={data.head.title} description={data.head.description} />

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

<div class="flex flex-col gap-3.5">
	<section class="card-surface reveal p-[18px]" style="--i: 1" aria-labelledby="find-title">
		<h2 id="find-title" class="mb-3 text-sm font-semibold">Find an exam</h2>
		<form onsubmit={openExam} novalidate>
			<Field.Field data-invalid={findError ? true : undefined}>
				<Field.Label for="exam-id">Exam ID or link</Field.Label>
				<div class="flex flex-col gap-2 sm:flex-row">
					<Input
						id="exam-id"
						bind:value={examText}
						oninput={() => {
							if (findError && UUID.test(examText)) findError = '';
						}}
						inputmode="url"
						autocomplete="off"
						autocapitalize="none"
						spellcheck={false}
						aria-invalid={findError ? 'true' : 'false'}
						aria-describedby={findError ? 'exam-id-error' : undefined}
						class="h-11 rounded-full px-4 sm:max-w-xl sm:flex-1 md:text-base"
					/>
					<Button type="submit" class="h-11 rounded-full px-5">Open exam</Button>
				</div>
				{#if findError}
					<Field.Error id="exam-id-error">{findError}</Field.Error>
				{/if}
			</Field.Field>
		</form>
	</section>

	<section
		class="card-surface reveal overflow-hidden"
		style="--i: 2"
		aria-labelledby="accounts-title"
	>
		<div class="flex flex-col gap-2.5 border-b p-3 md:flex-row md:flex-wrap md:items-center md:p-4">
			<h2 id="accounts-title" class="px-1 text-sm font-semibold md:mr-2">Accounts</h2>
			<div class="-mx-1 overflow-x-auto px-1 pb-0.5">
				<Segmented label="Which accounts" options={whoOptions} bind:value={who} />
			</div>
			<div class="relative md:ml-auto md:w-72">
				<SearchIcon
					class="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
					aria-hidden="true"
				/>
				<Input
					type="search"
					bind:value={query}
					{oninput}
					maxlength={64}
					autocomplete="off"
					spellcheck={false}
					placeholder="Search by Clerk ID"
					aria-label="Search by Clerk ID"
					class="h-11 rounded-full pl-10 md:text-base"
				/>
			</div>
		</div>

		{#if list.error}
			<LoadError
				class="py-12 shadow-none"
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
						<li class="flex items-center gap-4 border-b border-border/70 py-3.5 last:border-0">
							<div class="flex flex-1 flex-col gap-1.5">
								<div class="h-4 w-48 max-w-full rounded bg-muted motion-safe:animate-pulse"></div>
								<div class="h-3.5 w-36 rounded bg-muted motion-safe:animate-pulse md:hidden"></div>
							</div>
							<div
								class="hidden h-4 w-24 rounded bg-muted motion-safe:animate-pulse md:block"
							></div>
							<div
								class="hidden h-4 w-24 rounded bg-muted motion-safe:animate-pulse md:block"
							></div>
							<div
								class="hidden h-4 w-10 rounded bg-muted motion-safe:animate-pulse md:block"
							></div>
							<div
								class="h-[18px] w-8 flex-none rounded-full bg-muted motion-safe:animate-pulse"
							></div>
						</li>
					{/each}
				</ul>
				<span class="sr-only" role="status">Loading accounts</span>
			</div>
		{:else if total === 0 && !filtered}
			<Empty.Root class="py-14">
				<Empty.Header>
					<Empty.Media variant="icon"><Users /></Empty.Media>
					<Empty.Title>No accounts yet</Empty.Title>
					<Empty.Description>
						Accounts appear here after someone signs in for the first time.
					</Empty.Description>
				</Empty.Header>
			</Empty.Root>
		{:else if shown.length === 0}
			<Empty.Root class="py-14">
				<Empty.Header>
					<Empty.Media variant="icon"><SearchX /></Empty.Media>
					<Empty.Title>No accounts match</Empty.Title>
					<Empty.Description>Try part of another Clerk ID, or clear the filters.</Empty.Description>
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
					<span class="font-medium text-foreground tabular">{formatNumber(total)}</span>
					{total === 1 ? 'account' : 'accounts'}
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
						<Table.Caption class="sr-only">Accounts, newest first</Table.Caption>
						<Table.Header>
							<Table.Row class="hover:bg-transparent">
								<Table.Head class="px-3 text-xs font-medium text-muted-foreground"
									>Account</Table.Head
								>
								<Table.Head class="w-32 px-3 text-xs font-medium text-muted-foreground"
									>Joined</Table.Head
								>
								<Table.Head class="w-32 px-3 text-xs font-medium text-muted-foreground"
									>Last active</Table.Head
								>
								<Table.Head class="w-28 px-3 text-right text-xs font-medium text-muted-foreground"
									>Exams done</Table.Head
								>
								<Table.Head class="w-36 px-3 text-xs font-medium text-muted-foreground"
									>Study account</Table.Head
								>
							</Table.Row>
						</Table.Header>
						<Table.Body>
							{#each shown as u (u.clerkId)}
								<Table.Row class="border-border/70 align-top">
									<Table.Cell class="px-3 py-3">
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
									<Table.Cell class="px-3 py-3 text-[0.8125rem] text-muted-foreground tabular">
										{formatDate(u.createdAt)}
									</Table.Cell>
									<Table.Cell class="px-3 py-3 text-[0.8125rem] text-muted-foreground tabular">
										{formatDate(u.lastActiveAt)}
									</Table.Cell>
									<Table.Cell class="px-3 py-3 text-right text-[0.8125rem] font-medium tabular">
										{formatNumber(u.examCount)}
									</Table.Cell>
									<!-- py-3.5 holds the switch's 44px tap area inside the row (the table scrolls sideways) -->
									<Table.Cell class="px-3 py-3.5 whitespace-normal">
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
				<ul class="flex flex-col p-1.5 md:hidden">
					{#each shown as u (u.clerkId)}
						<li class="flex flex-col gap-1 border-b border-border/70 px-2.5 py-1.5 last:border-0">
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
</div>
