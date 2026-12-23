<script lang="ts">
	// Saved questions: the questions a student saved from their answer reviews, for the studied
	// level, newest first and a page at a time, grouped by subject. "Open" goes to the question's
	// card in its review; Remove takes it off the list at once.
	import { tick } from 'svelte';
	import { resolve } from '$app/paths';
	import ArrowRight from '@lucide/svelte/icons/arrow-right';
	import Bookmark from '@lucide/svelte/icons/bookmark';
	import ImageIcon from '@lucide/svelte/icons/image';
	import Trash from '@lucide/svelte/icons/trash-2';
	import LoadError from '#lib/components/common/LoadError.svelte';
	import PageHeader from '#lib/components/common/PageHeader.svelte';
	import Segmented from '#lib/components/common/Segmented.svelte';
	import { snippetText } from '#lib/components/exam/exam.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Empty from '#lib/components/ui/empty/index.js';
	import LevelSwitch from '#lib/components/student/LevelSwitch.svelte';
	import Panel from '#lib/components/student/Panel.svelte';
	import { shortDate } from '#lib/components/student/format.js';
	import { pill } from '#lib/components/student/styles.js';
	import { catalogLevel } from '#lib/api/catalog.svelte.js';
	import { ApiError } from '#lib/api/client.js';
	import { resource } from '#lib/api/resource.svelte.js';
	import { listSaved, unsaveItem, type SavedPage, type SavedQuestion } from '#lib/api/saved.js';
	import { LEVELS } from '#lib/data/levels.js';
	import { LEVEL_SUBJECTS, SUBJECTS } from '#lib/data/subjects.js';
	import { topicName } from '#lib/data/topics.js';
	import { studyLevel } from '#lib/state/level.svelte.js';
	import type { SubjectSlug } from '#lib/types.js';
	import { cn } from '#lib/utils.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	type Filter = 'all' | SubjectSlug;

	const PAGE_SIZE = 20;

	const level = $derived(studyLevel.current);
	// Picking a subject sets it; another level has other subjects, so it starts again from all.
	let subject = $derived<Filter>(studyLevel.current && 'all');

	/** The level's subjects in exam order, named as the catalog names them. */
	const subjects = $derived(
		catalogLevel(level)?.subjects.map((s) => ({ slug: s.slug, name: s.name, short: s.short })) ??
			LEVEL_SUBJECTS[level].map((slug) => SUBJECTS[slug])
	);
	const subjectOptions = $derived([
		{ value: 'all' as Filter, label: 'All' },
		...subjects.map((s) => ({ value: s.slug as Filter, label: s.short }))
	]);

	const query = () => ({
		level: studyLevel.current,
		subject: subject === 'all' ? undefined : subject,
		limit: PAGE_SIZE
	});
	// The first page reloads when the level or subject changes; "Show more" adds the pages after it.
	const list = resource((signal) => listSaved(query(), signal));
	/** The list's level and subject, to tell whether a late answer still belongs to it */
	const listKey = () => `${studyLevel.current}|${subject}`;

	const items = $derived(list.current?.items ?? []);

	/** One group per subject, in exam order; each keeps the newest-first order. */
	const groups = $derived.by(() => {
		const order = subjects.map((s) => s.slug as SubjectSlug);
		const extra = items.map((q) => q.subject).filter((slug) => !order.includes(slug));
		return [...order, ...new Set(extra)]
			.map((slug) => ({
				slug,
				name: subjects.find((s) => s.slug === slug)?.name ?? SUBJECTS[slug].name,
				rows: items.filter((q) => q.subject === slug)
			}))
			.filter((g) => g.rows.length > 0);
	});
	/** The rows in the order they show on the page */
	const shown = $derived(groups.flatMap((g) => g.rows));

	const subjectName = $derived(
		subject === 'all' ? null : (subjects.find((s) => s.slug === subject)?.name ?? null)
	);

	// ---- Paging ----------------------------------------------------------------------------
	let loadingMore = $state(false);
	let moreError = $state('');

	async function showMore() {
		const base = list.current;
		if (!base?.nextCursor || loadingMore) return;
		loadingMore = true;
		moreError = '';
		try {
			const page: SavedPage = await listSaved({ ...query(), cursor: base.nextCursor });
			// The level or subject may have changed while this page loaded; then it is an old list's.
			if (list.current === base) {
				list.set({ items: [...base.items, ...page.items], nextCursor: page.nextCursor });
			}
		} catch (error) {
			moreError =
				error instanceof ApiError && error.status !== 0
					? error.message
					: 'Something went wrong. Check your connection, then try again.';
		} finally {
			loadingMore = false;
		}
	}

	// ---- Removing --------------------------------------------------------------------------
	/** Read out politely by screen readers */
	let announcement = $state('');

	const rowKey = (q: SavedQuestion) => `${q.examId}-${q.index}`;
	const sameRow = (a: SavedQuestion, b: SavedQuestion) =>
		a.examId === b.examId && a.index === b.index;

	/** Read `message` out, even when it is the same as the last one. */
	async function announce(message: string) {
		announcement = '';
		await tick();
		announcement = message;
	}

	/** Focus the first row's Remove, or the empty state's heading when there are no rows. */
	async function focusFirstRow() {
		await tick();
		const first = shown[0];
		document.getElementById(first ? `remove-${rowKey(first)}` : 'saved-empty')?.focus();
	}

	/**
	 * Take the question off the list at once and move focus to the next row's Remove (the one
	 * before when it was the last, or the empty state's heading). If the server says no, it comes
	 * back where it was.
	 */
	async function remove(q: SavedQuestion) {
		const base = list.current;
		if (!base) return;
		const key = listKey();
		const at = shown.findIndex((r) => sameRow(r, q));
		const page = { items: base.items.filter((r) => !sameRow(r, q)), nextCursor: base.nextCursor };
		list.set(page);
		await tick();
		const target = shown[at] ?? shown[at - 1];
		// The last row on screen with more saved after it: the list loads again once the server
		// has removed it (the skeleton shows meanwhile), then focus goes to its first row.
		const refill = !target && !!page.nextCursor;
		if (target) document.getElementById(`remove-${rowKey(target)}`)?.focus();
		else if (!refill) document.getElementById('saved-empty')?.focus();

		try {
			await unsaveItem(q.examId, q.index);
			void announce('Removed from your saved questions.');
			if (refill && listKey() === key && list.current === page) {
				try {
					const fresh = await listSaved(query());
					if (listKey() === key && list.current === page) {
						list.set(fresh);
						await focusFirstRow();
					}
				} catch {
					if (list.current === page) list.retry();
				}
			}
		} catch (error) {
			// Put it back in its newest-first place, if the list is still the one it was on.
			const now = list.current;
			if (now && listKey() === key && !now.items.some((r) => sameRow(r, q))) {
				const time = Date.parse(q.savedAt);
				const i = now.items.findIndex((r) => Date.parse(r.savedAt) < time);
				const restored = [...now.items];
				restored.splice(i === -1 ? restored.length : i, 0, q);
				list.set({ items: restored, nextCursor: now.nextCursor });
				if (refill) {
					await tick();
					document.getElementById(`remove-${rowKey(q)}`)?.focus();
				}
			}
			void announce(
				error instanceof ApiError && error.status !== 0
					? error.message
					: "We couldn't remove that. Check your connection, then try again."
			);
		}
	}
