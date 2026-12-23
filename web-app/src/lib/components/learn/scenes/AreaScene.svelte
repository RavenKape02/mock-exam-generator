<script lang="ts">
	// A rectangle or a circle on squared paper, so its area can be counted. One square is 1 by 1.
	import { numberOf, show, tidyStep, topOf } from '#lib/learn/scenes.js';
	import type { SceneParams } from '#lib/learn/types.js';

	let { value, params }: { value: number; params: SceneParams } = $props();

	const circle = $derived(params.shape === 'circle');
	const height = $derived(numberOf(params, 'height'));
	/** How many units the paper is wide. A circle needs its whole width. */
	const units = $derived(
		Math.max(
			10,
			Math.ceil(circle ? topOf(value, params) * 2 : Math.max(topOf(value, params), height))
		)
	);
	const unit = $derived(86 / units);
	/** Squares of 1 by 1, or larger ones when those would be too small to see */
	const step = $derived(Math.max(1, tidyStep(units / 30)));
	/** From the middle for a circle, from the bottom left corner for a rectangle */
	const cuts = $derived.by(() => {
		const count = Math.floor(units / step + 1e-9);
		const shift = circle ? ((units / 2) % step) * unit : 0;
		return Array.from({ length: count + 1 }, (_, i) => shift + i * step * unit).filter(
			(n) => n <= 86.01
		);
	});
	const wide = $derived(value * unit);
	const high = $derived(height * unit);
</script>

<svg
	viewBox="0 0 100 100"
	fill="none"
	stroke-width="2"
	stroke-linejoin="round"
	stroke-linecap="round"
	aria-hidden="true"
	class="block aspect-square w-full overflow-visible tracking-normal"
>
	<!-- The paper keeps room for the labels at the left and below a rectangle. -->
	<g transform={circle ? 'translate(7 7)' : 'translate(13 1)'}>
		{#if circle}
			<circle cx="43" cy="43" r={wide} class="fill-chalk/15" />
		{:else}
			<rect y={86 - high} width={wide} height={high} class="fill-chalk/15" />
		{/if}
		<path
			d={cuts.map((n) => `M${n} 0V86M0 ${86 - n}H86`).join('')}
			class="stroke-chalk-axis/45"
			stroke-width="0.7"
		/>
		{#if circle}
			<circle cx="43" cy="43" r={wide} class="stroke-chalk" />
			<path d="M43 43h{wide}" class="stroke-sidebar-primary" stroke-width="2.4" />
			<circle cx="43" cy="43" r="1.6" class="fill-chalk" />
			{@render label(show(value), 43 + wide / 2, 36.5)}
		{:else}
			<rect y={86 - high} width={wide} height={high} class="stroke-chalk" />
			<path d="M0 86h{wide}" class="stroke-sidebar-primary" stroke-width="2.4" />
			{@render label(show(value), wide / 2, 93.5)}
			{@render label(show(height), -7.5, 86 - high / 2)}
		{/if}
	</g>
</svg>

{#snippet label(text: string, x: number, y: number)}
	<text
		{x}
		{y}
		font-size="8.5"
		text-anchor="middle"
		dominant-baseline="central"
		stroke-width="2.5"
		paint-order="stroke"
		class="fill-chalk stroke-board font-medium">{text}</text
	>
{/snippet}
