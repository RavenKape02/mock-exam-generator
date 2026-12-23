<script lang="ts">
	// A trip at one speed: how far the jeepney gets in the time, on the road and on a graph of
	// distance against time. A higher speed makes a steeper line.
	import { labelEvery, numberOf, show, tidyStep, topOf } from '#lib/learn/scenes.js';
	import type { SceneParams } from '#lib/learn/types.js';

	let { value, params }: { value: number; params: SceneParams } = $props();

	const hours = $derived(Math.max(0.01, numberOf(params, 'hours', 1)));
	/** Kilometres at the top of the graph. A still picture has a jeepney's usual top speed. */
	const top = $derived(
		(params.max === undefined ? Math.max(value, 60) : topOf(value, params)) * hours
	);
	const ticksOf = (end: number) => {
		const step = tidyStep(end / 5);
		return Array.from({ length: Math.floor(end / step + 1e-9) }, (_, i) => (i + 1) * step);
	};

	/** The hours under the graph. When they do not all fit, the last one stays and others go. */
	const times = $derived.by(() => {
		const ticks = ticksOf(hours);
		const all = ticks.map((n, i) => ({
			n,
			text: show(n) + (i === ticks.length - 1 ? ' h' : '')
		}));
		const gap = (75 * ticks[0]) / hours;
		const every = labelEvery(
			all.map(({ text }) => text),
			gap,
			7.5
		);
		return all.filter((_, i) => (all.length - 1 - i) % every === 0);
	});

	// The graph's corner is at 17, 85.
	const x = (time: number) => 17 + (time / hours) * 75;
	const y = (distance: number) => 85 - (distance / top) * 50;
	const distance = $derived(value * hours);
</script>

<svg
	viewBox="0 0 100 100"
	fill="none"
	stroke-linecap="round"
	stroke-linejoin="round"
	aria-hidden="true"
	class="block aspect-square w-full overflow-visible tracking-normal"
>
	<path d="M1 18H99" class="stroke-chalk-axis" stroke-width="1.4" />
	<!-- 31 wide. Its back is where it started when the distance is 0. -->
	<g transform="translate({1 + (distance / top) * 66} 3.5)" class="stroke-chalk" stroke-width="1.3">
		<path d="M1 11.5V2.6Q1 1 2.6 1H21.5L24 5.6H28.5Q30 5.6 30 7.2V11.5Z" class="fill-board" />
		<path
			d="M3.5 3.5H20L21.5 6.3H3.5ZM7.6 3.5V6.3M11.7 3.5V6.3M15.8 3.5V6.3M1 8.8H30M5-1.2H18M7-1.2V1M16-1.2V1"
			stroke-width="1"
		/>
		<circle cx="7.5" cy="12" r="2.5" class="fill-board" />
		<circle cx="24.5" cy="12" r="2.5" class="fill-board" />
	</g>

	<path
		d={ticksOf(top)
			.map((n) => `M17 ${y(n)}H92`)
			.join('') +
			ticksOf(hours)
				.map((n) => `M${x(n)} 85V35`)
				.join('')}
		class="stroke-chalk-line"
		stroke-width="0.8"
	/>
	<path d="M17 33V85H94" class="stroke-chalk-axis" stroke-width="1.4" />
	<path
		d="M17 {y(distance)}H92V85"
		class="stroke-chalk-soft"
		stroke-width="1.1"
		stroke-dasharray="2.5 2.5"
	/>
	<path d="M17 85L92 {y(distance)}" class="stroke-sidebar-primary" stroke-width="2.4" />
	<circle cx="92" cy={y(distance)} r="2.8" class="fill-sidebar-primary" />
	<g font-size="7.5" dominant-baseline="central" class="fill-chalk-soft font-medium">
		<g text-anchor="end">
			{#each ticksOf(top) as n (n)}<text x="14.5" y={y(n)}>{show(n)}</text>{/each}
		</g>
		<g text-anchor="middle">
			{#each times as { n, text } (n)}<text x={x(n)} y="93">{text}</text>{/each}
		</g>
		<text x="17" y="28" text-anchor="middle">km</text>
		<text x="17" y="93" text-anchor="middle">0</text>
	</g>
</svg>
