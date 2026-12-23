<script lang="ts">
	// A straight line on graph paper, its slope moving. The small steps show the slope: one across,
	// then that many up or down. `compare` is a second slope, dashed, through the same point, and
	// `point` is a place to reach.
	import {
		gapBetween,
		lineEnds,
		numberOf,
		pointOf,
		stepsApart,
		stepStart,
		widthOf,
		type Box
	} from '#lib/learn/scenes.js';
	import type { SceneParams } from '#lib/learn/types.js';

	let { value, params }: { value: number; params: SceneParams } = $props();

	/** The paper goes from -6 to 6, and one unit is 7.5 wide */
	const LIMIT = 6;
	const x = (n: number) => 50 + n * 7.5;
	const y = (n: number) => 50 - n * 7.5;
	const lines = Array.from({ length: 13 }, (_, i) => 5 + i * 7.5);

	const intercept = $derived(numberOf(params, 'intercept'));
	const line = $derived(lineEnds(value, intercept, LIMIT));
	const compare = $derived(params.compare === undefined ? null : numberOf(params, 'compare'));
	const other = $derived(compare === null ? null : lineEnds(compare, intercept, LIMIT));
	const [from, otherFrom] = $derived(
		compare === null
			? [stepStart(value, intercept, LIMIT), null]
			: stepsApart(value, compare, intercept, LIMIT)
	);
	const point = $derived(pointOf(params));

	/** One across, then as far up or down as the line goes in that one */
	const stepPath = (start: number, slope: number) =>
		`M${x(start)} ${y(slope * start + intercept)}h7.5V${y(slope * (start + 1) + intercept)}`;
	/** The two lines of that step */
	function stepBoxes(start: number, slope: number): Box[] {
		const [from, to] = [start, start + 1].map((n) => y(slope * n + intercept));
		return [
			{ at: [x(start + 0.5), from], reach: [3.75, 0] },
			{ at: [x(start + 1), (from + to) / 2], reach: [0, Math.abs(to - from) / 2] }
		];
	}

	const SIZE = 7.5;
	/** The numbers on the axes, without one that would cut into the ring of the point or into a step */
	const numbers = $derived.by(() => {
		const steps = [
			...(from !== null && value ? stepBoxes(from, value) : []),
			...(otherFrom !== null && compare !== null ? stepBoxes(otherFrom, compare) : [])
		];
		const all: [text: string, left: number, top: number][] = [
			['4', x(4), 56.5],
			['−4', x(-4), 56.5],
			['4', 44.5, y(4)],
			['−4', 43.5, y(-4)]
		];
		return all.filter(([text, left, top]) => {
			// With the edge around it
			const number: Box = { at: [left, top], reach: [(widthOf(text) * SIZE) / 2 + 1.25, 4] };
			return (
				steps.every((line) => gapBetween(number, line) > 1) &&
				// The ring's radius and half its line
				(!point || gapBetween(number, { at: [x(point[0]), y(point[1])], reach: [0, 0] }) > 3.75)
			);
		});
	});
</script>

<svg
	viewBox="0 0 100 100"
	fill="none"
	stroke-linecap="round"
	aria-hidden="true"
	class="block aspect-square w-full overflow-visible tracking-normal"
>
	<path
		d={lines.map((n) => `M${n} 5V95M5 ${n}H95`).join('')}
		class="stroke-chalk-line"
		stroke-width="0.7"
	/>
	<path d="M50 3V97M3 50H97" class="stroke-chalk-axis" stroke-width="1.2" />
	{#if other}
		<path
			d="M{x(other[0][0])} {y(other[0][1])}L{x(other[1][0])} {y(other[1][1])}"
			class="stroke-chalk-soft"
			stroke-width="1.6"
			stroke-dasharray="4 3.5"
		/>
	{/if}
	{#if otherFrom !== null && compare !== null}
		<path
			d={stepPath(otherFrom, compare)}
			class="stroke-chalk-soft"
			stroke-width="1.4"
			stroke-dasharray="1.6 2.4"
			stroke-linejoin="round"
		/>
	{/if}
	{#if point}
		<!-- Under the line, so the line shows inside the ring when it gets there -->
		<circle cx={x(point[0])} cy={y(point[1])} r="3" class="stroke-chalk" stroke-width="1.5" />
	{/if}
	{#if line}
		<path
			d="M{x(line[0][0])} {y(line[0][1])}L{x(line[1][0])} {y(line[1][1])}"
			class="stroke-sidebar-primary"
			stroke-width="2.4"
		/>
	{/if}
	{#if from !== null && value}
		<path
			d={stepPath(from, value)}
			class="stroke-chalk"
			stroke-width="1.8"
			stroke-linejoin="round"
		/>
	{/if}
	<!-- Last, with an edge in the board's colour, so no line runs through a number -->
	<g
		font-size={SIZE}
		text-anchor="middle"
		dominant-baseline="central"
		stroke-width="2.5"
		paint-order="stroke"
		class="fill-chalk-soft stroke-board font-medium"
	>
		{#each numbers as [text, left, top], i (i)}<text x={left} y={top}>{text}</text>{/each}
		<text x="97" y="56.5">x</text>
		<text x="57" y="2">y</text>
	</g>
</svg>
