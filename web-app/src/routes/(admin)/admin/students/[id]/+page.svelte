<script lang="ts">
	// One account: when it joined, when it was last seen, its done exams, the study-account
	// switch, and its exams newest first (20 at a time, "Show more"). Each exam opens the admin
	// exam page, which lists its numbered questions.
	import { resolve } from '$app/paths';
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import Clock from '@lucide/svelte/icons/clock';
	import History from '@lucide/svelte/icons/history';
	import LoadError from '#lib/components/common/LoadError.svelte';
	import PageHeader from '#lib/components/common/PageHeader.svelte';
	import BackLink from '#lib/components/admin/BackLink.svelte';
	import StudyAccountSwitch from '#lib/components/admin/StudyAccountSwitch.svelte';
	import ExamListItem from '#lib/components/student/ExamListItem.svelte';
	import * as Empty from '#lib/components/ui/empty/index.js';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import { ApiError } from '#lib/api/client.js';
	import { getUser, listUserExams } from '#lib/api/admin.js';
	import { resource } from '#lib/api/resource.svelte.js';
	import { examTitle } from '#lib/data/exams.js';
	import { formatDate, formatNumber } from '#lib/components/admin/format.js';
	import type { PageProps } from './$types';

	let { params }: PageProps = $props();

	const account = resource((signal) => getUser(params.id, signal));
	const u = $derived(account.current?.clerkId === params.id ? account.current : undefined);

	const exams = resource((signal) => listUserExams(params.id, null, signal));
	const examItems = $derived(exams.current?.items ?? []);

	let saveFailed = $state(false);

	let loadingMore = $state(false);
	let moreError = $state('');

	async function showMore() {
		const base = exams.current;
		if (!base?.nextCursor || loadingMore) return;
		const id = params.id;
		loadingMore = true;
		moreError = '';
		try {
			const page = await listUserExams(id, base.nextCursor);
			// Another account may have opened while this page loaded; then it belongs to an old list.
			if (exams.current === base && params.id === id) {
				exams.set({ ...page, items: [...base.items, ...page.items] });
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
</script>

<svelte:head>
	<title
		>{u ? `Account ${u.clerkId}` : account.error ? 'Account not found' : 'Account'} · Oplan Aral admin</title
	>
</svelte:head>

{#if account.error && !u}
	<BackLink href={resolve('admin/students')} label="Students" />
	<LoadError
		class="mt-3"
		error={account.error}
		title="We could not load this account"
		heading
		notFound={{
			title: 'We could not find that account',
			description: 'It may have been deleted. Deleted accounts are gone for good.'
		}}
		onretry={account.retry}
	>
		{#snippet actions()}
			<Button href={resolve('admin/students')} variant="ghost" class="h-11 rounded-full px-5">
				Go to Students
			</Button>
		{/snippet}
	</LoadError>
{:else if !u}
	<!-- Loading: the heading, the details card and the exam rows in grey -->
	<div aria-busy="true">
		<div class="flex flex-col gap-2 pt-12 pb-5" aria-hidden="true">
			<div class="h-9 w-40 rounded-lg bg-muted motion-safe:animate-pulse"></div>
			<div class="h-4 w-72 max-w-[90%] rounded bg-muted motion-safe:animate-pulse"></div>
		</div>
		<div class="grid items-start gap-3.5 lg:grid-cols-12" aria-hidden="true">
			<div class="card-surface flex flex-col gap-3 p-[18px] lg:col-span-4">
				<div class="mb-1 h-5 w-20 rounded bg-muted motion-safe:animate-pulse"></div>
				{#each [0, 1, 2, 3] as row (row)}
					<div class="h-4 w-full rounded bg-muted motion-safe:animate-pulse"></div>
				{/each}
			</div>
			<div class="card-surface flex flex-col gap-2 p-[18px] lg:col-span-8">
				<div class="mb-2 h-5 w-16 rounded bg-muted motion-safe:animate-pulse"></div>
				{#each [0, 1, 2, 3] as row (row)}
					<div class="flex min-h-16 items-center gap-3 px-2">
						<div class="h-9 w-[3.75rem] rounded-[50%] bg-muted motion-safe:animate-pulse"></div>
						<div class="flex flex-1 flex-col gap-1.5">
							<div class="h-4 w-1/2 rounded bg-muted motion-safe:animate-pulse"></div>
							<div class="h-3.5 w-1/3 rounded bg-muted motion-safe:animate-pulse"></div>
						</div>
					</div>
				{/each}
			</div>
		</div>
		<span class="sr-only" role="status">Loading the account</span>
	</div>
{:else}
	<BackLink href={resolve('admin/students')} label="Students" />

	<PageHeader title="Account" description={u.clerkId} descriptionClass="tabular break-all" />

	<div class="grid items-start gap-3.5 lg:grid-cols-12">
		<section
			class="card-surface reveal p-[18px] lg:col-span-4"
			style="--i: 1"
			aria-labelledby="details-title"
		>
			<div class="mb-4 flex items-center justify-between gap-3">
				<h2 id="details-title" class="text-sm font-semibold">Details</h2>
				{#if u.isAdmin}
					<Badge variant="secondary">Admin</Badge>
				{/if}
			</div>
			<dl class="grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-2.5 text-[0.8125rem]">
				<dt class="text-muted-foreground">Joined</dt>
				<dd class="text-right font-medium tabular">{formatDate(u.createdAt)}</dd>
				<dt class="text-muted-foreground">Last active</dt>
				<dd class="text-right font-medium tabular">{formatDate(u.lastActiveAt)}</dd>
				<dt class="text-muted-foreground">Exams done</dt>
				<dd class="text-right font-medium tabular">{formatNumber(u.examCount)}</dd>
				<dt class="text-muted-foreground">Study account</dt>
				<dd class="flex min-h-11 items-center justify-end">
					<StudyAccountSwitch
						user={u}
						onsaved={(row) => account.set(row)}
						onfailed={(f) => (saveFailed = f)}
					/>
				</dd>
			</dl>
			{#if saveFailed}
				<p class="mt-2 text-right text-xs text-destructive" role="alert">
					Could not save. Try again.
				</p>
			{/if}
		</section>

		<section
			class="card-surface reveal overflow-hidden lg:col-span-8"
			style="--i: 2"
			aria-labelledby="exams-title"
		>
			<h2 id="exams-title" class="px-[18px] pt-[18px] pb-2 text-sm font-semibold">Exams</h2>

			{#if exams.error}
				<LoadError
					class="py-12 shadow-none"
					error={exams.error}
					title="We could not load the exams"
					onretry={exams.retry}
				/>
			{:else if !exams.current}
				<div class="px-2.5 pb-2.5" aria-busy="true">
					<ul class="flex flex-col" aria-hidden="true">
						{#each [0, 1, 2, 3] as row (row)}
							<li class="flex min-h-16 items-center gap-3 px-2">
								<div class="h-9 w-[3.75rem] rounded-[50%] bg-muted motion-safe:animate-pulse"></div>
								<div class="flex flex-1 flex-col gap-1.5">
									<div class="h-4 w-1/2 rounded bg-muted motion-safe:animate-pulse"></div>
									<div class="h-3.5 w-1/3 rounded bg-muted motion-safe:animate-pulse"></div>
								</div>
							</li>
						{/each}
					</ul>
					<span class="sr-only" role="status">Loading the exams</span>
				</div>
			{:else if examItems.length === 0}
				<Empty.Root class="py-12">
					<Empty.Header>
						<Empty.Media variant="icon"><History /></Empty.Media>
						<Empty.Title>No exams yet</Empty.Title>
						<Empty.Description>Discarded exams are not listed.</Empty.Description>
					</Empty.Header>
				</Empty.Root>
			{:else}
				<ul class="flex flex-col px-2.5 pb-2.5">
					{#each examItems as e (e.id)}
						<li>
							{#if e.status === 'done'}
								<ExamListItem exam={e} href={resolve(`admin/exams/${e.id}`)} />
							{:else}
								<a
									href={resolve(`admin/exams/${e.id}`)}
									class="group flex min-h-16 items-center gap-3 rounded-[14px] px-2 py-2.5 transition-colors duration-150 hover:bg-muted focus-visible:bg-muted"
								>
									<span
										class="grid h-9 w-[3.75rem] flex-none place-items-center rounded-[50%] border-[1.5px] border-dashed border-input text-muted-foreground"
										aria-hidden="true"
									>
										<Clock class="size-4" />
									</span>
									<span class="flex min-w-0 flex-1 flex-col gap-0.5">
										<span class="truncate text-sm font-medium">{examTitle(e)}</span>
										<span class="truncate text-xs text-muted-foreground tabular">
											In progress · started {formatDate(e.createdAt)}
										</span>
									</span>
									<ChevronRight
										class="size-4 flex-none text-muted-foreground transition-transform duration-150 group-hover:translate-x-0.5"
										aria-hidden="true"
									/>
								</a>
							{/if}
						</li>
					{/each}
				</ul>

				{#if exams.current.nextCursor}
					<div class="flex flex-col items-center gap-2 border-t p-3">
						{#if moreError}
							<p class="text-center text-sm text-destructive" role="alert">{moreError}</p>
						{/if}
						<Button
							variant="secondary"
							class="h-11 rounded-full px-5"
							onclick={showMore}
							disabled={loadingMore || exams.loading}
						>
							{loadingMore ? 'Loading…' : moreError ? 'Try again' : 'Show more'}
						</Button>
					</div>
				{/if}
			{/if}
		</section>
	</div>
{/if}
