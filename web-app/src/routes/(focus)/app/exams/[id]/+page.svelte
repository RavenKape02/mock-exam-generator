<script lang="ts">
	// S3 Take exam: loads the exam's paper, then hands it to TakeExam. A submitted exam goes to
	// its results; a missing or discarded one gets its own message, and so does an exam that was
	// continued in another tab or on another device after this page loaded it.
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import ArchiveX from '@lucide/svelte/icons/archive-x';
	import MonitorSmartphone from '@lucide/svelte/icons/monitor-smartphone';
	import Logo from '#lib/components/brand/Logo.svelte';
	import LoadError from '#lib/components/common/LoadError.svelte';
	import * as Empty from '#lib/components/ui/empty/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import { ApiError } from '#lib/api/client.js';
	import { resource } from '#lib/api/resource.svelte.js';
	import { getPaper, type Paper } from '#lib/api/taking.js';
	import { clearBackup } from '#lib/state/exam-backup.js';
	import { examTitle } from '#lib/data/exams.js';
	import TakeExam from './TakeExam.svelte';

	const examId = $derived(page.params.id ?? '');
	const paper = resource((signal) => getPaper(examId, signal));
	const code = $derived(paper.error instanceof ApiError ? paper.error.code : '');
	/** Set when TakeExam finds another tab or device saved after it loaded; cleared to reload. */
	let stale = $state(false);
	/**
	 * The paper a reload replaces. Until the new one arrives the old one must not mount again:
	 * retry() only marks the load, and for a moment the old paper still looks loaded, so the exam
	 * would flash its old answers and claim the exam with an old revision (always refused).
	 */
	let retired = $state.raw<Paper>();
	const fresh = $derived(paper.current && paper.current !== retired ? paper.current : undefined);

	function continueHere() {
		retired = paper.current;
		stale = false;
		paper.retry();
	}

	/** Whether a refused claim on opening was already retried in this visit. */
	let claimRetried = false;

	/**
	 * A claim on opening can be refused by this same student's previous page: after a reload, its
	 * last save on the way out may land between loading the paper and the claim. Opening means
	 * taking over, so load the latest save and claim again once before saying it is open elsewhere.
	 */
	function onstale(claim: boolean) {
		if (claim && !claimRetried) {
			claimRetried = true;
			continueHere();
		} else {
			stale = true;
		}
	}

	// Already submitted (another tab, or the back button after submitting): show its results.
	// Submitted or discarded, it has nothing left to keep on this device.
	$effect(() => {
		if (code === 'exam_done' || code === 'exam_abandoned') clearBackup(examId);
		if (code === 'exam_done') goto(resolve(`app/exams/${examId}/results`), { replace: true });
	});

	const shell =
		'mx-auto flex min-h-dvh w-full max-w-5xl flex-col px-4 pt-[max(1rem,env(safe-area-inset-top))]';
</script>

<svelte:head>
	<title>{paper.current ? examTitle(paper.current.record) : 'Mock exam'} · Oplan Aral</title>
	<meta
		name="description"
		content="Take a timed mock exam and shade your answers like on the paper test."
	/>
</svelte:head>

{#if stale}
	<main class={shell}>
		<Empty.Root class="card-surface mt-3 py-16">
			<Empty.Header>
				<Empty.Media variant="icon"><MonitorSmartphone /></Empty.Media>
				<Empty.Title><h1>This exam is open somewhere else</h1></Empty.Title>
				<Empty.Description>
					You continued it in another tab or on another device, so this page stopped saving.
					Continue here to pick up from the latest save.
				</Empty.Description>
			</Empty.Header>
			<Empty.Content class="flex-row flex-wrap justify-center gap-2">
				<Button onclick={continueHere} class="h-11 rounded-full px-5">Continue here</Button>
				<Button href={resolve('app')} variant="ghost" class="h-11 rounded-full px-5">
					Go to your dashboard
				</Button>
			</Empty.Content>
		</Empty.Root>
	</main>
{:else if fresh && !paper.loading}
	{#key fresh.record.id}
		<TakeExam paper={fresh} {onstale} />
	{/key}
{:else if paper.error && code === 'exam_abandoned'}
	<main class={shell}>
		<Empty.Root class="card-surface mt-3 py-16">
			<Empty.Header>
				<Empty.Media variant="icon"><ArchiveX /></Empty.Media>
				<Empty.Title><h1>This exam was discarded</h1></Empty.Title>
				<Empty.Description>
					A discarded exam cannot be continued. Start a new one when you are ready.
				</Empty.Description>
			</Empty.Header>
			<Empty.Content class="flex-row flex-wrap justify-center gap-2">
				<Button href={resolve('app/exams/new')} class="h-11 rounded-full px-5"
					>Start a new exam</Button
				>
				<Button href={resolve('app')} variant="ghost" class="h-11 rounded-full px-5">
					Go to your dashboard
				</Button>
			</Empty.Content>
		</Empty.Root>
	</main>
{:else if paper.error && code !== 'exam_done'}
	<main class={shell}>
		<LoadError
			class="mt-3"
			error={paper.error}
			title="We could not open this exam"
			heading
			notFound={{
				title: 'We could not find that exam',
				description: 'The link may be wrong, or the exam belongs to another account.'
			}}
			onretry={paper.retry}
		>
			{#snippet actions()}
				<Button href={resolve('app')} variant="ghost" class="h-11 rounded-full px-5">
					Go to your dashboard
				</Button>
			{/snippet}
		</LoadError>
	</main>
{:else}
	<!-- Loading: the exam's own layout (top bar, question card, answer sheet) in grey -->
	<main class="flex min-h-dvh flex-col lg:h-dvh lg:overflow-hidden" aria-busy="true">
		<h1 class="sr-only">Mock exam</h1>
		<div
			class="mx-auto flex h-16 w-full max-w-[1440px] flex-none items-center gap-2.5 px-4 pt-[env(safe-area-inset-top)] lg:px-6"
			aria-hidden="true"
		>
			<Logo size={34} />
			<div class="flex min-w-0 flex-1 flex-col gap-1.5">
				<div class="h-4 w-48 max-w-[70%] rounded bg-muted motion-safe:animate-pulse"></div>
				<div class="h-3 w-24 rounded bg-muted motion-safe:animate-pulse"></div>
			</div>
			<div class="h-11 w-24 rounded-full bg-muted motion-safe:animate-pulse"></div>
		</div>
		<div
			class="mx-auto grid w-full max-w-[1440px] flex-1 gap-4 px-4 pt-2 pb-6 lg:min-h-0 lg:grid-cols-[minmax(0,1fr)_19rem] lg:px-6 lg:pb-5"
			aria-hidden="true"
		>
			<div class="card-surface flex flex-col gap-5 p-5 sm:p-6">
				<div class="h-4 w-32 rounded bg-muted motion-safe:animate-pulse"></div>
				<div class="flex flex-col gap-2.5">
					<div class="h-5 w-full rounded bg-muted motion-safe:animate-pulse"></div>
					<div class="h-5 w-4/5 rounded bg-muted motion-safe:animate-pulse"></div>
				</div>
				{#each [0, 1, 2, 3] as row (row)}
					<div class="flex min-h-12 items-center gap-3 rounded-2xl border border-border px-3.5">
						<div class="h-6 w-8 rounded-[50%] bg-muted motion-safe:animate-pulse"></div>
						<div class="h-4 w-2/3 rounded bg-muted motion-safe:animate-pulse"></div>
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
		<span class="sr-only" role="status">Loading your exam</span>
	</main>
{/if}
