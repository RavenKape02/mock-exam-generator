<script lang="ts">
	// A still chalk drawing from a lesson file, on a 100 x 100 box. Picture gives it its words.
	import type { DrawPart } from '#lib/learn/types.js';
	import { cn } from '#lib/utils.js';

	interface Props {
		parts: DrawPart[];
		class?: string;
	}

	let { parts, class: className }: Props = $props();

	/** Part of a circle, clockwise. A whole turn needs two halves: an arc back to its start is empty. */
	function arcPath([x, y, r, from, to]: [number, number, number, number, number]): string {
		const turn = (((to - from) % 360) + 360) % 360 || 360;
		const point = (degrees: number) => {
			const angle = (degrees * Math.PI) / 180;
			return `${x + r * Math.cos(angle)} ${y + r * Math.sin(angle)}`;
		};
		const half = `A${r} ${r} 0 0 1 `;
		return `M${point(from)}${half}${point(from + turn / 2)}${half}${point(from + turn)}`;
	}
</script>

<svg
	viewBox="0 0 100 100"
	fill="none"
	stroke-width="1.6"
	stroke-linecap="round"
	stroke-linejoin="round"
	aria-hidden="true"
	class={cn('block aspect-square w-full overflow-visible', className)}
>
	{#each parts as part, i (i)}
		{@const stroke = 'soft' in part && part.soft ? 'stroke-chalk-soft' : 'stroke-chalk'}
		{@const dash = 'dashed' in part && part.dashed ? '4 3.5' : undefined}
		{#if 'line' in part}
			{@const points = part.line.map((point) => point.join(' ')).join('L')}
			<path d="M{points}{part.closed ? 'Z' : ''}" class={stroke} stroke-dasharray={dash} />
		{:else if 'circle' in part}
			{@const [cx, cy, r] = part.circle}
			{@const fill = part.filled && (part.soft ? 'fill-chalk-soft' : 'fill-chalk')}
			<circle {cx} {cy} {r} class={[stroke, fill]} stroke-dasharray={dash} />
		{:else if 'arc' in part}
			<path d={arcPath(part.arc)} class={stroke} />
		{:else if 'right' in part}
			{@const [x, y, turn] = part.right}
			<!-- At turn 0 it opens up and to the right of its corner -->
			<path
				d="M0-7H7V0"
				transform="translate({x} {y}) rotate({turn})"
				class="stroke-chalk"
				stroke-width="1.2"
			/>
		{/if}
	{/each}
	<!-- Last, with an edge in the board's colour, so a line never runs through a letter -->
	{#each parts as part, i (i)}
		{#if 'label' in part}
			<text
				x={part.at[0]}
				y={part.at[1]}
				font-size="8.5"
				text-anchor="middle"
				dominant-baseline="central"
				stroke-width="2.5"
				paint-order="stroke"
				class={['stroke-board font-medium', part.soft ? 'fill-chalk-soft' : 'fill-chalk']}
				>{part.label}</text
			>
		{/if}
	{/each}
</svg>
