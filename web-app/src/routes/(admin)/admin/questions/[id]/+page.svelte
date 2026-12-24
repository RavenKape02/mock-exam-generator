<script lang="ts">
	// A4 Question detail, with D5 Remove question (and Restore, which undoes it).
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import Pencil from '@lucide/svelte/icons/pencil';
	import RotateCcw from '@lucide/svelte/icons/rotate-ccw';
	import Trash from '@lucide/svelte/icons/trash';
	import Workflow from '@lucide/svelte/icons/workflow';
	import LoadError from '#lib/components/common/LoadError.svelte';
	import PageHeader from '#lib/components/common/PageHeader.svelte';
	import BackLink from '#lib/components/admin/BackLink.svelte';
	import RichText from '#lib/components/exam/RichText.svelte';
	import { questionLang } from '#lib/components/exam/exam.js';
	import OutcomeBadge from '#lib/components/admin/OutcomeBadge.svelte';
	import BarList from '#lib/components/data-viz/BarList.svelte';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import * as Field from '#lib/components/ui/field/index.js';
	import { Textarea } from '#lib/components/ui/textarea/index.js';
	import Modal from '#lib/components/common/Modal.svelte';
	import { ApiError } from '#lib/api/client.js';
	import {
		getQuestion,
		removeQuestion,
		restoreQuestion,
		type AuditEntry,
		type QuestionStatus
	} from '#lib/api/admin.js';
	import { resource } from '#lib/api/resource.svelte.js';
	import { SUBJECTS } from '#lib/data/subjects.js';
	import { topicName } from '#lib/data/topics.js';
	import { LEVELS } from '#lib/data/levels.js';
	import { cn } from '#lib/utils.js';
	import { formatDate, runLabel } from '#lib/components/admin/format.js';
	import QuestionReports from './QuestionReports.svelte';
	import type { PageProps } from './$types';

	let { params }: PageProps = $props();

	const detail = resource((signal) => getQuestion(params.id, signal));
	const q = $derived(detail.current?.id === params.id ? detail.current : undefined);

	const isPool = $derived(q?.source === 'pool');
	const passage = $derived(q?.passage ?? null);
	const passageTitle = $derived(
		passage
			? (passage.title ?? passage.text.split('\n')[0].replace(/[“”"]/g, '').trim())
			: undefined
	);
	// Opened from the report queue: the back link returns there and Edit comes back to Reports.
	const fromReports = $derived(page.url.searchParams.get('from') === 'reports');
	const listHref = $derived(
		fromReports ? resolve('admin/reports') : isPool ? resolve('admin/pool') : resolve('admin/bank')
	);
	const listName = $derived(fromReports ? 'Reports' : isPool ? 'Ready pool' : 'Question bank');
	const llm1Key = $derived(q?.check?.llm1Key ?? q?.key);
	const llm2Answer = $derived(q?.check?.llm2Answer ?? q?.llm2Answer ?? null);
	const llm2Differs = $derived(isPool && !!llm2Answer && llm2Answer !== llm1Key);
	const removed = $derived(q?.status === 'removed');
	// The stem and options carry lang="fil" on Filipino questions; the explanation stays English.
	const lang = $derived(q ? questionLang(q) : undefined);

	const STATUS_LABELS: Record<QuestionStatus, string> = {
		active: 'Active',
		inactive: 'Inactive',
		flagged: 'Flagged',
		removed: 'Removed'
	};
	const ACTIONS: Record<string, string> = {
		'question.edit': 'Edited',
		'question.regrade': 'Past answers re-graded',
		'question.remove': 'Removed',
		'question.restore': 'Restored',
		'item.label': 'Labelled',
		'report.resolve': 'Report resolved',
		'report.dismiss': 'Report dismissed'
	};
	const actionLabel = (entry: AuditEntry) => ACTIONS[entry.action] ?? entry.action;
	const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
	// A re-grade row also says how far it reached: "{answers} answers in {exams} exams".
	function actionDetail(entry: AuditEntry) {
		if (entry.action !== 'question.regrade') return undefined;
		const { answers, exams } = entry.after ?? {};
		if (typeof answers !== 'number' || typeof exams !== 'number') return undefined;
		return `${count(answers, 'answer', 'answers')} in ${count(exams, 'exam', 'exams')}`;
	}

	// ---- How students answered ----
	const stats = $derived(q?.answerStats);
	const answerRows = $derived.by(() => {
		if (!q || !stats?.total) return [];
		const total = stats.total;
		const current = q.options.map((o) => o.label);
		const row = (label: string, n: number, isKey = false) => ({
			label,
			percent: Math.round((n / total) * 100),
			detail: `${n}`,
			color: isKey ? 'var(--success)' : 'var(--muted-foreground)'
		});
		return [
			...stats.options.map((o) =>
				o.label === q.key
					? row(`${o.label} · key`, o.count, true)
					: row(current.includes(o.label) ? o.label : `${o.label} · removed option`, o.count)
			),
			row('Blank', stats.blank)
		];
	});
	// From 10 answers on, flag an option (still on the question) picked more often than the key.
	const keyCount = $derived(stats?.options.find((o) => o.label === q?.key)?.count ?? 0);
	const rival = $derived.by(() => {
		if (!q || !stats || stats.total < 10) return undefined;
		const current = q.options.map((o) => o.label);
		let best: { label: string; count: number } | undefined;
		for (const o of stats.options) {
			if (o.label === q.key || !current.includes(o.label) || o.count <= keyCount) continue;
			if (!best || o.count > best.count) best = o;
		}
		return best?.label;
	});

	const failure = (error: unknown) =>
		error instanceof ApiError
			? error.message
			: 'Something went wrong. Check your connection, then try again.';

	// ---- Remove and restore ----
	let removeOpen = $state(false);
	let reason = $state('');
	let busy = $state(false);
	let actionError = $state('');

	function askToRemove() {
		reason = '';
		actionError = '';
		removeOpen = true;
	}

	async function remove() {
		if (!q) return;
		busy = true;
		actionError = '';
		try {
			await removeQuestion(q.id, reason.trim() || undefined);
			removeOpen = false;
			detail.retry();
		} catch (error) {
			actionError = failure(error);
		} finally {
			busy = false;
		}
	}

	async function restore() {
		if (!q) return;
		busy = true;
		actionError = '';
		try {
			await restoreQuestion(q.id);
			detail.retry();
		} catch (error) {
			actionError = failure(error);
		} finally {
			busy = false;
		}
	}
</script>

<svelte:head>
	<title
		>{q ? `Question ${q.id}` : detail.error ? 'Question not found' : 'Question'} · Oplan Aral admin</title
	>
</svelte:head>

{#if detail.error && !q}
	<BackLink href={resolve('admin/bank')} label="Question bank" />
	<LoadError
		class="mt-3"
		error={detail.error}
		title="We could not load this question"
		heading
		notFound={{
			title: 'Question not found',
			description: `No question has the ID “${params.id}”.`
		}}
		onretry={detail.retry}
	>
		{#snippet actions()}
			<Button href={resolve('admin/bank')} variant="ghost" class="h-11 rounded-full px-5">
				Go to the bank
			</Button>
		{/snippet}
	</LoadError>
{:else if !q}
	<!-- Loading: the question card and its side panels in grey -->
	<div aria-busy="true">
		<div class="flex flex-col gap-2 pt-12 pb-4" aria-hidden="true">
			<div class="h-9 w-64 max-w-[85%] rounded-lg bg-muted motion-safe:animate-pulse"></div>
			<div class="h-4 w-80 max-w-[90%] rounded bg-muted motion-safe:animate-pulse"></div>
		</div>
		<div class="grid grid-cols-1 items-start gap-3.5 lg:grid-cols-12" aria-hidden="true">
			<div class="card-surface flex flex-col gap-4 p-[18px] lg:col-span-8">
				<div class="flex flex-col gap-2">
					<div class="h-5 w-full rounded bg-muted motion-safe:animate-pulse"></div>
					<div class="h-5 w-3/4 rounded bg-muted motion-safe:animate-pulse"></div>
				</div>
				{#each [0, 1, 2, 3] as row (row)}
					<div class="flex min-h-11 items-center gap-3 rounded-xl border px-2.5 py-1.5">
						<div class="size-7 rounded-full bg-muted motion-safe:animate-pulse"></div>
						<div class="h-4 w-1/2 rounded bg-muted motion-safe:animate-pulse"></div>
					</div>
				{/each}
			</div>
			<div class="card-surface flex flex-col gap-3 p-[18px] lg:col-span-4">
				<div class="mb-1 h-5 w-20 rounded bg-muted motion-safe:animate-pulse"></div>
				{#each [0, 1, 2, 3, 4, 5] as row (row)}
					<div class="h-4 w-full rounded bg-muted motion-safe:animate-pulse"></div>
				{/each}
			</div>
		</div>
		<span class="sr-only" role="status">Loading the question</span>
	</div>
{:else}
	<BackLink href={listHref} label={listName} />

	<PageHeader
		title="Question {q.id}"
		description="{SUBJECTS[q.subject].name} · {topicName(q.level, q.subject, q.topic)} · {LEVELS[
			q.level
		].name}"
		descriptionClass="max-w-none"
	>
		{#snippet actions()}
			<Button
				href="{resolve(`admin/questions/${q.id}/edit`)}{fromReports ? '?from=reports' : ''}"
				class="h-11 rounded-full px-4 has-data-[icon=inline-start]:pl-3.5 pointer-fine:h-9"
			>
				<Pencil data-icon="inline-start" />
				Edit
			</Button>
			{#if removed}
				<Button
					variant="outline"
					class="h-11 rounded-full px-4 has-data-[icon=inline-start]:pl-3.5 pointer-fine:h-9"
					onclick={restore}
					disabled={busy}
				>
					<RotateCcw data-icon="inline-start" />
					{busy ? 'Restoring…' : 'Restore'}
				</Button>
			{:else}
				<Button
					variant="destructive"
					class="h-11 rounded-full px-4 has-data-[icon=inline-start]:pl-3.5 pointer-fine:h-9"
					onclick={askToRemove}
				>
					<Trash data-icon="inline-start" />
					Remove
				</Button>
			{/if}
		{/snippet}
	</PageHeader>

	{#if removed || (actionError && !removeOpen)}
		<div
			class="reveal mb-3.5 flex flex-col gap-1 rounded-2xl bg-muted px-4 py-3 text-sm"
			role={actionError ? 'alert' : undefined}
		>
			{#if removed}
				<p>
					<span class="font-medium">This question is removed.</span>
					<span class="text-muted-foreground">
						Students no longer get it; past exams and reviews keep it. Restore puts it back.
					</span>
				</p>
			{/if}
			{#if actionError && !removeOpen}
				<p class="text-destructive">{actionError}</p>
			{/if}
		</div>
	{/if}

	<div class="grid grid-cols-1 items-start gap-3.5 lg:grid-cols-12">
		<article class="card-surface reveal flex flex-col gap-4 p-[18px] lg:col-span-8" style="--i: 1">
			{#if passage}
				<details class="group rounded-2xl bg-muted">
					<summary
						class="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 rounded-2xl px-4 py-2.5 text-sm font-medium [&::-webkit-details-marker]:hidden"
					>
						<span class="min-w-0 truncate">Passage: {passageTitle}</span>
						<span class="flex-none text-xs font-normal text-muted-foreground">
							<span class="group-open:hidden">Show</span><span class="hidden group-open:inline"
								>Hide</span
							>
						</span>
					</summary>
					<RichText
						text={passage.text}
						class="max-h-[28rem] max-w-[68ch] overflow-y-auto px-4 pb-4 text-sm leading-relaxed text-muted-foreground"
					/>
				</details>
			{/if}

			<section aria-label="Question">
				<RichText text={q.stem} {lang} class="max-w-[68ch] text-[0.9375rem] leading-relaxed" />
			</section>

			{#if q.figure}
				<figure class="overflow-hidden rounded-2xl border bg-card">
					<img
						src={q.figure.url}
						alt={q.figure.alt || `Figure for question ${q.id}`}
						width={q.figure.width}
						height={q.figure.height}
						loading="lazy"
						class="mx-auto h-auto max-h-[26rem] w-auto max-w-full"
					/>
				</figure>
			{/if}

			<section aria-labelledby="options-title" class="flex flex-col gap-2">
				<h2 id="options-title" class="sr-only">Options</h2>
				<ol class="flex flex-col gap-1.5">
					{#each q.options as option (option.label)}
						{@const isKey = option.label === q.key}
						{@const isLlm2 = isPool && option.label === llm2Answer}
						<li
							class={cn(
								'flex min-h-11 flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border px-2.5 py-1.5 text-sm',
								isKey ? 'border-transparent bg-success-soft' : 'border-border',
								isLlm2 && !isKey && 'border-transparent bg-warning-soft'
							)}
						>
							<span
								class={cn(
									'grid size-7 flex-none place-items-center rounded-full border-[1.5px] text-xs font-semibold',
									isKey
										? 'border-foreground bg-foreground text-background'
										: 'border-input text-muted-foreground'
								)}
								aria-hidden="true">{option.label}</span
							>
							<span class="min-w-0 flex-1 basis-24 wrap-anywhere">
								<span class="sr-only">Option {option.label}: </span>
								<RichText text={option.text} {lang} />
							</span>
							<span class="flex flex-none flex-wrap justify-end gap-1.5">
								{#if isKey}
									<Badge variant="secondary" class="bg-card text-success">Key</Badge>
								{/if}
								{#if isLlm2}
									<Badge
										variant="secondary"
										class={isKey ? 'bg-card text-foreground' : 'bg-card text-warning'}
									>
										LLM 2
									</Badge>
								{/if}
							</span>
						</li>
					{/each}
				</ol>
			</section>

			<section aria-labelledby="explanation-title" class="border-t pt-4">
				<h2 id="explanation-title" class="mb-1.5 text-sm font-semibold">Explanation</h2>
				{#if q.explanation}
					<RichText
						text={q.explanation}
						class="max-w-[68ch] text-sm leading-relaxed text-muted-foreground"
					/>
				{:else}
					<p class="text-sm text-muted-foreground">No explanation yet.</p>
				{/if}
			</section>
		</article>

		<aside class="flex flex-col gap-3.5 lg:col-span-4">
			{#if isPool && q.outcome}
				<section class="card-surface reveal p-4" style="--i: 2" aria-labelledby="check-title">
					<div class="mb-3 flex items-center justify-between gap-3">
						<h2 id="check-title" class="text-sm font-semibold">Check</h2>
						<OutcomeBadge outcome={q.outcome} />
					</div>
					<dl class="grid grid-cols-[1fr_auto] gap-x-4 gap-y-2.5 text-xs">
						<dt class="text-muted-foreground">Kind</dt>
						<dd class="text-right font-medium">{q.kind === 'variant' ? 'Variant' : 'New'}</dd>
						<dt class="text-muted-foreground">LLM 1's key</dt>
						<dd class="text-right font-medium">{llm1Key}</dd>
						<dt class="text-muted-foreground">LLM 2's answer</dt>
						<dd class={cn('text-right font-medium', llm2Differs && 'text-warning')}>
							{llm2Answer ?? 'None'}
						</dd>
					</dl>
					{#if q.runId}
						<Button
							variant="outline"
							href={resolve(`admin/runs/${q.runId}`)}
							class="mt-3 h-11 w-full rounded-full pointer-fine:h-9"
						>
							<Workflow data-icon="inline-start" />
							Open {runLabel(q.runId)}
						</Button>
					{/if}
				</section>
			{/if}

			{#key q.id}
				<QuestionReports questionId={q.id} onclosed={detail.retry} i={2} />
			{/key}

			{#if stats}
				<section class="card-surface reveal p-4" style="--i: 3" aria-labelledby="answers-title">
					<h2 id="answers-title" class="mb-2 text-sm font-semibold">How students answered</h2>
					{#if stats.total === 0 || stats.percentRight === null}
						<p class="text-[0.8125rem] text-muted-foreground">No answers yet.</p>
					{:else}
						<p class="text-sm">
							<span class="text-lg font-semibold tabular">{stats.percentRight}%</span> got it right
						</p>
						<p class="mt-0.5 text-[0.8125rem] text-muted-foreground tabular">
							{count(stats.total, 'answer', 'answers')}, {stats.blank} left blank
						</p>
						<BarList rows={answerRows} class="mt-3" />
						<div class="mt-3 flex flex-col gap-2">
							{#if rival}
								<p class="rounded-xl bg-warning-soft p-3 text-sm text-warning">
									Most students chose {rival}, not the key {q.key}. Check the key.
								</p>
							{/if}
							{#if stats.total < 10}
								<p class="text-xs leading-relaxed text-muted-foreground">
									Fewer than 10 answers so far.
								</p>
							{/if}
							{#if stats.regraded > 0}
								<p class="text-xs leading-relaxed text-muted-foreground">
									The key was corrected after {stats.regraded} of these answers. “Got it right” uses today's
									key.
								</p>
							{/if}
						</div>
					{/if}
				</section>
			{/if}

			<section class="card-surface reveal p-4" style="--i: 4" aria-labelledby="details-title">
				<h2 id="details-title" class="mb-2 text-sm font-semibold">Details</h2>
				<dl class="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-xs">
					<dt class="text-muted-foreground">Status</dt>
					<dd class="text-right font-medium">{STATUS_LABELS[q.status]}</dd>
					<dt class="text-muted-foreground">Language</dt>
					<dd class="text-right font-medium">{q.language === 'fil' ? 'Filipino' : 'English'}</dd>
					<dt class="text-muted-foreground">Key</dt>
					<dd class="text-right font-medium">
						{q.keySource === 'fixed' ? 'Fixed by an admin' : 'As printed'}
					</dd>
					<dt class="text-muted-foreground">Used in exams</dt>
					<dd class="text-right font-medium tabular">{q.usedInExams}</dd>
					{#if q.editedAt}
						<dt class="text-muted-foreground">Last edited</dt>
						<dd class="text-right font-medium">{formatDate(q.editedAt)}</dd>
					{/if}
				</dl>
				{#if q.auditLog.length}
					<details class="group mt-2 border-t">
						<summary
							class="-mb-2 flex min-h-11 cursor-pointer list-none items-center gap-1.5 rounded-lg text-xs font-medium [&::-webkit-details-marker]:hidden"
						>
							<ChevronRight
								class="size-3.5 flex-none text-muted-foreground transition-transform duration-150 group-open:rotate-90"
								aria-hidden="true"
							/>
							History ({q.auditLog.length})
						</summary>
						<ol class="mt-1 flex flex-col gap-2 text-xs">
							{#each q.auditLog as entry (entry.id)}
								{@const note = actionDetail(entry)}
								<li class="flex items-baseline justify-between gap-3">
									<span class="min-w-0">
										{actionLabel(entry)}
										{#if note}<span class="text-muted-foreground tabular">({note})</span>{/if}
									</span>
									<span class="flex-none text-muted-foreground tabular">
										{formatDate(entry.createdAt)}
									</span>
								</li>
							{/each}
						</ol>
					</details>
				{/if}
			</section>
		</aside>
	</div>

	<Modal
		bind:open={removeOpen}
		dismissable={!busy}
		title="Remove this question?"
		description="Students will no longer get this question. {q.id} leaves the {isPool
			? 'ready pool'
			: 'question bank'}. Past exams keep it, and you can restore it later."
	>
		<Field.Field>
			<Field.Label for="remove-reason">Reason (optional)</Field.Label>
			<Textarea
				id="remove-reason"
				bind:value={reason}
				maxlength={1000}
				placeholder="For example, a student reported the key is wrong."
				class="min-h-20 rounded-xl px-3.5 py-2.5 md:text-base"
				disabled={busy}
			/>
			<Field.Description>Kept in the question's history.</Field.Description>
		</Field.Field>
		{#if actionError}
			<p class="text-sm text-destructive" role="alert">{actionError}</p>
		{/if}
		{#snippet actions()}
			<Button
				variant="outline"
				class="h-11 rounded-full px-5"
				onclick={() => (removeOpen = false)}
				disabled={busy}
			>
				Cancel
			</Button>
			<Button variant="destructive" class="h-11 rounded-full px-5" onclick={remove} disabled={busy}>
				{busy ? 'Removing…' : actionError ? 'Try again' : 'Remove'}
			</Button>
		{/snippet}
	</Modal>
{/if}
