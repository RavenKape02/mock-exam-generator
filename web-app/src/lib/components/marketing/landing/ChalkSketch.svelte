<script lang="ts" module>
	export type SketchName =
		'sheet' | 'check' | 'loop' | 'fresh' | 'target' | 'tick-box' | 'free' | 'ovals';

	type Sketch = {
		/** Strokes, drawn in order. */
		s: string[];
		/** Shaded fills, shown after the strokes. */
		f?: string[];
		/** For 'alive' sketches: the one fill left shaded when nothing moves. */
		pick?: number;
		/** A tight viewBox around the drawing (stroke included), for sketches that sit in a
		    fixed cell. Every one is 104 by 92 so the strokes keep the same weight side by side. */
		v?: string;
	};

	const r = (n: number) => Math.round(n * 10) / 10;

	/** A hand-drawn oval: slightly uneven, with the pencil overshooting its start. */
	function ov(x: number, y: number, rx: number, ry: number) {
		const k = 0.56;
		return (
			`M${r(x - rx)} ${r(y + ry * 0.2)}` +
			`C${r(x - rx)} ${r(y - ry * k)} ${r(x - rx * k)} ${r(y - ry)} ${x} ${r(y - ry)}` +
			`C${r(x + rx * k)} ${r(y - ry * 1.03)} ${r(x + rx * 1.03)} ${r(y - ry * k)} ${r(x + rx)} ${r(y + ry * 0.05)}` +
			`C${r(x + rx * 0.98)} ${r(y + ry * k)} ${r(x + rx * k)} ${r(y + ry)} ${x} ${r(y + ry * 0.98)}` +
			`C${r(x - rx * k)} ${r(y + ry)} ${r(x - rx * 1.04)} ${r(y + ry * k)} ${r(x - rx * 0.97)} ${r(y - ry * 0.3)}`
		);
	}

	const row = (y: number) => [42, 56, 70, 84].map((x) => ov(x, y, 5.6, 3.8));

	const SKETCHES: Record<SketchName, Sketch> = {
		sheet: {
			s: [
				'M26 11C47 9.8 71 11.6 94 10.2C95.4 35 93.8 61 95 86.4C72 87.6 47 85.9 25.4 87.4C24 62 26.2 36 26 11',
				'M35 22C47 21 58 22.4 70 21.4',
				...row(40),
				...row(56),
				...row(72)
			],
			f: [ov(56, 40, 4.4, 2.8), ov(84, 56, 4.4, 2.8), ov(42, 72, 4.4, 2.8)]
		},
		check: {
			s: [ov(54, 58, 26, 18), 'M38 55C44 60 49 66 53 72C62 52 76 33 98 14', 'M102 30L108 27.5']
		},
		loop: {
			s: [
				'M86 37C81 25 70 19 58 20C42 21 31 34 32 49C33 64 46 75 60 75C73 75 84 67 87 54',
				'M80 59.5L87.5 52.5L92 61.5'
			]
		},
		fresh: {
			s: [
				'M30 22C42 21.2 54 22 66 21.4C66.6 30 66 38 66.6 46',
				'M18 30C30 29 42 30.4 54 29.4C54.8 47 54 65 54.8 82C42 83 30 81.8 18.6 82.8C18 65 18.8 47 18 30',
				'M60 38C73 36.6 86 36 99 35C100 52 100.4 69 101 86C88 87 75 87.6 62 88.6C61 72 60.4 55 60 38',
				'M68 48C76 47.4 84 47 92 46.4',
				'M68 58C76 57.4 82 57 88 56.6',
				'M107 52L114 51.4',
				'M107 64L112 63.6'
			],
			// Drawing spans x 16.8-115.2, y 20-89.8.
			v: '14 8.9 104 92'
		},
		target: {
			s: [
				ov(50, 56, 32, 26),
				ov(50, 56, 17, 13.5),
				'M104 12C90 24 74 39 54 53',
				'M98 6.5L104 12L112 10.5',
				'M93 11L99 17L107 15.5'
			],
			f: [ov(50, 56, 5.5, 4.2)],
			// Outer ring from x 15.5, fletching to x 113.2 and up to y 5.3; ring bottom y 83.2.
			v: '12.4 -1.8 104 92'
		},
		'tick-box': {
			s: [
				'M22 30C32 29.4 42 30 50 29.6C50.6 40 50 50 50.4 60C41 60.6 31 60 22.4 60.6C22 50 22.6 40 22 30',
				'M28 45C32 48 35 51 37 54C42 44 49 33 58 23',
				'M64 38C76 37.2 87 37.6 99 36.8',
				'M64 50C73 49.4 81 49.6 89 49',
				'M22 76C46 75 70 76.4 99 75.2'
			],
			// Drawing spans x 20.8-100.2, y 21.8-77.6. Its box is 85% of the others' (same
			// shape), so the drawing fills its cell like its neighbours do.
			v: '16.3 10.6 88.4 78.2'
		},
		// An open padlock (the shackle lifted clear of the body, nothing locked) with
		// its key left lying beside it, so it carries the same weight as its neighbours.
		free: {
			s: [
				'M20 46C36 45.2 53 45.8 70 45.2C70.8 59 70.2 72 70.8 85.4C54 86 37 85.4 20.4 86C19.8 72 20.6 59 20 46',
				'M31 45.6C31 38 31.2 31 31.4 25C31.8 14.6 37.4 8 45.4 8C53.4 8 59.2 14.4 59.4 24.6L59.6 31',
				'M45 70.4L45 77.6',
				'M66 28.4L73.6 24',
				'M67 36.4L75.4 35.8',
				ov(96, 54, 7.6, 7.2),
				'M96 61.4C96.4 69 95.8 77 96.2 85.4',
				'M96.2 75.6L102.6 75.2',
				'M96.2 82L101.4 81.8',
				'M14 92C42 91 76 92.4 108 91.2'
			],
			f: [ov(45, 64.6, 3.8, 3.8)],
			// Floor line x 12.8-109.2 (the key's bow reaches 104), shackle top y 6.8, floor y 93.6.
			v: '9 4.2 104 92'
		},
		ovals: {
			s: [...[21, 47, 73, 99].map((x) => ov(x, 46, 10, 7)), 'M8 66C40 64.8 80 66.6 112 65.2'],
			f: [21, 47, 73, 99].map((x) => ov(x, 46, 8, 5.2)),
			pick: 1
		}
	};
