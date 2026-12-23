<script lang="ts">
	// Rows of label + bar + percent. Bars grow one after another on load. A row with an `href`
	// is a link to practice that topic: a hover fill, a trailing chevron and "Practice " read first.
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import { cn } from '#lib/utils.js';

	interface Row {
		label: string;
		/** 0–100 */
		percent: number;
		/** e.g. "5 of 12" */
		detail?: string;
		color?: string;
		/** Mark as a weak topic */
		weak?: boolean;
		/** Makes the row a "Practice {label}" link; pass an href built with resolve() */
		href?: string;
	}

	interface Props {
		rows: Row[];
		/** When the first bar starts growing, in ms */
		delay?: number;
		/** Gap between one bar and the next, in ms */
		step?: number;
		class?: string;
	}

	let { rows, delay = 120, step = 50, class: className }: Props = $props();

	// Link rows carry their own padding, so the list gap shrinks to keep the same rhythm.
	const linked = $derived(rows.some((r) => r.href));
</script>

{#snippet content(row: Row, i: number)}
	<!-- With large text on a small phone the score goes under the name, which has no room beside it. -->
	<span class="flex min-w-0 items-center gap-2 text-sm @max-[10rem]:col-span-2">
		<span class="truncate"
			>{#if row.href}<span class="sr-only">Practice </span>{/if}{row.label}</span
		>
		{#if row.weak}
			<span class="rounded-full bg-warning-soft px-2 py-0.5 text-xs font-medium text-warning"
				>Weak</span
			>
		{/if}
	</span>
	<span class="text-sm font-medium tabular">
		{row.percent}%{#if row.detail}<span class="ml-1.5 font-normal text-muted-foreground"
				>{row.detail}</span
			>{/if}
	</span>
	<span class="col-span-2 h-1.5 overflow-hidden rounded-full bg-secondary">
		<span
			class="block h-full origin-left animate-grow-x rounded-full"
			style:width="{row.percent}%"
			style:background={row.color ?? 'var(--brand)'}
			style:animation-delay="{delay + Math.min(i, 8) * step}ms"
		></span>
	</span>
{/snippet}

<!-- eslint-disable svelte/no-navigation-without-resolve -- callers pass hrefs built with resolve() -->
<ul class={cn('flex flex-col', linked ? 'gap-0.5' : 'gap-3.5', className)}>
	{#each rows as row, i (row.label)}
		{#if row.href}
			<li>
				<a
					href={row.href}
					class="group -mx-2 grid min-h-11 grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-x-3 gap-y-1.5 rounded-[14px] px-2 py-1.5 transition-colors duration-150 hover:bg-muted focus-visible:bg-muted"
				>
					{@render content(row, i)}
					<ChevronRight
						class="col-start-3 row-span-2 row-start-1 size-4 text-muted-foreground transition-colors duration-150 group-hover:text-foreground group-focus-visible:text-foreground"
						aria-hidden="true"
					/>
				</a>
			</li>
		{:else}
			<li class="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1.5">
				{@render content(row, i)}
			</li>
		{/if}
	{/each}
</ul>
