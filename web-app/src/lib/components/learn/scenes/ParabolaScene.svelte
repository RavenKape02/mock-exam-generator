<script lang="ts">
	// The curve y = a(x − h)² + k on graph paper, its middle line moving with h.
	import { numberOf, parabolaPoints } from '#lib/learn/scenes.js';
	import type { SceneParams } from '#lib/learn/types.js';

	let { value, params }: { value: number; params: SceneParams } = $props();

	const id = $props.id();

	/** The paper goes from -6 to 6, and one unit is 7.5 wide */
	const LIMIT = 6;
	const x = (n: number) => 50 + n * 7.5;
	const y = (n: number) => 50 - n * 7.5;
	const lines = Array.from({ length: 13 }, (_, i) => 5 + i * 7.5);

	const k = $derived(numberOf(params, 'k'));
	const curve = $derived(
		parabolaPoints(numberOf(params, 'a', 1), value, k, LIMIT)?.map(([a, b]) => `${x(a)} ${y(b)}`)
	);
	const onPaper = $derived(Math.abs(value) <= LIMIT && Math.abs(k) <= LIMIT);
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
	{#if onPaper}
		<path
			d="M{x(value)} 5V95"
			class="stroke-chalk-soft"
			stroke-width="1.2"
			stroke-dasharray="3 3"
		/>
	{/if}
	{#if curve}
		<!-- A curve whose lowest point is below the paper leaves it and comes back: only the parts on the
		     paper show, with half a line's width to spare. -->
		<clipPath id="{id}-paper"><path d="M3.8 3.8H96.2V96.2H3.8z" /></clipPath>
		<path
			d="M{curve[0]}Q{curve[1]} {curve[2]}"
			clip-path="url(#{id}-paper)"
			class="stroke-chalk"
			stroke-width="2.4"
		/>
	{/if}
	<!-- After the curve, with an edge in the board's colour, so it never runs through a number -->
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
	{#if onPaper}
		<circle cx={x(value)} cy={y(k)} r="3" class="fill-sidebar-primary" />
	{/if}
</svg>
