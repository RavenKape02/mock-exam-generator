<!--
	One fixed decorative layer behind the whole landing page: a static chalk grain (an SVG noise
	tile decoded once as an image, never a live filter) plus a very soft light.
	- Light theme: one barely-there warm-white glow drifting on a 90 s cycle (hidden on phones and
	  under reduced motion).
	- Dark theme: a wide board wash, three large low-contrast green ellipses spread across the
	  viewport so the ground reads as a deep green chalkboard with no single spotlight. It drifts
	  on the same 90 s cycle (transform only); on phones and under reduced motion it stays still
	  but is still shown, so the ground never goes flat charcoal.
	The drift pauses on hidden tabs.
	On phones it lies on the page and scrolls with it: fixed behind the page, it made the browser
	draw the page as extra full-size layers before the first paint.
	Place it as the first child of an `isolate relative` page root so its z-index: -1 sits above the
	root's own background and below every section.
-->
<script lang="ts">
	let hidden = $state(false);
</script>

<svelte:document onvisibilitychange={() => (hidden = document.hidden)} />

<div class={['env', hidden && 'paused']} aria-hidden="true">
	<div class="wash hidden dark:block"></div>
	<div class="glow opacity-70 dark:hidden"></div>
	<div class="grain grain-dark opacity-[0.07] dark:hidden"></div>
	<div class="grain grain-light hidden opacity-[0.05] dark:block"></div>
</div>

<style>
	.env {
		position: fixed;
		inset: 0;
		z-index: -1;
		overflow: hidden;
		pointer-events: none;
		contain: strict;
	}

	.grain {
		position: absolute;
		inset: 0;
		background-size: 160px 160px;
	}

	/* Black specks for the light theme, chalk-white specks for the dark one. */
	.grain-dark {
		background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 2.2 0 0 0 -.75'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
	}

	.grain-light {
		background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .93 0 0 0 0 .95 0 0 0 0 .94 2.2 0 0 0 -.75'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
	}

	/* Light theme: barely-there warm white, no peach. */
	.glow {
		position: absolute;
		left: 50%;
		top: 40%;
		width: 90vmax;
		height: 90vmax;
		margin: -45vmax 0 0 -45vmax;
		border-radius: 50%;
		background: radial-gradient(
			closest-side,
			rgb(255 251 242 / 0.55),
			rgb(255 251 242 / 0.2) 45%,
			transparent 72%
		);
		will-change: transform;
		animation: drift 90s ease-in-out -37s infinite;
	}

	/*
	 * Dark theme: chalk-dust light across the whole board. Lit-green and Pisara green at very low
	 * alpha, each ellipse wider than the viewport's half so they overlap into one even tint.
	 * Oversized (inset -20%) so the drift never shows an edge.
	 */
	.wash {
		position: absolute;
		inset: -20%;
		background:
			radial-gradient(
				ellipse 46% 38% at 24% 26%,
				rgb(76 194 138 / 0.085),
				rgb(76 194 138 / 0.035) 55%,
				transparent 100%
			),
			radial-gradient(
				ellipse 44% 46% at 78% 52%,
				rgb(31 138 91 / 0.13),
				rgb(31 138 91 / 0.05) 55%,
				transparent 100%
			),
			radial-gradient(
				ellipse 52% 34% at 38% 82%,
				rgb(76 194 138 / 0.07),
				rgb(76 194 138 / 0.025) 55%,
				transparent 100%
			);
		will-change: transform;
		animation: sway 90s ease-in-out -23s infinite;
	}

	.paused .glow,
	.paused .wash {
		animation-play-state: paused;
	}

	@keyframes drift {
		0%,
		100% {
			transform: translate3d(-18vw, -12vh, 0) scale(1);
		}
		25% {
			transform: translate3d(14vw, -4vh, 0) scale(1.08);
		}
		50% {
			transform: translate3d(20vw, 14vh, 0) scale(0.95);
		}
		75% {
			transform: translate3d(-10vw, 16vh, 0) scale(1.05);
		}
	}

	/* Small moves only: the wash breathes across the board, it never sweeps like a spotlight. */
	@keyframes sway {
		0%,
		100% {
			transform: translate3d(-4vw, -3vh, 0) scale(1);
		}
		33% {
			transform: translate3d(5vw, 2vh, 0) scale(1.04);
		}
		66% {
			transform: translate3d(-2vw, 4vh, 0) scale(0.98);
		}
	}

	@media (max-width: 720px), (prefers-reduced-motion: reduce) {
		.glow {
			display: none;
		}
		.wash {
			animation: none;
			will-change: auto;
		}
	}

	@media (max-width: 720px) {
		.env {
			position: absolute;
		}
		.wash {
			inset: 0;
		}
	}
</style>