</script>

<script lang="ts">
	import { reveal } from '#lib/components/marketing/landing/reveal.js';

	type Props = {
		name: SketchName;
		class?: string;
		/** Extra wait before the first stroke, in ms (for sequencing with siblings). */
		delay?: number;
		/** Turn on the sketch's slow living loop (only 'ovals' has one). */
		alive?: boolean;
	};

	let { name, class: className, delay = 0, alive = false }: Props = $props();

	const uid = $props.id();
	let stage = $state('');

	const sketch = $derived(SKETCHES[name]);
	// Keep the whole draw near one second, however many strokes a sketch has.
	const step = $derived(Math.min(150, 1000 / sketch.s.length));
</script>

<svg
	viewBox={sketch.v ?? '0 0 120 96'}
	class={['sk', stage, alive && sketch.pick !== undefined && 'alive', className]}
	style:--delay="{delay}ms"
	style:--step="{step}ms"
	style:--n={sketch.s.length}
	aria-hidden="true"
	focusable="false"
	{@attach reveal((c) => (stage = c), 2400)}
>
	<defs>
		<!-- Static chalk grain: tiny holes punched through every stroke. On the light ground
		     they only thin the stroke (full holes broke it into stitches there). -->
		<pattern id="g-{uid}" width="7" height="7" patternUnits="userSpaceOnUse">
			<rect width="7" height="7" fill="#fff" />
			<circle cx="1.2" cy="1.6" r="0.55" class="fill-[rgb(0_0_0/0.35)] dark:fill-black" />
			<circle cx="4.7" cy="0.9" r="0.4" class="fill-[rgb(0_0_0/0.35)] dark:fill-black" />
			<circle cx="3.1" cy="4.2" r="0.6" class="fill-[rgb(0_0_0/0.35)] dark:fill-black" />
			<circle cx="6.2" cy="5.3" r="0.45" class="fill-[rgb(0_0_0/0.35)] dark:fill-black" />
			<circle cx="0.6" cy="6.1" r="0.4" class="fill-[rgb(0_0_0/0.35)] dark:fill-black" />
		</pattern>
		<mask id="m-{uid}" maskUnits="userSpaceOnUse" x="-10" y="-10" width="140" height="116">
			<rect x="-10" y="-10" width="140" height="116" fill="url(#g-{uid})" />
		</mask>
	</defs>
	<g mask="url(#m-{uid})">
		{#each sketch.f ?? [] as d, i (d)}
			<path
				class="fill"
				{d}
				style:--d={i}
				style:--on={sketch.pick === undefined || sketch.pick === i ? 1 : 0}
			/>
		{/each}
		{#each sketch.s as d, i (d)}
			<path class="ink" {d} pathLength="1" style:--d={i} />
		{/each}
	</g>
</svg>

<style>
	.sk {
		--e: cubic-bezier(0.2, 0, 0, 1);
		display: block;
		overflow: visible;
		fill: none;
		stroke: currentColor;
		stroke-width: 2.4;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.ink {
		stroke-dasharray: 1 2;
		stroke-dashoffset: 0;
	}

	.fill {
		fill: currentColor;
		stroke: none;
		opacity: calc(0.8 * var(--on, 1));
		transform-box: fill-box;
		transform-origin: center;
	}

	/* Start states only apply once JS has armed an off-screen sketch. */
	.sk.arm .ink {
		stroke-dashoffset: 1.02;
		opacity: 0;
	}
	.sk.arm .fill {
		opacity: 0;
		transform: scale(0.5);
	}

	.sk.arm.in .ink {
		stroke-dashoffset: 0;
		opacity: 1;
		transition:
			stroke-dashoffset 760ms var(--e),
			opacity 1ms linear;
		transition-delay: calc(var(--delay) + var(--d) * var(--step));
	}
	.sk.arm.in .fill {
		opacity: calc(0.8 * var(--on, 1));
		transform: none;
		transition:
			opacity 360ms var(--e),
			transform 520ms cubic-bezier(0.34, 1.45, 0.64, 1);
		transition-delay: calc(var(--delay) + var(--n) * var(--step) + 320ms + var(--d) * 120ms);
	}

	/* Living loop (whisper level): the answer moves along the row, one oval at a time.
	   Runs only while on screen, mid-cycle at first paint. */
	@keyframes pick {
		0%,
		4% {
			opacity: 0;
		}
		9%,
		22% {
			opacity: 0.8;
		}
		27%,
		100% {
			opacity: 0;
		}
	}
	@media (prefers-reduced-motion: no-preference) {
		.sk.alive.in.done .fill {
			animation: pick 10s var(--e) infinite both;
			animation-delay: calc((var(--d) - 1) * 2.5s - 1.5s);
			animation-play-state: paused;
		}
		.sk.alive.in.done.live .fill {
			animation-play-state: running;
		}
	}
</style>
