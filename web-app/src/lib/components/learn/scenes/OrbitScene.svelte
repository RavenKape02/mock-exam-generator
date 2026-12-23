<script lang="ts">
	// `moon`: the Moon going around Earth, seen from above the north, with sunlight from the right.
	// Below, how it looks from the Philippines. `seasons`: Earth going around the Sun, its axis always
	// leaning the same way. The Sun is the yellow part. Nothing has its true size or distance.
	import { AXIS, EQUATOR, POLE, moonPath, radians, seasonView } from '#lib/learn/scenes.js';
	import type { SceneParams } from '#lib/learn/types.js';

	let { value, params }: { value: number; params: SceneParams } = $props();

	const moon = $derived({
		x: 42 + 26 * Math.cos(radians(value)),
		y: 34 - 26 * Math.sin(radians(value))
	});
	const earth = $derived.by(() => {
		const { x, y, sun, part } = seasonView(value);
		// `moonPath` lights a ball from the right, so this is how far around it that part is.
		return {
			x: 50 + 37 * x,
			y: 50 + 37 * y,
			sun,
			phase: (Math.acos(1 - 2 * part) * 180) / Math.PI
		};
	});
	/** Earth's radius in `seasons` */
	const R = 10;
</script>

<svg
	viewBox="0 0 100 100"
	fill="none"
	stroke-linecap="round"
	stroke-linejoin="round"
	aria-hidden="true"
	class="block aspect-square w-full overflow-visible tracking-normal"
>
	{#if params.mode === 'seasons'}
		<ellipse
			cx="50"
			cy="50"
			rx="37"
			ry={37 * Math.abs(seasonView(0).y)}
			class="stroke-chalk-axis"
			stroke-width="1.1"
			stroke-dasharray="3 3"
		/>
		<circle cx="50" cy="50" r="7.5" class="fill-sidebar-primary" />
		<g transform="translate({earth.x} {earth.y})">
			<!-- The south end goes behind the ball and the north end comes out of its front. -->
			<path d="M0 0V14" transform="rotate({AXIS})" class="stroke-chalk" stroke-width="1.6" />
			<circle r={R} class="fill-chalk-line" />
			<path d={moonPath(earth.phase, R)} transform="rotate({earth.sun})" class="fill-chalk-soft" />
			<circle r={R} class="stroke-chalk" stroke-width="1.4" />
			<g transform="rotate({AXIS})">
				<path d="M{-R} 0A{R} {R * EQUATOR} 0 0 0 {R} 0" class="stroke-board" stroke-width="1.6" />
				<path d="M0 {-R * POLE}V-14" class="stroke-chalk" stroke-width="1.6" />
			</g>
			<text
				x={18.5 * Math.sin(radians(AXIS))}
				y={-18.5 * Math.cos(radians(AXIS))}
				font-size="8"
				text-anchor="middle"
				dominant-baseline="central"
				stroke-width="2.5"
				paint-order="stroke"
				class="fill-chalk stroke-board font-medium">N</text
			>
		</g>
	{:else}
		{#each [18, 34, 50] as y (y)}
			<path d="M98 {y}H84m4-3.5l-4 3.5l4 3.5" class="stroke-sidebar-primary" stroke-width="1.8" />
		{/each}
		<circle
			cx="42"
			cy="34"
			r="26"
			class="stroke-chalk-axis"
			stroke-width="1.1"
			stroke-dasharray="3 3"
		/>
		<path d="M42 34L{moon.x} {moon.y}" class="stroke-chalk-axis" stroke-width="1.1" />
		{@render ball(42, 34, 8.5)}
		{@render ball(moon.x, moon.y, 5.5)}
		<circle cx="26" cy="84" r="14" class="fill-chalk-line stroke-chalk-soft" stroke-width="1.1" />
		<path d={moonPath(value, 14)} transform="translate(26 84)" class="fill-chalk" />
		<g font-size="7.5" dominant-baseline="central" class="fill-chalk-soft font-medium">
			<text x="91" y="7" text-anchor="middle">Sun</text>
			<text
				x="42"
				y="48.5"
				text-anchor="middle"
				stroke-width="2"
				paint-order="stroke"
				class="stroke-board">Earth</text
			>
			<text x="45" y="80">Seen from</text>
			<text x="45" y="89">Earth</text>
		</g>
	{/if}
</svg>

<!-- Lit on the side of the Sun, whichever way it has gone -->
{#snippet ball(x: number, y: number, r: number)}
	<g transform="translate({x} {y})">
		<circle {r} class="fill-chalk-line" />
		<path d={moonPath(90, r)} class="fill-chalk" />
		<circle {r} class="stroke-chalk" stroke-width="1.2" />
	</g>
{/snippet}
