<script lang="ts">
	// Two gauges: how much goes in, and how much comes out. The rule between them is not shown, so the
	// student finds it by moving the first one.
	import { clamp, levelOutput, numberOf, tidyStep, topOf, wrapWords } from '#lib/learn/scenes.js';
	import type { SceneParams } from '#lib/learn/types.js';

	let { value, params }: { value: number; params: SceneParams } = $props();

	const input = $derived(
		value / (params.max === undefined ? tidyStep(value) : topOf(value, params))
	);
	const output = $derived.by(() => {
		const amount = levelOutput(value, params);
		if (params.rule === 'peak') return amount / 100;
		if (params.max === undefined) return amount / tidyStep(amount);
		// The most that comes out anywhere on the slider
		const ends = [numberOf(params, 'min'), numberOf(params, 'max')].map((v) =>
			levelOutput(v, params)
		);
		return amount / Math.max(amount, ...ends.filter(Number.isFinite));
	});
</script>

{#snippet gauge(x: number, part: number, name: string, fill: string)}
	{@const full = clamp(part || 0, 0, 1) * 70}
	<rect {x} y={75 - full} width="24" height={full} class={fill} />
	<!-- A mark at each quarter, light on the empty part and dark on the full one -->
	{#each [22.5, 40, 57.5] as y (y)}
		<path
			d="M{x} {y}h{y === 40 ? 8 : 5}"
			class={y > 75 - full ? 'stroke-board' : 'stroke-chalk-axis'}
			stroke-width="1.2"
			stroke-linecap="butt"
		/>
	{/each}
	<rect {x} y="5" width="24" height="70" rx="2" class="stroke-chalk" stroke-width="1.8" />
	{#each wrapWords(name, 12) as line, i (i)}
		<text
			x={x + 12}
			y={83 + i * 8.5}
			font-size="7.5"
			text-anchor="middle"
			dominant-baseline="central"
			class="fill-chalk font-medium">{line}</text
		>
	{/each}
{/snippet}

<svg
	viewBox="0 0 100 100"
	fill="none"
	stroke-linecap="round"
	stroke-linejoin="round"
	aria-hidden="true"
	class="block aspect-square w-full overflow-visible tracking-normal"
>
	{@render gauge(12, input, String(params.input), 'fill-sidebar-primary')}
	<path d="M44 40h12m-4.5-4l4.5 4l-4.5 4" class="stroke-chalk-soft" stroke-width="2" />
	{@render gauge(64, output, String(params.output), 'fill-chalk-soft')}
</svg>
