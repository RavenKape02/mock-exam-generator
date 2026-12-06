<script lang="ts">
	// A5 Runs: each run generates one full mock exam's worth of questions; rows open A6.
	import { resolve } from '$app/paths';
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import Workflow from '@lucide/svelte/icons/workflow';
	import LoadError from '#lib/components/common/LoadError.svelte';
	import PageHeader from '#lib/components/common/PageHeader.svelte';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import * as Empty from '#lib/components/ui/empty/index.js';
	import * as Table from '#lib/components/ui/table/index.js';
	import { listRuns, type Run } from '#lib/api/admin.js';
	import { resource } from '#lib/api/resource.svelte.js';
	import { LEVELS } from '#lib/data/levels.js';
	import { cn } from '#lib/utils.js';
	import { formatDate, runLabel } from '#lib/components/admin/format.js';

	const list = resource((signal) => listRuns(signal));
	const data = $derived(list.current);
	const runs = $derived(data?.runs ?? []);

	const rate = (r: Run) =>
		r.generated ? Math.round((r.disagreements / r.generated) * 1000) / 10 : 0;
	const oldestFirst = $derived([...runs].reverse());
	// At least 1, so a set of runs with no disagreements draws flat bars instead of NaN.
	const maxRate = $derived(Math.max(1, ...runs.map(rate)));
	const generated = $derived(runs.reduce((n, r) => n + r.generated, 0));
	const disagreements = $derived(runs.reduce((n, r) => n + r.disagreements, 0));
	const fallbacks = $derived(runs.reduce((n, r) => n + r.fallbacks, 0));
	const averageRate = $derived(generated ? Math.round((disagreements / generated) * 1000) / 10 : 0);

	const href = (r: Run) => resolve(`admin/runs/${r.id}`);
	const head = 'px-3 text-xs font-medium text-muted-foreground';
</script>

<svelte:head><title>Runs · Oplan Aral admin</title></svelte:head>

<PageHeader
	title="Runs"
	description="Each run generates one full mock exam's worth of questions. LLM 2 answers each one blind; when it disagrees, a bank question on the same topic is used instead."
/>

