<script lang="ts">
	// A bar cut into equal parts, some of them shaded. `compare` draws a second bar of the same length
	// under it ("1/2"), with a dashed line from the end of its shaded part.
	import { clamp, partsOf } from '#lib/learn/scenes.js';
	import type { SceneParams } from '#lib/learn/types.js';

	let { value, params }: { value: number; params: SceneParams } = $props();

	const WIDTH = 96;
	const bar = $derived(partsOf(value, params));
	const other = $derived.by(() => {
		if (!params.compare) return null;
		const [shaded, parts] = String(params.compare).split('/').map(Number);
		return partsOf(shaded, { parts });
	});
</script>

{#snippet drawn({ parts, shaded }: { parts: number; shaded: number }, y: number, fill: string)}
	{@const size = WIDTH / parts}
	{@const gap = Math.min(1.6, size / 4)}
	{#each { length: parts }, i (i)}
		{@const x = 2 + i * size + gap / 2}
		<rect {x} {y} width={(size - gap) * clamp(shaded - i, 0, 1)} height="30" class={fill} />
		<rect {x} {y} width={size - gap} height="30" class="stroke-chalk-axis" stroke-width="0.8" />
	{/each}
{/snippet}

<svg
	viewBox="0 0 100 100"
	fill="none"
	aria-hidden="true"
	class="block aspect-square w-full overflow-visible tracking-normal"
>
	{@render drawn(bar, other ? 12 : 35, 'fill-sidebar-primary')}
	{#if other}
		{@const end = 2 + WIDTH * (other.shaded / other.parts)}
		{@render drawn(other, 52, 'fill-chalk-soft')}
		<path d="M{end} 6V88" class="stroke-chalk" stroke-width="1.4" stroke-dasharray="3 2.5" />
		<text
			x="50"
			y="93"
			font-size="8.5"
			text-anchor="middle"
			dominant-baseline="central"
			class="fill-chalk font-medium">{params.compare}</text
		>
	{/if}
</svg>
