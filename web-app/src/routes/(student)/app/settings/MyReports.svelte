<script lang="ts">
	// "Your reports" in Settings: the questions this student reported from their exams (the latest
	// 50, newest first) and what happened to each: still waiting, fixed, checked, or checked and
	// kept. A row of a done exam links to the question on its review; one sent during an exam
	// still in progress links back to that exam, and a discarded exam has nothing to open.
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import ArrowRight from '@lucide/svelte/icons/arrow-right';
	import Flag from '@lucide/svelte/icons/flag';
	import LoadError from '#lib/components/common/LoadError.svelte';
	import Panel from '#lib/components/student/Panel.svelte';
	import { longDate } from '#lib/components/student/format.js';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Empty from '#lib/components/ui/empty/index.js';
	import { listMyReports, type MyReportRow } from '#lib/api/reports.js';
	import { resource } from '#lib/api/resource.svelte.js';
	import { snippetText } from '#lib/components/exam/exam.js';
	import {
		REASON_SENTENCES,
		STUDENT_STATUS,
		studentOutcome,
		type StudentOutcome
	} from '#lib/data/reports.js';
	import { SUBJECTS } from '#lib/data/subjects.js';
	import { cn } from '#lib/utils.js';

	interface Props {
		/** Entrance order in the Settings grid */
		i?: number;
		class?: string;
	}

	let { i, class: className }: Props = $props();

	/** The API sends at most this many (the newest). */
	const LIMIT = 50;

	const reports = resource((signal) => listMyReports(signal));
	const items = $derived(reports.current?.items ?? []);

	// The loading message goes into a status region that is already on the page, so it is read:
	// text that arrives together with its live region is not announced.
	let mounted = $state(false);
	onMount(() => {
		const frame = requestAnimationFrame(() => (mounted = true));
		return () => cancelAnimationFrame(frame);
	});
	const loadingMessage = $derived(
		mounted && !reports.current && !reports.error ? 'Loading your reports' : ''
	);

	const PILL: Record<StudentOutcome, string> = {
		open: 'bg-warning-soft text-warning',
		fixed: 'bg-success-soft text-success',
		checked: 'bg-muted text-muted-foreground',
		kept: 'bg-muted text-muted-foreground'
	};

	/** The question's card on its exam's review (the review scrolls to #question-{n}). */
	const questionHref = (r: MyReportRow) =>
		`${resolve(`app/exams/${r.examId}/review`)}#question-${r.n}`;
</script>

<!-- Words shown in grey while the list loads: each gets a grey bar of its own length -->
{#snippet grey(text: string)}
	<span class="rounded bg-muted box-decoration-clone text-transparent motion-safe:animate-pulse"
		>{text}</span
	>
{/snippet}

<Panel title="Your reports" titleId="my-reports-title" {i} class={className}>
	<p class="sr-only" role="status">{loadingMessage}</p>
	{#if reports.error && !reports.current}
		<LoadError
			class="py-8 shadow-none"
			error={reports.error}
			title="We could not load your reports"
			onretry={reports.retry}
		/>
	{:else if !reports.current}
		<!-- Loading: three rows laid out like the real ones, their words in grey -->
		<ul class="flex flex-col divide-y divide-border" aria-busy="true" aria-hidden="true" inert>
			{#each ['Question 12 · Mathematics', 'Question 48 · Science', 'Question 7 · Reading'] as head, k (k)}
				<li class="flex flex-col gap-2 py-3.5 first:pt-0 last:pb-0 md:flex-row md:items-center">
					<div class="flex min-w-0 flex-1 flex-col gap-1">
						<div class="flex items-center justify-between gap-3">
							<p class="text-sm font-medium">{@render grey(head)}</p>
							<span class="h-5 w-20 flex-none rounded-full bg-muted motion-safe:animate-pulse"
							></span>
						</div>
						<p class="truncate text-sm">
							{@render grey('Which of the following best describes the main idea of')}
						</p>
						<p class="text-xs">{@render grey('The answer key is wrong · October 29, 2026')}</p>
					</div>
					<span class="flex h-11 items-center">
						<span class="text-sm">{@render grey('See question 12')}</span>
					</span>
				</li>
			{/each}
		</ul>
	{:else if items.length === 0}
		<Empty.Root class="py-8">
			<Empty.Header>
				<Empty.Media variant="icon"><Flag /></Empty.Media>
				<Empty.Title>You haven't reported any questions.</Empty.Title>
				<Empty.Description>
					If a question looks wrong, use Report a problem on the exam's review.
				</Empty.Description>
			</Empty.Header>
		</Empty.Root>
	{:else}
		<ul class="flex flex-col divide-y divide-border" aria-labelledby="my-reports-title">
			{#each items as r (r.id)}
				{@const outcome = studentOutcome(r)}
				<li class="flex flex-col gap-2 py-3.5 first:pt-0 last:pb-0 md:flex-row md:items-center">
					<div class="flex min-w-0 flex-1 flex-col gap-1">
						<div class="flex items-start justify-between gap-3">
							<p class="flex min-w-0 items-center gap-2 text-sm font-medium">
								<span
									class="size-2 flex-none rounded-full"
									style:background={SUBJECTS[r.subject].color}
									aria-hidden="true"
								></span>
								<span class="tabular">Question {r.n}</span>
								<span class="truncate font-normal text-muted-foreground"
									>· {SUBJECTS[r.subject].name}</span
								>
							</p>
							<Badge variant="secondary" class={cn('flex-none', PILL[outcome])}>
								{STUDENT_STATUS[outcome]}
							</Badge>
						</div>
						<!-- One plain line here (no LaTeX or tags); the full question is on the review -->
						<p class="truncate text-sm">{snippetText(r.stem)}</p>
						<p class="text-xs text-muted-foreground">
							{REASON_SENTENCES[r.reason]} ·
							<span class="tabular">Reported {longDate(r.reportedAt)}</span>
						</p>
						{#if r.note}
							<p class="line-clamp-2 max-w-[65ch] text-xs wrap-break-word text-muted-foreground">
								<span class="sr-only">Your note: </span>“{r.note}”
							</p>
						{/if}
						{#if r.resolutionNote}
							<p class="max-w-[65ch] text-xs wrap-break-word">
								<span class="font-medium">Our note:</span> “{r.resolutionNote}”
							</p>
						{/if}
					</div>
					{#if r.examStatus === 'done'}
						<Button
							variant="ghost"
							href={questionHref(r)}
							class="-ml-3 h-11 self-start rounded-full px-3 md:ml-0 md:self-center"
						>
							See question <span class="tabular">{r.n}</span>
							<ArrowRight data-icon="inline-end" aria-hidden="true" />
						</Button>
					{:else if r.examStatus === 'in-progress'}
						<!-- The answers stay hidden until it is submitted, so the link goes to the exam -->
						<Button
							variant="ghost"
							href={resolve(`app/exams/${r.examId}`)}
							class="-ml-3 h-11 self-start rounded-full px-3 md:ml-0 md:self-center"
						>
							Back to the exam<span class="sr-only">, question {r.n}</span>
							<ArrowRight data-icon="inline-end" aria-hidden="true" />
						</Button>
					{:else}
						<p
							class="flex h-11 flex-none items-center self-start text-xs text-muted-foreground md:self-center"
						>
							Exam discarded
						</p>
					{/if}
				</li>
			{/each}
		</ul>
		{#if items.length >= LIMIT}
			<p class="mt-3 text-xs text-muted-foreground">Showing your latest {LIMIT} reports.</p>
		{/if}
	{/if}
</Panel>