{#snippet statusBadge(r: Run)}
	{#if r.status === 'running'}
		<Badge variant="secondary">Running</Badge>
	{:else if r.status === 'failed'}
		<Badge variant="destructive">Failed</Badge>
	{:else if !r.countsForExperiment}
		<Badge variant="outline">Trial</Badge>
	{/if}
{/snippet}

{#if list.error}
	<LoadError error={list.error} title="We could not load the runs" onretry={list.retry} />
{:else if !data}
	<!-- Loading: the chart, summary and list in grey -->
	<div class="grid grid-cols-1 gap-3.5 lg:grid-cols-12" aria-busy="true">
		<div class="card-surface flex flex-col gap-3 p-[18px] lg:col-span-8" aria-hidden="true">
			<div class="h-5 w-48 rounded bg-muted motion-safe:animate-pulse"></div>
			<div class="h-3.5 w-72 max-w-[90%] rounded bg-muted motion-safe:animate-pulse"></div>
			<div class="mt-2 flex h-40 items-end gap-3">
				{#each [40, 65, 30, 80, 55, 45] as h, i (i)}
					<div
						class="flex-1 rounded-lg bg-muted motion-safe:animate-pulse"
						style:height="{h}%"
					></div>
				{/each}
			</div>
		</div>
		<div class="card-surface flex flex-col gap-3 p-[18px] lg:col-span-4" aria-hidden="true">
			<div class="mb-1 h-5 w-28 rounded bg-muted motion-safe:animate-pulse"></div>
			{#each [0, 1, 2, 3, 4] as row (row)}
				<div class="h-4 w-full rounded bg-muted motion-safe:animate-pulse"></div>
			{/each}
		</div>
		<div class="card-surface flex flex-col gap-3 p-4 lg:col-span-12" aria-hidden="true">
			<div class="mb-1 h-5 w-28 rounded bg-muted motion-safe:animate-pulse"></div>
			{#each [0, 1, 2, 3] as row (row)}
				<div class="h-10 w-full rounded-xl bg-muted motion-safe:animate-pulse"></div>
			{/each}
		</div>
		<span class="sr-only" role="status">Loading the runs</span>
	</div>
{:else if runs.length === 0}
	<Empty.Root class="card-surface py-16">
		<Empty.Header>
			<Empty.Media variant="icon"><Workflow /></Empty.Media>
			<Empty.Title>No runs yet</Empty.Title>
			<Empty.Description>
				Runs show up here once the batch pipeline finishes one. {data.runsDone} of
				{data.runsPlanned} planned runs are done.
			</Empty.Description>
		</Empty.Header>
	</Empty.Root>
{:else}
	<div class="grid grid-cols-1 gap-3.5 lg:grid-cols-12">
		<section
			class="card-surface reveal p-[18px] lg:col-span-8"
			style="--i: 1"
			aria-labelledby="rate-title"
		>
			<div class="mb-1 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
				<h2 id="rate-title" class="text-sm font-semibold">Disagreement rate per run</h2>
			</div>
			<p class="mb-4 text-xs text-muted-foreground">
				Share of generated questions LLM 2 answered differently. Pick a bar to open the run.
			</p>

			<div class="flex h-40 items-end gap-1.5 sm:gap-3">
				{#each oldestFirst as r, i (r.id)}
					<a
						href={href(r)}
						class="group flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1.5 rounded-xl focus-visible:outline-offset-4"
					>
						<span
							class="text-xs font-medium text-muted-foreground tabular transition-colors group-hover:text-foreground"
							><span class="sr-only"
								>{runLabel(r.id)}, {LEVELS[r.level].name}: {r.disagreements} of {r.generated} disagreed,</span
							>{rate(r)}%</span
						>
						<span class="flex w-full flex-1 items-end justify-center" aria-hidden="true">
							<span
								class={cn(
									'block w-full max-w-12 origin-bottom animate-grow-y rounded-lg transition-[filter] duration-150 group-hover:brightness-110',
									r.level === 'college' ? 'bg-brand' : 'bg-brand-glow'
								)}
								style:height="{(rate(r) / maxRate) * 100}%"
								style:animation-delay="{120 + i * 50}ms"
							></span>
						</span>
					</a>
				{/each}
			</div>
			<div class="mt-2 flex gap-1.5 sm:gap-3" aria-hidden="true">
				{#each oldestFirst as r (r.id)}
					<span class="min-w-0 flex-1 text-center text-xs text-muted-foreground tabular">
						{r.id.replace('run-', '')}
					</span>
				{/each}
			</div>
		</section>

		<section
			class="card-surface reveal flex flex-col p-[18px] lg:col-span-4"
			style="--i: 2"
			aria-labelledby="summary-title"
		>
			<h2 id="summary-title" class="mb-4 text-sm font-semibold">Last {runs.length} runs</h2>
			<dl
				class="grid flex-1 grid-cols-[1fr_auto] content-start gap-x-4 gap-y-3 text-[13px] tabular"
			>
				<dt class="text-muted-foreground">Runs done</dt>
				<dd class="text-right font-medium">{data.runsDone} of {data.runsPlanned}</dd>
				<dt class="text-muted-foreground">Questions generated</dt>
				<dd class="text-right font-medium">{generated.toLocaleString('en-US')}</dd>
				<dt class="text-muted-foreground">Disagreements</dt>
				<dd class="text-right font-medium">{disagreements}</dd>
				<dt class="text-muted-foreground">Average rate</dt>
				<dd class="text-right font-medium">{averageRate}%</dd>
				<dt class="text-muted-foreground">Bank fallbacks</dt>
				<dd class="text-right font-medium">{fallbacks}</dd>
			</dl>
		</section>

		<section
			class="card-surface reveal overflow-hidden lg:col-span-12"
			style="--i: 3"
			aria-labelledby="list-title"
		>
			<div class="flex items-baseline justify-between gap-3 px-4 pt-4 pb-1">
				<h2 id="list-title" class="text-sm font-semibold">Latest runs</h2>
				<span class="text-xs text-muted-foreground">Newest first</span>
			</div>

			<div class="hidden px-2 pb-2 md:block">
				<Table.Root>
					<Table.Header>
						<Table.Row class="hover:bg-transparent">
							<Table.Head class={head}>Run</Table.Head>
							<Table.Head class={head}>Level</Table.Head>
							<Table.Head class={head}>Date</Table.Head>
							<Table.Head class="{head} text-right">Generated</Table.Head>
							<Table.Head class="{head} text-right">Disagreements</Table.Head>
							<Table.Head class="{head} text-right">Bank fallbacks</Table.Head>
							<Table.Head class="w-10 px-3"><span class="sr-only">Open</span></Table.Head>
						</Table.Row>
					</Table.Header>
					<Table.Body>
						{#each runs as r (r.id)}
							<Table.Row class="relative border-border/70">
								<Table.Cell class="px-3 py-3.5 text-[13px] font-medium tabular">
									<span class="flex items-center gap-2">
										<a
											href={href(r)}
											class="after:absolute after:inset-0 after:content-[''] hover:underline focus-visible:outline-none"
										>
											{runLabel(r.id)}
										</a>
										{@render statusBadge(r)}
									</span>
								</Table.Cell>
								<Table.Cell class="px-3 py-3.5 text-[13px]">{LEVELS[r.level].short}</Table.Cell>
								<Table.Cell class="px-3 py-3.5 text-[13px] text-muted-foreground tabular">
									{formatDate(r.date)}
								</Table.Cell>
								<Table.Cell class="px-3 py-3.5 text-right text-[13px] tabular"
									>{r.generated}</Table.Cell
								>
								<Table.Cell class="px-3 py-3.5 text-right text-[13px] tabular">
									{r.disagreements}
									<span class="ml-1 text-muted-foreground">({rate(r)}%)</span>
								</Table.Cell>
								<Table.Cell class="px-3 py-3.5 text-right text-[13px] tabular"
									>{r.fallbacks}</Table.Cell
								>
								<Table.Cell class="px-3 py-3.5 text-muted-foreground">
									<ChevronRight class="size-4" aria-hidden="true" />
								</Table.Cell>
							</Table.Row>
						{/each}
					</Table.Body>
				</Table.Root>
			</div>

			<ul class="flex flex-col p-1.5 md:hidden">
				{#each runs as r (r.id)}
					<li>
						<a
							href={href(r)}
							class="flex items-center gap-3 rounded-2xl p-2.5 transition-colors duration-150 hover:bg-muted active:bg-muted"
						>
							<span class="flex min-w-0 flex-1 flex-col gap-0.5">
								<span class="flex items-baseline justify-between gap-2">
									<span class="flex items-center gap-2 text-[13px] font-medium tabular">
										{runLabel(r.id)}
										{@render statusBadge(r)}
									</span>
									<span class="text-xs text-muted-foreground tabular">{formatDate(r.date)}</span>
								</span>
								<span class="text-xs text-muted-foreground">{LEVELS[r.level].name}</span>
								<span class="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-xs tabular">
									<span><span class="font-medium">{r.generated}</span> generated</span>
									<span><span class="font-medium">{r.disagreements}</span> disagreed</span>
									<span><span class="font-medium">{r.fallbacks}</span> from bank</span>
								</span>
							</span>
							<ChevronRight class="size-4 flex-none text-muted-foreground" aria-hidden="true" />
						</a>
					</li>
				{/each}
			</ul>
		</section>
	</div>
{/if}
