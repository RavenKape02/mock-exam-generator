<script lang="ts">
	// Bars and a dashed line at their mean. The last bar moves, and the mean moves with it, but less.
	import { barsOf, meanOf, show, topOf } from '#lib/learn/scenes.js';
	import type { SceneParams } from '#lib/learn/types.js';

	let { value, params }: { value: number; params: SceneParams } = $props();

	const bars = $derived(barsOf(value, params));
	/** The bars stand on y 88 and the tallest one may be 82 high */
	const scale = $derived(82 / Math.max(1, topOf(value, params), ...bars));
	const mean = $derived(88 - meanOf(bars) * scale);
	const size = $derived(78 / bars.length);
</script>

<svg
	viewBox="0 0 100 100"
	fill="none"
	stroke-linecap="round"
	aria-hidden="true"
	class="block aspect-square w-full overflow-visible tracking-normal"
>
	{#each bars as bar, i (i)}
		<rect
			x={1 + i * size + size * 0.12}
			y={88 - bar * scale}
			width={size * 0.76}
			height={bar * scale}
			class={i === bars.length - 1 ? 'fill-sidebar-primary' : 'fill-chalk-axis'}
		/>
		<text
			x={1 + (i + 0.5) * size}
			y="95"
			font-size={bars.length > 5 ? 7.5 : 8.5}
			text-anchor="middle"
			dominant-baseline="central"
			class="fill-chalk font-medium">{show(bar)}</text
		>
	{/each}
	<path d="M1 88H79" class="stroke-chalk" stroke-width="1.4" />
	<!-- On a dark edge, so it shows on a bar too -->
	<path d="M1 {mean}H79" class="stroke-board" stroke-width="3.4" stroke-linecap="butt" />
	<path
		d="M1 {mean}H79"
		class="stroke-chalk"
		stroke-width="1.6"
		stroke-dasharray="4 3"
		stroke-linecap="butt"
	/>
	<text x="81.5" y={mean} font-size="7.5" dominant-baseline="central" class="fill-chalk font-medium"
		>mean</text
	>
</svg>