</script>

<svelte:head>
	<title>Saved questions · Oplan Aral</title>
</svelte:head>

<PageHeader title={data.head.title} description={data.head.description} />

<div
	class="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 pt-1 pb-3 md:pt-0 md:pb-3.5"
>
	<p class="text-sm text-muted-foreground">
		Showing your {LEVELS[level].name.toLowerCase()} questions
	</p>
	<LevelSwitch />
</div>

<!-- Five options are wider than a small phone: the row scrolls, never the page -->
<div class="-mx-1 mb-3.5 overflow-x-auto px-1 pb-0.5">
	<Segmented label="Subject" options={subjectOptions} bind:value={subject} />
</div>

{#if list.error}
	<LoadError
		error={list.error}
		title="We could not load your saved questions"
		onretry={list.retry}
	/>
{:else if !list.current || (shown.length === 0 && list.current.nextCursor)}
	<!-- Also while the last row on screen was removed and the next ones load -->
	{@render skeleton()}
{:else if shown.length === 0}
	<Panel i={1}>
		<Empty.Root class="py-10">
			<Empty.Header>
				<Empty.Media variant="icon"><Bookmark /></Empty.Media>
				<Empty.Title>
					<h2 id="saved-empty" tabindex="-1" class="text-base font-semibold outline-none">
						{subjectName ? `No saved ${subjectName} questions yet` : 'No saved questions yet'}
					</h2>
				</Empty.Title>
				<Empty.Description
					>In an answer review, tap Save on a question to keep it here.</Empty.Description
				>
			</Empty.Header>
			<Empty.Content>
				<Button href={resolve('app/exams')} class={pill}>See your exams</Button>
			</Empty.Content>
		</Empty.Root>
	</Panel>
{:else}
	<!-- Dimmed while another level or subject loads -->
	<div
		class={cn(
			'flex flex-col gap-3.5 transition-opacity duration-150',
			list.loading && 'opacity-60'
		)}
		aria-busy={list.loading}
	>
		{#each groups as group, k (group.slug)}
			<Panel i={Math.min(k + 1, 6)}>
				<h2 class="mb-1 flex items-center gap-2 text-sm font-semibold tracking-[-0.01em]">
					<span
						class="size-2 flex-none rounded-full"
						style:background={SUBJECTS[group.slug].color}
						aria-hidden="true"
					></span>
					{group.name}
				</h2>
				<ul class="flex flex-col">
					{#each group.rows as q (rowKey(q))}
						<li
							class="flex flex-col gap-1 border-b border-border py-3 last:border-0 last:pb-0 sm:flex-row sm:items-center sm:gap-4"
						>
							<div class="flex min-w-0 flex-1 flex-col gap-1">
								<!-- One plain line of the question (no LaTeX or tags); the review has all of it -->
								<p
									id="stem-{rowKey(q)}"
									class="line-clamp-2 max-w-[70ch] text-sm leading-snug wrap-break-word"
								>
									{snippetText(q.stem)}
								</p>
								<p
									class="flex flex-wrap items-center gap-x-1.5 text-xs text-muted-foreground tabular"
								>
									{#if q.hasFigure}
										<ImageIcon class="size-3.5 flex-none" aria-hidden="true" />
										<span class="sr-only">Has a figure.</span>
									{/if}
									{topicName(level, q.subject, q.topic)} · saved {shortDate(q.savedAt)}
								</p>
							</div>
							<div class="-ml-3 flex flex-none items-center gap-1 sm:ml-0">
								<Button
									variant="ghost"
									href={`${resolve(`app/exams/${q.examId}/review`)}#question-${q.n}`}
									class="h-11 rounded-full px-3 text-[0.8125rem] font-medium"
									aria-describedby="stem-{rowKey(q)}"
								>
									Open<span class="sr-only"
										>: {topicName(level, q.subject, q.topic)}, saved {shortDate(q.savedAt)}</span
									>
									<ArrowRight data-icon="inline-end" aria-hidden="true" />
								</Button>
								<Button
									id="remove-{rowKey(q)}"
									variant="ghost"
									size="icon"
									class="size-11 rounded-full text-muted-foreground hover:text-foreground"
									aria-label="Remove from saved: {topicName(
										level,
										q.subject,
										q.topic
									)}, saved {shortDate(q.savedAt)}"
									aria-describedby="stem-{rowKey(q)}"
									onclick={() => remove(q)}
								>
									<Trash aria-hidden="true" />
								</Button>
							</div>
						</li>
					{/each}
				</ul>
			</Panel>
		{/each}

		{#if list.current.nextCursor}
			<div class="flex flex-col items-center gap-2">
				{#if moreError}
					<p class="text-center text-sm text-destructive" role="alert">{moreError}</p>
				{/if}
				<Button
					variant="secondary"
					class={cn(pill, 'min-h-10')}
					onclick={showMore}
					disabled={loadingMore || list.loading}
				>
					{loadingMore ? 'Loading…' : moreError ? 'Try again' : 'Show more questions'}
				</Button>
			</div>
		{/if}
	</div>
{/if}

<p class="sr-only" role="status">{announcement}</p>

<!-- Loading: grey rows shaped like the list. Not a live region: "loading" is not worth reading out. -->
{#snippet skeleton()}
	<Panel i={1}>
		<div aria-busy="true">
			<div class="mb-1 flex min-h-5 items-center gap-2" aria-hidden="true">
				<div class="size-2 rounded-full bg-muted motion-safe:animate-pulse"></div>
				<div class="h-4 w-24 rounded bg-muted motion-safe:animate-pulse"></div>
			</div>
			<ul class="flex flex-col" aria-hidden="true">
				{#each [0, 1, 2, 3] as row (row)}
					<li
						class="flex flex-col gap-2 border-b border-border py-3 last:border-0 last:pb-0 sm:flex-row sm:items-center sm:gap-4"
					>
						<div class="flex flex-1 flex-col gap-1.5">
							<div
								class="h-4 w-full max-w-[34rem] rounded bg-muted motion-safe:animate-pulse"
							></div>
							<div class="h-4 w-3/5 max-w-[22rem] rounded bg-muted motion-safe:animate-pulse"></div>
							<div class="h-3 w-40 rounded bg-muted motion-safe:animate-pulse"></div>
						</div>
						<div class="flex items-center gap-2">
							<div class="h-9 w-20 rounded-full bg-muted motion-safe:animate-pulse"></div>
							<div class="size-9 rounded-full bg-muted motion-safe:animate-pulse"></div>
						</div>
					</li>
				{/each}
			</ul>
			<span class="sr-only">Loading your saved questions</span>
		</div>
	</Panel>
{/snippet}
