<script lang="ts">
	// A box pulled along a floor with nothing slowing it down. Both arrows have one scale, 1 N as long
	// as 1 m/s²: on a box of 2 kg the acceleration is half as long as the force.
	import { clamp, forceOf, numberOf, show, topOf } from '#lib/learn/scenes.js';
	import type { SceneParams } from '#lib/learn/types.js';

	let { value, params }: { value: number; params: SceneParams } = $props();

	const mass = $derived(Math.max(0.01, numberOf(params, 'mass', 1)));
	/** The same stuff: eight times the mass is twice as wide */
	const size = $derived(clamp(17 * Math.cbrt(mass), 14, 38));
	const force = $derived(forceOf(value));
	const scale = $derived.by(() => {
		// A still picture has room for 20 N, so that two of them can be compared.
		const top = params.max === undefined ? Math.max(20, force) : topOf(force, params);
		return (86 - size) / Math.max(top, top / mass);
	});
</script>

{#snippet arrow(y: number, length: number, name: string, colour: string)}
	{@const from = 3 + size}
	{@const head = Math.min(5, length)}
	{#if length > 0.5}
		<path
			d="M{from} {y}h{length}m{-head} {-head * 0.8}l{head} {head * 0.8}l{-head} {head * 0.8}"
			class={colour}
			stroke-width="2.4"
		/>
		<text
			x={from + length + 6}
			{y}
			font-size="9"
			text-anchor="middle"
			dominant-baseline="central"
			class="fill-chalk font-medium italic">{name}</text
		>
	{/if}
{/snippet}

<svg
	viewBox="0 0 100 100"
	fill="none"
	stroke-linecap="round"
	stroke-linejoin="round"
	aria-hidden="true"
	class="block aspect-square w-full overflow-visible tracking-normal"
>
	<path d="M1 76H99" class="stroke-chalk-axis" stroke-width="1.6" />
	<rect
		x="3"
		y={75 - size}
		width={size}
		height={size}
		rx="1.5"
		class="fill-chalk/15 stroke-chalk"
		stroke-width="2"
	/>
	<text
		x={Math.max(10, 3 + size / 2)}
		y="85"
		font-size="8.5"
		text-anchor="middle"
		dominant-baseline="central"
		class="fill-chalk font-medium">{show(mass)} kg</text
	>
	{@render arrow(75 - size / 2, force * scale, 'F', 'stroke-sidebar-primary')}
	{@render arrow(62 - size, (force / mass) * scale, 'a', 'stroke-chalk')}
</svg>
