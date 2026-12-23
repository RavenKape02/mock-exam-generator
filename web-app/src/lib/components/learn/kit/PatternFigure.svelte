<script lang="ts">
	// One cell of a pattern on a 100 x 100 box: shapes, a letter or number, or a cube net.
	// Every shape is centred on its own x, y and turns around it. At turn 0 a triangle, pentagon, star
	// and arrow point up, a bar lies flat, a flag flies to the right and an ell is the letter L.
	import type { PatternCell, PatternShape } from '#lib/learn/types.js';
	import { cn } from '#lib/utils.js';

	interface Props {
		cell: PatternCell;
		/** The words beside it already say what it is */
		decorative?: boolean;
		class?: string;
	}

	let { cell, decorative = false, class: className }: Props = $props();

	const id = $props.id();

	/** Points on a circle of radius 1, the first one at the top; a star's inner ones sit at `inner` */
	function round(corners: number, inner?: number): [number, number][] {
		const count = inner ? corners * 2 : corners;
		return Array.from({ length: count }, (_, i) => {
			const angle = (i / count) * 2 * Math.PI - Math.PI / 2;
			const r = inner && i % 2 ? inner : 1;
			return [r * Math.cos(angle), r * Math.sin(angle)];
		});
	}

	/** Corners from -1 to 1. A circle and a dot are drawn as circles. */
	const CORNERS: Record<Exclude<PatternShape['kind'], 'circle' | 'dot'>, [number, number][]> = {
		square: [
			[-1, -1],
			[1, -1],
			[1, 1],
			[-1, 1]
		],
		triangle: round(3),
		diamond: [
			[0, -1],
			[0.68, 0],
			[0, 1],
			[-0.68, 0]
		],
		pentagon: round(5),
		hexagon: round(6),
		star: round(5, 0.42),
		arrow: [
			[0, -1],
			[0.75, -0.1],
			[0.28, -0.1],
			[0.28, 1],
			[-0.28, 1],
			[-0.28, -0.1],
			[-0.75, -0.1]
		],
		// The pole, then the cloth
		flag: [
			[-0.6, 1],
			[-0.6, -1],
			[0.8, -0.45],
			[-0.6, 0.1]
		],
		ell: [
			[-0.7, -1],
			[-0.1, -1],
			[-0.1, 0.4],
			[0.7, 0.4],
			[0.7, 1],
			[-0.7, 1]
		],
		bar: [
			[-1, -0.14],
			[1, -0.14],
			[1, 0.14],
			[-1, 0.14]
		]
	};

	const place = (s: PatternShape) =>
		// Read from the right: mirrored first, then turned, then put in its place.
		`translate(${s.x} ${s.y}) rotate(${s.turn ?? 0})${s.flip ? ' scale(-1 1)' : ''}`;
	/** Dots and bars are solid unless the cell says otherwise */
	const shadeOf = (s: PatternShape) =>
		s.shade ?? (s.kind === 'dot' || s.kind === 'bar' ? 'full' : 'none');

	/** The font size, up to `max`, that keeps a text inside `room`. It goes by the number of characters
	    and not by their real widths, so "ABC" and "MNO" in one series are the same size. */
	function fit(text: string, room: number, max: number): number {
		// Widest character in ems: a digit is 0.63, a W is 0.99.
		const widest = /^[\d\s.,:/+−-]*$/.test(text) ? 0.64 : 1;
		return Math.min(max, room / ([...text].length * widest));
	}

	const net = $derived.by(() => {
		if (!cell.net?.length) return null;
		const columns = cell.net.map(({ at }) => at[0]);
		const rows = cell.net.map(({ at }) => at[1]);
		const [left, top] = [Math.min(...columns), Math.min(...rows)];
		const [wide, high] = [Math.max(...columns) - left + 1, Math.max(...rows) - top + 1];
		const size = Math.min(92 / wide, 92 / high, 30);
		const [x0, y0] = [50 - (wide * size) / 2, 50 - (high * size) / 2];
		return cell.net.map(({ at, mark }) => ({
			x: x0 + (at[0] - left) * size,
			y: y0 + (at[1] - top) * size,
			size,
			mark
		}));
	});
</script>

{#snippet outline(s: PatternShape)}
	{@const r = s.size / 2}
	{#if s.kind === 'circle' || s.kind === 'dot'}
		<circle {r} />
	{:else}
		<polygon points={CORNERS[s.kind].map(([x, y]) => `${x * r},${y * r}`).join(' ')} />
	{/if}
{/snippet}

<svg
	viewBox="0 0 100 100"
	fill="none"
	stroke="currentColor"
	stroke-width="3.5"
	stroke-linejoin="round"
	role={decorative ? undefined : 'img'}
	aria-label={decorative ? undefined : cell.alt}
	aria-hidden={decorative || undefined}
	class={cn('block aspect-square w-full', className)}
>
	{#if cell.shapes}
		<!-- The left half of any shape, whose own middle is 0, 0 -->
		<clipPath id="{id}-left"><rect x="-100" y="-100" width="100" height="200" /></clipPath>
		{#each cell.shapes as shape, i (i)}
			{@const shade = shadeOf(shape)}
			<g transform={place(shape)}>
				{#if shade !== 'none'}
					<g
						fill="currentColor"
						stroke="none"
						clip-path={shade === 'half' ? `url(#${id}-left)` : undefined}
					>
						{@render outline(shape)}
					</g>
				{/if}
				{@render outline(shape)}
			</g>
		{/each}
	{:else if net}
		{#each net as square, i (i)}
			<rect x={square.x} y={square.y} width={square.size} height={square.size} stroke-width="2.5" />
			{#if square.mark}
				{@render word(
					square.mark,
					square.x + square.size / 2,
					square.y + square.size / 2,
					fit(square.mark, square.size - 3, square.size * 0.6)
				)}
			{/if}
		{/each}
	{:else if cell.text}
		{@render word(cell.text, 50, 50, fit(cell.text, 96, 48))}
	{/if}
</svg>

{#snippet word(text: string, x: number, y: number, size: number)}
	<text
		{x}
		{y}
		font-size={size}
		text-anchor="middle"
		dominant-baseline="central"
		fill="currentColor"
		stroke="none"
		class="font-semibold">{text}</text
	>
{/snippet}
