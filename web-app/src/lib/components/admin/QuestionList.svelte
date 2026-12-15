<script lang="ts">
	// Filterable question list for A2 (bank) and A3 (ready pool). The server filters and pages
	// it (50 at a time, "Show more" for the next). A table from 768px; stacked rows on phones.
	// The level, subject, status, explanation and search filters start from the URL (?level=…
	// &subject=…&status=…&explanation=missing|present&q=…), so a link can open the list
	// pre-filtered.
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { onDestroy } from 'svelte';
	import SearchIcon from '@lucide/svelte/icons/search';
	import SearchX from '@lucide/svelte/icons/search-x';
	import ImageIcon from '@lucide/svelte/icons/image';
	import FileText from '@lucide/svelte/icons/file-text';
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import Library from '@lucide/svelte/icons/library';
	import CircleCheck from '@lucide/svelte/icons/circle-check';
	import PenLine from '@lucide/svelte/icons/pen-line';
	import LoadError from '#lib/components/common/LoadError.svelte';
	import NativeSelect from '#lib/components/common/NativeSelect.svelte';
	import * as Table from '#lib/components/ui/table/index.js';
	import * as Empty from '#lib/components/ui/empty/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import { ApiError } from '#lib/api/client.js';
	import {
		listQuestions,
		QUESTION_STATUSES,
		type AdminQuestion,
		type AdminQuestionQuery,
		type QuestionStatus
	} from '#lib/api/admin.js';
	import { resource } from '#lib/api/resource.svelte.js';
	import { LEVELS, LEVEL_ORDER } from '#lib/data/levels.js';
	import { LEVEL_SUBJECTS, SUBJECTS } from '#lib/data/subjects.js';
	import { topicName, topicsFor } from '#lib/data/topics.js';
	import type { ExamLevel, QuestionKind, QuestionSource, SubjectSlug } from '#lib/types.js';
	import { cn } from '#lib/utils.js';
	import SubjectTile from './SubjectTile.svelte';
	import { plainText, runLabel } from './format.js';

	interface Props {
		source: QuestionSource;
	}

	let { source }: Props = $props();

	const ALL = 'all';
	const PAGE_SIZE = 50;

	type ExplanationFilter = 'missing' | 'present' | typeof ALL;

	/** The first filters, read once from the URL; values that do not fit are ignored. */
	function fromUrl(params: Pick<URLSearchParams, 'get'>): {
		level: ExamLevel;
		subject: SubjectSlug | typeof ALL;
		status: QuestionStatus | typeof ALL;
		explanation: ExplanationFilter;
		q: string;
	} {
		const rawLevel = params.get('level');
		const urlLevel = LEVEL_ORDER.find((l) => l === rawLevel) ?? 'college';
		const rawSubject = params.get('subject');
		const urlSubject = LEVEL_SUBJECTS[urlLevel].find((s) => s === rawSubject) ?? ALL;
		const rawExplanation = params.get('explanation');
		const urlExplanation: ExplanationFilter =
			rawExplanation === 'missing' || rawExplanation === 'present' ? rawExplanation : ALL;
		const rawStatus = params.get('status');
		const urlStatus = QUESTION_STATUSES.find((s) => s === rawStatus) ?? ALL;
		// The API takes up to 200 characters of search.
		const urlQ = (params.get('q') ?? '').trim().slice(0, 200);
		return {
			level: urlLevel,
			subject: urlSubject,
			status: urlStatus,
			explanation: urlExplanation,
			q: urlQ
		};
	}
	const initial = fromUrl(page.url.searchParams);

	let level = $state<ExamLevel>(initial.level);
	let subject = $state<SubjectSlug | typeof ALL>(initial.subject);
	let topic = $state<string>(ALL);
	let kind = $state<QuestionKind | typeof ALL>(ALL);
	let status = $state<QuestionStatus | typeof ALL>(initial.status);
	let explanation = $state<ExplanationFilter>(initial.explanation);
	let query = $state(initial.q);
	/** The search sent to the server: the box's text once typing pauses */
	let search = $state(initial.q);

	let searchTimer: ReturnType<typeof setTimeout> | undefined;
	function oninput() {
		clearTimeout(searchTimer);
		searchTimer = setTimeout(() => (search = query.trim()), 300);
	}
	onDestroy(() => clearTimeout(searchTimer));

	const isPool = $derived(source === 'pool');
	const levelSubjects = $derived(LEVEL_SUBJECTS[level]);
	const topics = $derived(subject === ALL ? [] : topicsFor(level, subject));

	const filters = $derived<AdminQuestionQuery>({
		source,
		level,
		subject: subject === ALL ? undefined : subject,
		topic: topic === ALL ? undefined : topic,
		kind: isPool && kind !== ALL ? kind : undefined,
		status: status === ALL ? undefined : status,
		explanation: explanation === ALL ? undefined : explanation === 'present',
		q: search || undefined,
		limit: PAGE_SIZE
	});

	// The first page reloads whenever a filter changes; "Show more" adds the pages after it.
	const list = resource((signal) => listQuestions(filters, signal));
	const shown = $derived(list.current?.items ?? []);
	const total = $derived(list.current?.total ?? 0);

	const filtered = $derived(
		subject !== ALL ||
			topic !== ALL ||
			kind !== ALL ||
			status !== ALL ||
			explanation !== ALL ||
			search !== ''
	);

	// "Write explanations" opens the first missing one in the edit page's queue, which walks the
	// rest of this list in id order: the same level, subject, topic, status and search.
	const queueHref = $derived.by(() => {
		const first = shown[0];
		if (!first) return null;
		const params: [string, string][] = [
			['queue', 'missing'],
			['level', level]
		];
		if (subject !== ALL) params.push(['subject', subject]);
		if (topic !== ALL) params.push(['topic', topic]);
		if (status !== ALL) params.push(['status', status]);
		if (search) params.push(['q', search]);
		const qs = params.map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&');
		return `${resolve(`admin/questions/${first.id}/edit`)}?${qs}`;
	});
	const showQueue = $derived(!isPool && explanation === 'missing' && total > 0);

	let loadingMore = $state(false);
	let moreError = $state('');

	async function showMore() {
		const base = list.current;
		if (!base?.nextCursor || loadingMore) return;
		loadingMore = true;
		moreError = '';
		try {
			const page = await listQuestions({ ...filters, cursor: base.nextCursor });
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

	function setLevel(value: string) {
		level = value as ExamLevel;
		subject = ALL;
		topic = ALL;
	}

	function setSubject(value: string) {
		subject = value as SubjectSlug | typeof ALL;
		topic = ALL;
	}

	function clearFilters() {
		subject = ALL;
		topic = ALL;
		kind = ALL;
		status = ALL;
		explanation = ALL;
		query = '';
		search = '';
		clearTimeout(searchTimer);
	}

	const otherLevel = $derived(LEVEL_ORDER.find((l) => l !== level) ?? level);

	const href = (q: AdminQuestion) => resolve(`admin/questions/${q.id}`);
	const levelOptions = LEVEL_ORDER.map((slug) => ({ value: slug, label: LEVELS[slug].name }));
	const levelLabel = $derived(LEVELS[level].name);
	const subjectOptions = $derived([
		{ value: ALL, label: 'All' },
		...levelSubjects.map((slug) => ({ value: slug, label: SUBJECTS[slug].name }))
	] as { value: SubjectSlug | typeof ALL; label: string }[]);
	const topicOptions = $derived([
		{ value: ALL, label: 'All' },
		...topics.map((t) => ({ value: t.slug, label: t.name }))
	]);
	const kindOptions: { value: QuestionKind | typeof ALL; label: string }[] = [
		{ value: ALL, label: 'All' },
		{ value: 'new', label: 'New' },
		{ value: 'variant', label: 'Variant' }
	];
	const STATUS_LABELS: Record<QuestionStatus, string> = {
		active: 'Active',
		inactive: 'Inactive',
		flagged: 'Flagged',
		removed: 'Removed'
	};
	const statusOptions: { value: QuestionStatus | typeof ALL; label: string }[] = [
		{ value: ALL, label: 'All' },
		...(Object.keys(STATUS_LABELS) as QuestionStatus[]).map((value) => ({
			value,
			label: STATUS_LABELS[value]
		}))
	];
	const explanationOptions: { value: ExplanationFilter; label: string }[] = [
		{ value: ALL, label: 'Any' },
		{ value: 'present', label: 'Has one' },
		{ value: 'missing', label: 'Missing' }
	];
	const filter = 'w-full md:w-auto md:min-w-40';
</script>

{#snippet kindBadge(q: AdminQuestion)}
	{#if q.kind}
		<Badge variant="outline">{q.kind === 'new' ? 'New' : 'Variant'}</Badge>
	{/if}
{/snippet}

{#snippet statusBadge(q: AdminQuestion)}
	{#if q.status !== 'active'}
		<Badge variant={q.status === 'flagged' ? 'outline' : 'secondary'}>
			{STATUS_LABELS[q.status]}
		</Badge>
	{/if}
{/snippet}

<section class="card-surface reveal overflow-hidden" style="--i: 1" aria-label="Questions">
	<div class="flex flex-col gap-2.5 border-b p-3 md:flex-row md:flex-wrap md:items-center md:p-4">
		<div class="relative md:min-w-56 md:flex-1">
			<SearchIcon
				class="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
				aria-hidden="true"
			/>
			<Input
				type="search"
				bind:value={query}
				{oninput}
				placeholder="Search by ID or question text"
				aria-label="Search questions"
				class="h-11 rounded-full pl-10 md:text-base"
			/>
		</div>

		<div class="grid grid-cols-2 gap-2 md:flex md:flex-wrap">
			<NativeSelect
				label="Level"
				options={levelOptions}
				value={level}
				onchange={setLevel}
				class={filter}
			/>
			<NativeSelect
				label="Subject"
				options={subjectOptions}
				value={subject}
				onchange={setSubject}
				class={filter}
			/>
			<NativeSelect
				label="Topic"
				options={topicOptions}
				bind:value={topic}
				disabled={topics.length === 0}
				title={subject === ALL ? 'Pick a subject first' : undefined}
				class={filter}
			/>
			{#if isPool}
				<NativeSelect label="Kind" options={kindOptions} bind:value={kind} class={filter} />
			{/if}
			<NativeSelect label="Status" options={statusOptions} bind:value={status} class={filter} />
			<NativeSelect
				label="Explanation"
				options={explanationOptions}
				bind:value={explanation}
				class={filter}
			/>
		</div>
	</div>

	{#if list.error}
		<LoadError
			class="py-12 shadow-none"
			error={list.error}
			title="We could not load the questions"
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
				{#each Array.from({ length: 8 }, (_, i) => i) as row (row)}
					<li class="flex items-center gap-4 border-b border-border/70 py-3.5 last:border-0">
						<div
							class="size-9 flex-none rounded-xl bg-muted motion-safe:animate-pulse md:hidden"
						></div>
						<div class="hidden h-4 w-28 rounded bg-muted motion-safe:animate-pulse md:block"></div>
						<div class="hidden h-4 w-40 rounded bg-muted motion-safe:animate-pulse md:block"></div>
						<div class="h-4 flex-1 rounded bg-muted motion-safe:animate-pulse"></div>
					</li>
				{/each}
			</ul>
			<span class="sr-only" role="status">Loading questions</span>
		</div>
	{:else if total === 0 && !filtered}
		<Empty.Root class="py-14">
			<Empty.Header>
				<Empty.Media variant="icon"><Library /></Empty.Media>
				<Empty.Title>No {levelLabel.toLowerCase()} questions yet</Empty.Title>
				<Empty.Description>
					{isPool
						? `No ${levelLabel.toLowerCase()} questions have passed a run's check yet.`
						: `The ${levelLabel.toLowerCase()} bank has no questions loaded yet.`}
				</Empty.Description>
			</Empty.Header>
			<Empty.Content>
				<Button
					variant="outline"
					class="h-11 rounded-full px-4"
					onclick={() => setLevel(otherLevel)}
				>
					Show {LEVELS[otherLevel].name.toLowerCase()} questions
				</Button>
			</Empty.Content>
		</Empty.Root>
	{:else if shown.length === 0 && explanation === 'missing'}
		<Empty.Root class="py-14">
			<Empty.Header>
				<Empty.Media variant="icon"><CircleCheck /></Empty.Media>
				<Empty.Title>No missing explanations</Empty.Title>
				<Empty.Description>
					Every question that matches these filters has an explanation.
				</Empty.Description>
			</Empty.Header>
			<Empty.Content>
				<Button variant="outline" class="h-11 rounded-full px-4" onclick={clearFilters}>
					Clear filters
				</Button>
			</Empty.Content>
		</Empty.Root>
	{:else if shown.length === 0}
		<Empty.Root class="py-14">
			<Empty.Header>
				<Empty.Media variant="icon"><SearchX /></Empty.Media>
				<Empty.Title>No questions match</Empty.Title>
				<Empty.Description
					>Try other filters or another search word, or clear the filters.</Empty.Description
				>
			</Empty.Header>
			<Empty.Content>
				<Button variant="outline" class="h-11 rounded-full px-4" onclick={clearFilters}>
					Clear filters
				</Button>
			</Empty.Content>
		</Empty.Root>
	{:else}
		<div
			class="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-4 pt-3 pb-1 text-xs text-muted-foreground"
		>
			<p aria-live="polite">
				<span class="font-medium text-foreground tabular">{total.toLocaleString('en-US')}</span>
				{total === 1 ? 'question' : 'questions'}
				{#if shown.length < total}
					<span class="hidden sm:inline">· showing {shown.length}</span>
				{/if}
			</p>
			<div class="flex items-center gap-1">
				{#if filtered}
					<Button
						variant="ghost"
						class={cn('h-11 rounded-full px-3', !showQueue && '-mr-2')}
						onclick={clearFilters}
					>
						Clear filters
					</Button>
				{/if}
				{#if showQueue && queueHref}
					<Button href={queueHref} class="h-11 rounded-full px-4">
						<PenLine data-icon="inline-start" />
						Write explanations
					</Button>
				{/if}
			</div>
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
							<Table.Head class="w-32 px-3 text-xs font-medium text-muted-foreground lg:w-36"
								>ID</Table.Head
							>
							<Table.Head class="w-40 px-3 text-xs font-medium text-muted-foreground lg:w-52"
								>Topic</Table.Head
							>
							<Table.Head class="px-3 text-xs font-medium text-muted-foreground"
								>Question</Table.Head
							>
							{#if isPool}
								<Table.Head class="w-24 px-3 text-xs font-medium text-muted-foreground"
									>Kind</Table.Head
								>
								<Table.Head
									class="hidden w-24 px-3 text-xs font-medium text-muted-foreground xl:table-cell"
									>Run</Table.Head
								>
							{/if}
							<Table.Head class="w-16 px-3 text-xs font-medium text-muted-foreground">
								<span class="sr-only">Figure or passage</span>
							</Table.Head>
						</Table.Row>
					</Table.Header>
					<Table.Body>
						{#each shown as q (q.id)}
							<Table.Row class="relative border-border/70">
								<Table.Cell class="px-3 py-3 text-[13px] text-muted-foreground tabular">
									<a
										href={href(q)}
										class="font-medium text-foreground after:absolute after:inset-0 after:content-[''] hover:underline focus-visible:outline-none"
									>
										{q.id}
									</a>
								</Table.Cell>
								<Table.Cell class="px-3 py-3">
									<span class="flex min-w-0 items-center gap-2">
										<span
											class="size-2 flex-none rounded-full"
											style:background={SUBJECTS[q.subject].color}
											aria-hidden="true"
										></span>
										<span class="flex min-w-0 flex-col">
											<span class="truncate text-[13px]"
												>{topicName(q.level, q.subject, q.topic)}</span
											>
											<span class="truncate text-xs text-muted-foreground">
												{SUBJECTS[q.subject].name}
											</span>
										</span>
									</span>
								</Table.Cell>
								<Table.Cell class="px-3 py-3">
									<span class="flex min-w-0 items-center gap-2">
										<span class="block min-w-0 truncate text-[13px]">{plainText(q.stem)}</span>
										{@render statusBadge(q)}
									</span>
								</Table.Cell>
								{#if isPool}
									<Table.Cell class="px-3 py-3">{@render kindBadge(q)}</Table.Cell>
									<Table.Cell
										class="hidden px-3 py-3 text-[13px] text-muted-foreground tabular xl:table-cell"
									>
										{q.runId ? runLabel(q.runId) : ''}
									</Table.Cell>
								{/if}
								<Table.Cell class="px-3 py-3 text-muted-foreground">
									<span class="flex items-center gap-1.5">
										{#if q.figure}
											<ImageIcon class="size-4" aria-label="Has a figure" />
										{/if}
										{#if q.passageId}
											<FileText class="size-4" aria-label="Uses a passage" />
										{/if}
									</span>
								</Table.Cell>
							</Table.Row>
						{/each}
					</Table.Body>
				</Table.Root>
			</div>

			<!-- Phones: stacked rows -->
			<ul class="flex flex-col p-1.5 md:hidden">
				{#each shown as q (q.id)}
					<li>
						<a
							href={href(q)}
							class="flex items-start gap-3 rounded-2xl p-2.5 transition-colors duration-150 hover:bg-muted active:bg-muted"
						>
							<SubjectTile subject={q.subject} class="mt-0.5" />
							<span class="flex min-w-0 flex-1 flex-col gap-1">
								<span class="line-clamp-2 text-[13px] leading-snug font-medium">
									{plainText(q.stem)}
								</span>
								<span class="truncate text-xs text-muted-foreground">
									<span class="tabular">{q.id}</span> · {topicName(q.level, q.subject, q.topic)}
								</span>
								{#if isPool || q.figure || q.passageId || q.status !== 'active'}
									<span class="mt-0.5 flex flex-wrap items-center gap-1.5 text-muted-foreground">
										{@render statusBadge(q)}
										{@render kindBadge(q)}
										{#if q.figure}<ImageIcon class="size-3.5" aria-label="Has a figure" />{/if}
										{#if q.passageId}<FileText class="size-3.5" aria-label="Uses a passage" />{/if}
									</span>
								{/if}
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
