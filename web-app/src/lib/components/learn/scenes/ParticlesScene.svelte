<script lang="ts">
	// The same 20 particles as a solid, a liquid and a gas, beside a thermometer with marks where it
	// melts and boils. They stand still: only the state moves them.
	import { clamp, numberOf, particlesAt, show } from '#lib/learn/scenes.js';
	import type { SceneParams } from '#lib/learn/types.js';

	let { value, params }: { value: number; params: SceneParams } = $props();

	const melt = $derived(numberOf(params, 'melt'));
	const boil = $derived(numberOf(params, 'boil', 100));
	const dots = $derived(particlesAt(value, params));
	/** The tube goes from y 78 up to y 6, a little past the slider's ends */
	const tube = $derived.by(() => {
		const low = Math.min(melt, value, numberOf(params, 'min', melt));
		const high = Math.max(boil, value, numberOf(params, 'max', boil));
		const room = (high - low) * 0.12;
		return (degrees: number) =>
			78 - clamp((degrees - low + room) / (high - low + 2 * room), 0, 1) * 72;
	});
</script>

<svg
	viewBox="0 0 100 100"
	fill="none"
	stroke-linecap="round"
	stroke-linejoin="round"
	aria-hidden="true"
	class="block aspect-square w-full overflow-visible tracking-normal"
>
	<g transform="translate(-1 5)">
		{#each dots as [x, y], i (i)}
			<circle cx={x} cy={y} r="3.9" class="fill-chalk" />
		{/each}
		<path d="M0 0V90H66V0" class="stroke-chalk-axis" stroke-width="2" />
	</g>

	<!-- A mark and a number, so it can be read against the marks -->
	{#each [melt, boil] as degrees (degrees)}
		<path d="M77 {tube(degrees)}h5" class="stroke-chalk-soft" stroke-width="1.4" />
		<text
			x="83.5"
			y={tube(degrees)}
			font-size="7.5"
			dominant-baseline="central"
			class="fill-chalk-soft font-medium">{show(degrees).replace(',', '')}°</text
		>
	{/each}
	<rect x="70.5" y="3" width="6" height="84" rx="3" class="stroke-chalk-soft" stroke-width="1.4" />
	<circle cx="73.5" cy="89" r="5.5" class="fill-sidebar-primary" />
	<path
		d="M73.5 88V{tube(value)}"
		class="stroke-sidebar-primary"
		stroke-width="3"
		stroke-linecap="butt"
	/>
</svg>
