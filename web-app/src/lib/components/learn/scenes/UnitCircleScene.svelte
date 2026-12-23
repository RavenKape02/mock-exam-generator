<script lang="ts">
	// The circle of radius 1. The point goes around it counterclockwise: how far across it is, is the
	// cosine, and how far up, the sine. So the axes are named after them.
	import { arcPath, radians } from '#lib/learn/scenes.js';

	let { value }: { value: number } = $props();

	const R = 35;
	const x = $derived(50 + R * Math.cos(radians(value)));
	const y = $derived(50 - R * Math.sin(radians(value)));
	const turn = $derived(((value % 360) + 360) % 360);
	/** Marks at a half and at 1, on both axes */
	const marks = [-1, -0.5, 0.5, 1]
		.map((n) => 50 + n * R)
		.map((n) => `M${n} 48.2v3.6M48.2 ${n}h3.6`)
		.join('');
</script>

<svg
	viewBox="0 0 100 100"
	fill="none"
	stroke-linecap="round"
	aria-hidden="true"
	class="block aspect-square w-full overflow-visible tracking-normal"
>
	<path d="M50 4V96M4 50H96" class="stroke-chalk-axis" stroke-width="1" />
	<path d={marks} class="stroke-chalk-axis" stroke-width="1" />
	<g
		font-size="7.5"
		text-anchor="middle"
		dominant-baseline="central"
		stroke-width="2.5"
		paint-order="stroke"
		class="fill-chalk stroke-board font-medium"
	>
		<text x="94" y="57">cos</text>
		<text x="60" y="6">sin</text>
		<text x="80" y="57">1</text>
		<text x="45" y="20.5">1</text>
	</g>
	<circle cx="50" cy="50" r={R} class="stroke-chalk-soft" stroke-width="1.6" />
	{#if turn}
		<path d={arcPath(50, 50, 9, turn)} class="stroke-chalk-soft" stroke-width="1.4" />
	{/if}
	<path d="M50 50L{x} {y}" class="stroke-chalk-soft" stroke-width="1.4" />
	<path d="M50 50H{x}V{y}" class="stroke-chalk" stroke-width="2.6" stroke-linejoin="round" />
	<circle cx={x} cy={y} r="3.4" class="fill-sidebar-primary" />
</svg>
