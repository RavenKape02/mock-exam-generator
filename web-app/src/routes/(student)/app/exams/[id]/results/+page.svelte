<script lang="ts">
	// S5 Results: loads the exam, then hands it to ExamResults. An unfinished exam points back to
	// itself; a missing or discarded one is not found.
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import ArrowRight from '@lucide/svelte/icons/arrow-right';
	import Hourglass from '@lucide/svelte/icons/hourglass';
	import LoadError from '#lib/components/common/LoadError.svelte';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Empty from '#lib/components/ui/empty/index.js';
	import { pill } from '#lib/components/student/styles.js';
	import { getExam } from '#lib/api/results.js';
	import { resource } from '#lib/api/resource.svelte.js';
	import { examTitle } from '#lib/data/exams.js';
	import ExamResults from './ExamResults.svelte';

	const examId = $derived(page.params.id ?? '');
	const exam = resource((signal) => getExam(examId, signal));
	const shown = $derived(exam.current?.id === examId ? exam.current : undefined);
</script>

<svelte:head>
	<title>{shown ? `${examTitle(shown)} results` : 'Exam results'} · Oplan Aral</title>
</svelte:head>

{#if exam.error}
	<LoadError
		error={exam.error}
		title="We could not load these results"
		heading
		notFound={{
			title: 'We could not find that exam',
			description:
				'The link may be wrong, the exam was discarded, or it belongs to another account.'
		}}
		onretry={exam.retry}
	>
		{#snippet actions()}
			<Button href={resolve('app/exams')} variant="ghost" class={pill}>See all exams</Button>
		{/snippet}
	</LoadError>
{:else if !shown}
	<!-- Loading: the results grid with grey blocks where the score, bars and topics go -->
	<div aria-busy="true">
		<div class="flex flex-col gap-2 pb-5" aria-hidden="true">
			<div class="h-9 w-72 max-w-[85%] rounded-lg bg-muted motion-safe:animate-pulse"></div>
			<div class="h-4 w-80 max-w-[90%] rounded bg-muted motion-safe:animate-pulse"></div>
		</div>
		<div class="grid grid-cols-1 gap-3.5 md:grid-cols-2 lg:grid-cols-12" aria-hidden="true">
			<div
				class="flex min-h-[216px] items-center gap-5 rounded-[var(--radius-card)] p-5 shadow-card max-md:flex-col sm:p-[26px] md:col-span-2 lg:col-span-7"
				style:background="var(--hero-gradient)"
			>
				<div class="size-[168px] flex-none rounded-full bg-card/70 motion-safe:animate-pulse"></div>
				<div class="flex w-full flex-col gap-3 max-md:items-center">
					<div class="h-6 w-56 max-w-[85%] rounded bg-card/70 motion-safe:animate-pulse"></div>
					<div class="h-4 w-40 rounded bg-card/70 motion-safe:animate-pulse"></div>
					<div class="h-4 w-64 max-w-[90%] rounded bg-card/70 motion-safe:animate-pulse"></div>
				</div>
			</div>
			{#each ['md:col-span-2 lg:col-span-5', 'md:col-span-2 lg:col-span-7', 'md:col-span-2 lg:col-span-5'] as span, i (i)}
				<div class="card-surface flex flex-col gap-4 p-4 sm:p-[18px] {span}">
					<div class="h-5 w-40 rounded bg-muted motion-safe:animate-pulse"></div>
					{#each [0, 1, 2, 3] as row (row)}
						<div class="flex flex-col gap-1.5">
							<div class="h-3.5 w-1/2 rounded bg-muted motion-safe:animate-pulse"></div>
							<div class="h-2 w-full rounded-full bg-muted motion-safe:animate-pulse"></div>
						</div>
					{/each}
				</div>
			{/each}
		</div>
		<span class="sr-only" role="status">Loading your results</span>
	</div>
{:else if shown.status !== 'done'}
	<Empty.Root class="card-surface py-16">
		<Empty.Header>
			<Empty.Media variant="icon"><Hourglass /></Empty.Media>
			<Empty.Title><h1>This exam is not finished yet</h1></Empty.Title>
			<Empty.Description>
				Results show up once you submit it. You answered {shown.answered ?? 0} of
				{shown.questionCount} questions so far.
			</Empty.Description>
		</Empty.Header>
		<Empty.Content>
			<Button href={resolve(`app/exams/${shown.id}`)} class={pill}>
				Continue exam
				<ArrowRight data-icon="inline-end" />
			</Button>
		</Empty.Content>
	</Empty.Root>
{:else}
	{#key shown.id}
		<ExamResults exam={shown} />
	{/key}
{/if}
