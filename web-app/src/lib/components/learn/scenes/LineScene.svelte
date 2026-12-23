<script lang="ts">
	// A straight line on graph paper, its slope moving. The small steps show the slope: one across,
	// then that many up or down. `compare` is a second slope, dashed, through the same point.
	import { lineEnds, numberOf } from '#lib/learn/scenes.js';
	import type { SceneParams } from '#lib/learn/types.js';

	let { value, params }: { value: number; params: SceneParams } = $props();

	/** The paper goes from -6 to 6, and one unit is 7.5 wide */
	const LIMIT = 6;
	const x = (n: number) => 50 + n * 7.5;
	const y = (n: number) => 50 - n * 7.5;
	const lines = Array.from({ length: 13 }, (_, i) => 5 + i * 7.5);

	const intercept = $derived(numberOf(params, 'intercept'));
	const line = $derived(lineEnds(value, intercept, LIMIT));
	const other = $derived(
		params.compare === undefined ? null : lineEnds(numberOf(params, 'compare'), intercept, LIMIT)
	);
	/** Where the step starts: to the right of the y-axis, or to its left when that leaves the paper */
	const from = $derived(
		[0, -1].find((n) => Math.abs(value * (n + 1) + intercept) <= LIMIT) ?? null
	);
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
	<g
		font-size="7.5"
		text-anchor="middle"
		dominant-baseline="central"
		stroke-width="2.5"
		paint-order="stroke"
		class="fill-chalk-soft stroke-board font-medium"
	>
		<text x={x(4)} y="56.5">4</text>
		<text x={x(-4)} y="56.5">−4</text>
		<text x="44.5" y={y(4)}>4</text>
		<text x="43.5" y={y(-4)}>−4</text>
		<text x="97" y="56.5">x</text>
		<text x="57" y="2">y</text>
	</g>
	{#if other}
		<path
			d="M{x(other[0][0])} {y(other[0][1])}L{x(other[1][0])} {y(other[1][1])}"
			class="stroke-chalk-soft"
			stroke-width="1.6"
			stroke-dasharray="4 3.5"
		/>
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
			d="M{x(from)} {y(value * from + intercept)}h7.5V{y(value * (from + 1) + intercept)}"
			class="stroke-chalk"
			stroke-width="1.8"
			stroke-linejoin="round"
		/>
	{/if}
</svg>
