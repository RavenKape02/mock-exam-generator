<script lang="ts">
	// Study days as chalk tally marks: the bundle of five being filled now. The number is always
	// written beside it, so screen readers skip the drawing.
	import { cn } from '#lib/utils.js';

	interface Props {
		count: number;
		/** Today's mark is new: draw it in chalk yellow */
		fresh?: boolean;
		class?: string;
	}

	let { count, fresh = false, class: className }: Props = $props();

	/** Four strokes and the slash across them, on a box 96 high */
	const STROKES = [
		'M26 14c-2 22 1 44-1 68',
		'M54 12c2 24-1 46 1 70',
		'M83 14c-2 20 1 46-1 68',
		'M111 12c1 24-2 46 0 70',
		'M8 76C48 58 92 40 140 18'
	];
	/** The box ends after the last stroke, so any number of them sits in the middle */
	const WIDTHS = [51, 80, 108, 137, 150];

	const drawn = $derived(count > 0 ? ((count - 1) % 5) + 1 : 0);
</script>

{#if drawn}
	<svg
		viewBox="0 0 {WIDTHS[drawn - 1]} 96"
		fill="none"
		stroke="currentColor"
		stroke-width="6"
		stroke-linecap="round"
		aria-hidden="true"
		class={cn('h-24 w-auto', className)}
	>
		{#each STROKES.slice(0, drawn) as d, i (i)}
			{@const newest = fresh && i === drawn - 1}
			<path {d} pathLength="1" class={newest ? 'tally-new text-sidebar-primary' : undefined} />
		{/each}
	</svg>
{/if}
