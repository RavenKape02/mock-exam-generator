<script lang="ts">
	// A5 Runs: each run generates one full mock exam's worth of questions; rows open A6.
	import { resolve } from '$app/paths';
	import LoadError from '#lib/components/common/LoadError.svelte';
	import PageHeader from '#lib/components/common/PageHeader.svelte';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import EmptyNote from '#lib/components/admin/EmptyNote.svelte';
	import StatStrip from '#lib/components/admin/StatStrip.svelte';
	import * as Table from '#lib/components/ui/table/index.js';
	import { listRuns, type Run } from '#lib/api/admin.js';
	import { resource } from '#lib/api/resource.svelte.js';
	import { LEVELS } from '#lib/data/levels.js';
	import { formatDate, runLabel } from '#lib/components/admin/format.js';
	import type { PageProps } from './$types';

	let { data: pageData }: PageProps = $props();

	const list = resource((signal) => listRuns(signal));
	const data = $derived(list.current);
	const runs = $derived(data?.runs ?? []);

	const rate = (r: Run) =>
		r.generated ? Math.round((r.disagreements / r.generated) * 1000) / 10 : 0;
	// At least 1, so a set of runs with no disagreements draws empty bars instead of NaN.
	const maxRate = $derived(Math.max(1, ...runs.map(rate)));
	const generated = $derived(runs.reduce((n, r) => n + r.generated, 0));
	const disagreements = $derived(runs.reduce((n, r) => n + r.disagreements, 0));
	const fallbacks = $derived(runs.reduce((n, r) => n + r.fallbacks, 0));
	const averageRate = $derived(generated ? Math.round((disagreements / generated) * 1000) / 10 : 0);

	const href = (r: Run) => resolve(`admin/runs/${r.id}`);
	const stats = $derived(
		data
			? [
					{ label: 'Runs done', value: `${data.runsDone} of ${data.runsPlanned}` },
					{ label: 'Generated', value: generated },
					{ label: 'Disagreed', value: disagreements, note: `(${averageRate}%)` },
					{ label: 'Taken from the bank', value: fallbacks }
				]
			: []
	);

	const head = 'h-9 px-3 text-xs font-medium text-muted-foreground';
	const cell = 'px-3 py-2 text-[0.8125rem] tabular pointer-coarse:py-3';
</script>

<svelte:head><title>Runs · Oplan Aral admin</title></svelte:head>

<PageHeader title={pageData.head.title} />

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
	<!-- Loading: the number strip and the list in grey -->
	<div class="flex flex-col gap-3.5" aria-busy="true">
		<div
			class="card-surface h-[4.25rem] motion-safe:animate-pulse max-sm:h-36"
			aria-hidden="true"
		></div>
		<div class="card-surface flex flex-col gap-4 p-4" aria-hidden="true">
			{#each [0, 1, 2, 3, 4] as row (row)}
				<div class="h-5 w-full rounded bg-muted motion-safe:animate-pulse"></div>
			{/each}
		</div>
		<span class="sr-only" role="status">Loading the runs</span>
	</div>
{:else}
	<div class="flex flex-col gap-3.5">
		<StatStrip {stats} label="All runs" />

		<section class="card-surface reveal overflow-hidden" style="--i: 1" aria-label="Runs">
			{#if runs.length === 0}
				<EmptyNote text="No runs yet." />
			{:else}
				<div class="hidden px-1 pb-1.5 md:block">
					<Table.Root>
						<Table.Header>
							<Table.Row class="hover:bg-transparent">
								<Table.Head class={head}>Run</Table.Head>
								<Table.Head class={head}>Level</Table.Head>
								<Table.Head class={head}>Date</Table.Head>
								<Table.Head class="{head} text-right">Generated</Table.Head>
								<Table.Head class="{head} text-right">From the bank</Table.Head>
								<Table.Head class="{head} w-64 pl-10">Disagreed</Table.Head>
							</Table.Row>
						</Table.Header>
						<Table.Body>
							{#each runs as r (r.id)}
								<Table.Row class="relative border-border/70">
									<Table.Cell class={cell}>
										<span class="flex items-center gap-2">
											<a
												href={href(r)}
												class="font-medium after:absolute after:inset-0 after:content-[''] hover:underline focus-visible:outline-none"
											>
												{runLabel(r.id)}
											</a>
											{@render statusBadge(r)}
										</span>
									</Table.Cell>
									<Table.Cell class={cell}>{LEVELS[r.level].short}</Table.Cell>
									<Table.Cell class="{cell} text-muted-foreground">{formatDate(r.date)}</Table.Cell>
									<Table.Cell class="{cell} text-right">{r.generated}</Table.Cell>
									<Table.Cell class="{cell} text-right">{r.fallbacks}</Table.Cell>
									<Table.Cell class="{cell} pl-10">
										<span class="flex items-center gap-2.5">
											<span class="w-20 flex-none">
												{r.disagreements}
												<span class="text-muted-foreground">({rate(r)}%)</span>
											</span>
											<span
												class="h-1.5 flex-1 overflow-hidden rounded-full bg-secondary"
												aria-hidden="true"
											>
												<span
													class="block h-full rounded-full bg-brand"
													style:width="{(rate(r) / maxRate) * 100}%"
												></span>
											</span>
										</span>
									</Table.Cell>
								</Table.Row>
							{/each}
						</Table.Body>
					</Table.Root>
				</div>

				<ul class="flex flex-col divide-y divide-border/70 md:hidden">
					{#each runs as r (r.id)}
						<li>
							<a
								href={href(r)}
								class="flex flex-col gap-0.5 px-4 py-2.5 transition-colors duration-150 hover:bg-muted active:bg-muted"
							>
								<span class="flex flex-wrap items-center gap-x-2 text-[0.8125rem] tabular">
									<span class="font-medium">{runLabel(r.id)}</span>
									{@render statusBadge(r)}
									<span class="text-muted-foreground"
										>{LEVELS[r.level].short}, {formatDate(r.date)}</span
									>
								</span>
								<span class="text-xs text-muted-foreground tabular">
									{r.generated} generated, {r.disagreements} disagreed ({rate(r)}%), {r.fallbacks} from
									the bank
								</span>
							</a>
						</li>
					{/each}
				</ul>
			{/if}
		</section>
	</div>
{/if}
