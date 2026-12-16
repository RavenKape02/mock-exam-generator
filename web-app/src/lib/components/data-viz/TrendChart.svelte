<script lang="ts">
	// Hand-made SVG line chart (no chart library). Each series is one line; points can link somewhere.
	interface Point {
		/** Short x label, e.g. "Oct 12" */
		label: string;
		/** 0–100 */
		value: number;
		href?: string;
	}

	interface Series {
		name: string;
		color: string;
		points: Point[];
	}

	interface Props {
		series: Series[];
		height?: number;
		label: string;
		/** Always hide every other x label (it also happens on its own below 420px) */
		sparseLabels?: boolean;
	}

	let { series, height = 200, label, sparseLabels = false }: Props = $props();

	// The chart's units are real pixels (its measured width), so text, dots and tap areas keep their
	// size on every screen instead of shrinking with the chart.
	let width = $state(600);
	const W = $derived(Math.max(width, 240));
	const PAD = { top: 12, right: 12, bottom: 28, left: 34 };
	// Points sit a little inside the plot so the first date clears the y-axis numbers.
	const INSET = 20;
	const ticks = [0, 25, 50, 75, 100];

	const count = $derived(Math.max(...series.map((s) => s.points.length), 1));
	const xs = (i: number) =>
		PAD.left +
		INSET +
		(count === 1 ? 0 : (i / (count - 1)) * (W - PAD.left - PAD.right - 2 * INSET));
	// Show every date unless neighbouring labels would sit closer than 52px.
	const sparse = $derived(
		sparseLabels || (count > 1 && (W - PAD.left - PAD.right - 2 * INSET) / (count - 1) < 52)
	);
	const ys = (v: number) => PAD.top + (1 - v / 100) * (height - PAD.top - PAD.bottom);
	const labels = $derived(series[0]?.points.map((p) => p.label) ?? []);
	// An image cannot hold links, so a chart with linked points is a labelled group instead.
	// Each link carries its own name; the axis text is then only visual.
	const linked = $derived(series.some((s) => s.points.some((p) => p.href)));

	// With several lines, each one also gets its own dash and marker shape, so the subjects differ
	// without colour (colour-blind students, forced colours). A single line stays solid with circles.
	type Shape = 'circle' | 'square' | 'diamond' | 'triangle';
	const SHAPES: Shape[] = ['circle', 'square', 'diamond', 'triangle'];
	// Solid, dashed, dotted, dash-dot. The lines have round caps, which add half the stroke (1.25px)
	// to each end of a dash, so the numbers below give dashes of about 7, 3 and 10 with 4-6px gaps.
	const DASHES = [undefined, '4.5 7.5', '0.5 7', '7.5 6.5 0.5 6.5'];
	const multi = $derived(series.length > 1);
	const shapeOf = (k: number): Shape => (multi ? SHAPES[k % SHAPES.length] : 'circle');
	const dashOf = (k: number) => (multi ? DASHES[k % DASHES.length] : undefined);

	/** Outline of a marker centred on (x, y); r is the circle's radius, the other shapes match its size. */
	function markerPath(shape: Shape, x: number, y: number, r: number) {
		switch (shape) {
			case 'square':
				return `M${x - r} ${y - r}h${2 * r}v${2 * r}h${-2 * r}z`;
			case 'diamond': {
				const d = r * 1.25;
				return `M${x} ${y - d}L${x + d} ${y}L${x} ${y + d}L${x - d} ${y}z`;
			}
			case 'triangle': {
				const t = r * 1.3;
				return `M${x} ${y - t}L${x + t * 0.866} ${y + t / 2}L${x - t * 0.866} ${y + t / 2}z`;
			}
			default:
				return `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;
		}
	}
</script>

{#snippet marker(shape: Shape, x: number, y: number, color: string, r = 4, width = 2.5)}
	<path
		d={markerPath(shape, x, y, r)}
		fill="var(--card)"
		stroke={color}
		stroke-width={width}
		stroke-linejoin="round"
	/>
{/snippet}

<figure class="w-full" bind:clientWidth={width}>
	<svg
		viewBox="0 0 {W} {height}"
		width="100%"
		{height}
		class="block overflow-visible"
		role={linked ? 'group' : 'img'}
		aria-label={label}
	>
		<g aria-hidden={linked ? 'true' : undefined}>
			{#each ticks as t (t)}
				<line
					x1={PAD.left}
					x2={W - PAD.right}
					y1={ys(t)}
					y2={ys(t)}
					stroke="var(--border)"
					stroke-width="1"
				/>
				<text
					x={PAD.left - 8}
					y={ys(t)}
					dy="0.32em"
					text-anchor="end"
					class="fill-muted-foreground text-xs tabular">{t}</text
				>
			{/each}
			{#each labels as l, i (i)}
				{#if !sparse || i % 2 === 0 || i === labels.length - 1}
					<text x={xs(i)} y={height - 8} text-anchor="middle" class="fill-muted-foreground text-xs"
						>{l}</text
					>
				{/if}
			{/each}
		</g>
		{#each series as s, k (s.name)}
			<polyline
				points={s.points.map((p, i) => `${xs(i)},${ys(p.value)}`).join(' ')}
				fill="none"
				stroke={s.color}
				stroke-width="2.5"
				stroke-dasharray={dashOf(k)}
				stroke-linejoin="round"
				stroke-linecap="round"
				vector-effect="non-scaling-stroke"
			/>
			{#each s.points as p, i (i)}
				{#if p.href}
					<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- callers pass resolved hrefs -->
					<a href={p.href} aria-label="{s.name}, {p.label}: {p.value}%">
						<circle cx={xs(i)} cy={ys(p.value)} r="14" fill="transparent" />
						{@render marker(shapeOf(k), xs(i), ys(p.value), s.color)}
					</a>
				{:else}
					{@render marker(shapeOf(k), xs(i), ys(p.value), s.color)}
				{/if}
			{/each}
		{/each}
	</svg>
	{#if multi}
		<figcaption class="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
			{#each series as s, k (s.name)}
				<span class="inline-flex items-center gap-1.5">
					<!-- The line's dash with its marker in the middle, as drawn in the chart -->
					<svg
						viewBox="0 0 32 12"
						width="32"
						height="12"
						class="shrink-0 overflow-visible"
						aria-hidden="true"
					>
						<line
							x1="1"
							x2="31"
							y1="6"
							y2="6"
							stroke={s.color}
							stroke-width="2"
							stroke-dasharray={dashOf(k)}
							stroke-linecap="round"
						/>
						{@render marker(shapeOf(k), 16, 6, s.color, 3.25, 2)}
					</svg>{s.name}
				</span>
			{/each}
		</figcaption>
	{/if}
</figure>
