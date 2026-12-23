<script lang="ts">
	// A shape turned around its middle, with a faint one left where it started. An arrow shows the way
	// and how far, also for a shape that looks the same again.
	import { radians } from '#lib/learn/scenes.js';
	import type { PatternShape, SceneParams } from '#lib/learn/types.js';
	import PatternFigure from '../steps/PatternFigure.svelte';

	let { value, params }: { value: number; params: SceneParams } = $props();

	const cell = (turn: number) => ({
		alt: '',
		shapes: [{ kind: params.kind as PatternShape['kind'], x: 50, y: 50, size: 58, turn }]
	});
	const arrow = $derived.by(() => {
		const way = value < 0 ? -1 : 1;
		const turn = Math.min(Math.abs(value), 360);
		if (turn < 5) return null;
		// From the top, 45 from the middle. A whole turn stops a hair early: a full circle is empty.
		const at = (degrees: number, r: number) => {
			const angle = radians(way * degrees - 90);
			return `${50 + r * Math.cos(angle)} ${50 + r * Math.sin(angle)}`;
		};
		const end = Math.min(turn, 359.9);
		const back = end - Math.min(8, end / 2);
		return (
			`M${at(0, 45)}A45 45 0 ${end > 180 ? 1 : 0} ${way > 0 ? 1 : 0} ${at(end, 45)}` +
			`M${at(back, 49)}L${at(end, 45)}L${at(back, 41)}`
		);
	});
</script>

<div class="relative text-chalk">
	<PatternFigure cell={cell(0)} decorative class="opacity-35" />
	<PatternFigure cell={cell(value)} decorative class="absolute inset-0" />
	<svg
		viewBox="0 0 100 100"
		fill="none"
		stroke-linecap="round"
		stroke-linejoin="round"
		aria-hidden="true"
		class="absolute inset-0 aspect-square w-full overflow-visible"
	>
		{#if arrow}<path d={arrow} class="stroke-sidebar-primary" stroke-width="2.2" />{/if}
	</svg>
</div>
