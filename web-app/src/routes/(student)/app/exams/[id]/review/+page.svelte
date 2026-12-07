<script lang="ts">
	// S6 Answer review: loads the graded exam, then hands it to ExamReview. Answers stay hidden
	// until an exam is submitted; a missing or discarded exam gets its own message.
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import ArchiveX from '@lucide/svelte/icons/archive-x';
	import ArrowRight from '@lucide/svelte/icons/arrow-right';
	import Hourglass from '@lucide/svelte/icons/hourglass';
	import LoadError from '#lib/components/common/LoadError.svelte';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Empty from '#lib/components/ui/empty/index.js';
	import { pill } from '#lib/components/student/styles.js';
	import { ApiError } from '#lib/api/client.js';
	import { getReview } from '#lib/api/results.js';
	import { resource } from '#lib/api/resource.svelte.js';
	import { examTitle } from '#lib/data/exams.js';
	import ExamReview from './ExamReview.svelte';

	const examId = $derived(page.params.id ?? '');
	const review = resource((signal) => getReview(examId, signal));
	const shown = $derived(review.current?.record.id === examId ? review.current : undefined);
	const code = $derived(review.error instanceof ApiError ? review.error.code : '');
</script>

<svelte:head>
	<title>{shown ? `${examTitle(shown.record)} review` : 'Answer review'} · Oplan Aral</title>
</svelte:head>

{#if code === 'exam_not_done'}
	<Empty.Root class="card-surface py-16">
		<Empty.Header>
			<Empty.Media variant="icon"><Hourglass /></Empty.Media>
			<Empty.Title><h1>Submit this exam to see the answers</h1></Empty.Title>
			<Empty.Description>
				The answers and explanations open once the exam is submitted, so they never give away a
				question you are still working on.
			</Empty.Description>
		</Empty.Header>
		<Empty.Content>
			<Button href={resolve(`app/exams/${examId}`)} class={pill}>
				Continue exam
				<ArrowRight data-icon="inline-end" />
			</Button>
		</Empty.Content>
	</Empty.Root>
{:else if code === 'exam_abandoned'}
	<Empty.Root class="card-surface py-16">
		<Empty.Header>
			<Empty.Media variant="icon"><ArchiveX /></Empty.Media>
			<Empty.Title><h1>This exam was discarded</h1></Empty.Title>
			<Empty.Description>A discarded exam has no answers to review.</Empty.Description>
		</Empty.Header>
		<Empty.Content>
			<Button href={resolve('app/exams')} variant="secondary" class={pill}>See all exams</Button>
		</Empty.Content>
	</Empty.Root>
{:else if review.error}
	<LoadError
		error={review.error}
		title="We could not load the answers"
		heading
		notFound={{
			title: 'We could not find that exam',
			description: 'The link may be wrong, or the exam belongs to another account.'
		}}
		onretry={review.retry}
	>
		{#snippet actions()}
			<Button href={resolve('app/exams')} variant="ghost" class={pill}>See all exams</Button>
		{/snippet}
	</LoadError>
{:else if !shown}
	<!-- Loading: the review's own layout (header, score card, questions, answer sheet) in grey -->
	<div aria-busy="true">
		<div class="flex flex-col gap-2 pb-5" aria-hidden="true">
			<div class="h-9 w-56 rounded-lg bg-muted motion-safe:animate-pulse"></div>
			<div class="h-4 w-72 max-w-[85%] rounded bg-muted motion-safe:animate-pulse"></div>
		</div>
		<div
			class="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_18.5rem] lg:items-start"
			aria-hidden="true"
		>
			<div class="flex min-w-0 flex-col gap-4">
				<div class="card-surface flex flex-col gap-4 p-4 sm:p-5">
					<div class="flex items-center gap-4">
						<div class="size-16 flex-none rounded-full bg-muted motion-safe:animate-pulse"></div>
						<div class="flex flex-1 flex-col gap-1.5">
							<div class="h-4 w-40 rounded bg-muted motion-safe:animate-pulse"></div>
							<div class="h-3.5 w-48 max-w-[80%] rounded bg-muted motion-safe:animate-pulse"></div>
						</div>
					</div>
					<div class="h-11 w-full max-w-sm rounded-full bg-muted motion-safe:animate-pulse"></div>
				</div>
				{#each [0, 1] as card (card)}
					<div class="card-surface flex flex-col gap-4 p-4 sm:p-6">
						<div class="h-4 w-36 rounded bg-muted motion-safe:animate-pulse"></div>
						<div class="flex flex-col gap-2">
							<div class="h-5 w-full rounded bg-muted motion-safe:animate-pulse"></div>
							<div class="h-5 w-3/4 rounded bg-muted motion-safe:animate-pulse"></div>
						</div>
						<div class="h-9 w-full rounded-xl bg-muted motion-safe:animate-pulse"></div>
						{#each [0, 1, 2, 3] as row (row)}
							<div class="flex min-h-12 items-center gap-3 rounded-2xl border border-border px-3.5">
								<div class="h-6 w-8 rounded-[50%] bg-muted motion-safe:animate-pulse"></div>
								<div class="h-4 w-2/3 rounded bg-muted motion-safe:animate-pulse"></div>
							</div>
						{/each}
					</div>
				{/each}
			</div>
			<div class="card-surface hidden flex-col gap-3 p-4 lg:flex">
				<div class="h-4 w-28 rounded bg-muted motion-safe:animate-pulse"></div>
				<div class="grid grid-cols-5 gap-2">
					{#each Array.from({ length: 20 }, (_, i) => i) as cell (cell)}
						<div class="h-5 rounded-[50%] bg-muted motion-safe:animate-pulse"></div>
					{/each}
				</div>
			</div>
		</div>
		<span class="sr-only" role="status">Loading the answers</span>
	</div>
{:else}
	{#key shown.record.id}
		<ExamReview review={shown} />
	{/key}
{/if}
