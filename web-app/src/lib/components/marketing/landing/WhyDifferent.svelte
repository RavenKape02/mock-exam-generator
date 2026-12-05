<script lang="ts">
	import ChalkSketch, {
		type SketchName
	} from '#lib/components/marketing/landing/ChalkSketch.svelte';
	import { WHY_DIFFERENT } from '#lib/components/marketing/landing/content.js';
	import { reveal } from '#lib/components/marketing/landing/reveal.js';
	import { cn } from '#lib/utils.js';

	let { class: className }: { class?: string } = $props();

	const sketches: SketchName[] = ['fresh', 'target', 'tick-box', 'free'];

	// Chalk dust hanging in the room: position (%), size (px), cycle (s), phase (s).
	// Only shown at lg. It sits behind everything, so a mote that drifts behind a card is
	// simply hidden by it; it is placed in the open bands (above the heading, between the
	// heading and the intro, between the rule and the cards, below them). Never over words.
	const dust = [
		{ x: 6, y: 7, s: 3, t: 14, p: -3 },
		{ x: 52, y: 17, s: 3, t: 17, p: -9 },
		{ x: 37, y: 33, s: 4, t: 15, p: -6 },
		{ x: 86, y: 32, s: 3, t: 18, p: -12 },
		{ x: 21, y: 96, s: 4, t: 16, p: -2 },
		{ x: 68, y: 95, s: 3, t: 19, p: -14 }
	];

	let head = $state('');
	let points = $state('');
</script>

<!-- Big heading with the intro on its baseline, a long chalk rule across the board,
     then four short cards in a 2 by 2 grid (one column on phones). Each card is a small
     grid: the chalk motif in a fixed column on the left, the title and words beside it,
     all top aligned so the titles line up across a row. -->
<section
	id="why"
	aria-labelledby="why-title"
	class={cn(
		'why relative isolate mx-auto flex w-full max-w-[1200px] scroll-mt-24 flex-col gap-5 py-10 sm:gap-12 sm:py-20 lg:gap-16 lg:py-24',
		className
	)}
>
	<div
		class={[
			'dust pointer-events-none absolute inset-0 -z-10 hidden overflow-hidden lg:block',
			points
		]}
		aria-hidden="true"
	>
		{#each dust as d (d.x)}
			<span
				class="mote absolute rounded-full bg-foreground/15"
				style:left="{d.x}%"
				style:top="{d.y}%"
				style:width="{d.s}px"
				style:height="{d.s}px"
				style:--t="{d.t}s"
				style:--p="{d.p}s"
			></span>
		{/each}
	</div>

	<div class={['head flex flex-col gap-2 sm:gap-8', head]} {@attach reveal((c) => (head = c))}>
		<div class="flex flex-col gap-3 sm:gap-4 lg:flex-row lg:items-end lg:justify-between lg:gap-14">
			<h2
				id="why-title"
				class="part text-[clamp(2.25rem,6vw,4.5rem)] leading-[0.95] font-semibold tracking-[-0.05em] text-balance"
				style:--i={0}
			>
				{WHY_DIFFERENT.heading}
			</h2>
			<p
				class="part max-w-[38ch] text-[0.9375rem] leading-relaxed text-pretty text-muted-foreground sm:text-lg lg:pb-1.5 lg:text-left"
				style:--i={1}
			>
				{WHY_DIFFERENT.intro}
			</p>
		</div>

		<!-- A long chalk line drawn across the board under the heading. It is a plain box,
		     so it always spans the full width; it draws by scaling from the left. -->
		<div class="flex h-2 items-center" aria-hidden="true">
			<div
				class="rule h-[2px] w-full rounded-full bg-current text-foreground/60 dark:text-foreground/45"
			></div>
		</div>
	</div>

	<ul
		class={['points grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-5 lg:gap-6', points]}
		{@attach reveal((c) => (points = c), 1600)}
	>
		{#each WHY_DIFFERENT.points as point, i (point.title)}
			<!-- Phones (one column): motif on the left, title and words beside it.
			     sm (two narrow columns): motif and title share the first row, words run full
			     width below. md and up: motif column on the left again, larger. The card
			     padding keeps the motif clear of every edge; its viewBox hugs the drawing. -->
			<li
				class="part card grid grid-cols-[3.5rem_minmax(0,1fr)] content-start items-start gap-x-4 rounded-[var(--radius-card)] border border-[var(--rim)] bg-card p-4 [--rim:rgb(24_23_29/0.1)] sm:gap-x-3.5 sm:p-6 md:grid-cols-[4.5rem_minmax(0,1fr)] md:gap-x-5 lg:grid-cols-[6rem_minmax(0,1fr)] lg:gap-x-8 lg:px-9 lg:py-10 dark:[--rim:rgb(237_242_239/0.12)]"
				style:--i={i}
			>
				<ChalkSketch
					name={sketches[i]}
					delay={200 + i * 140}
					class="col-[1/2] row-[1/3] h-auto w-full text-foreground/65 sm:row-[1/2] md:row-[1/3] dark:text-foreground/55"
				/>
				<h3
					class="col-[2/3] row-[1/2] text-base leading-snug font-semibold tracking-[-0.02em] text-balance sm:text-[1.0625rem] lg:text-[1.375rem] lg:leading-tight"
				>
					{point.title}
				</h3>
				<p
					class="col-[2/3] row-[2/3] mt-1 text-sm leading-normal text-pretty text-muted-foreground sm:col-[1/-1] sm:mt-3 sm:text-[0.9375rem] sm:leading-relaxed md:col-[2/3] md:mt-1.5 lg:mt-2.5 lg:max-w-[38ch] lg:text-base"
				>
					{point.text}
				</p>
			</li>
		{/each}
	</ul>
</section>

<style>
	.why {
		--e: cubic-bezier(0.2, 0, 0, 1);
	}

	/* Chalk texture, all static masks multiplied together (only the draw moves):
	   - press: the stick presses harder and lighter along the stroke, trailing off at the end;
	   - skip: places where the chalk half lifted off the board, fixed widths at uneven spots,
	     so the line thins long and short with no dash rhythm; only two true breaks, near the
	     end where the stick trails off;
	   - grain and grain-2: fine thinning with unrelated periods (13px and 17px);
	   - tooth: a slanted speckle across the line's thickness, where the board caught it. */
	.rule {
		transform-origin: left center;
		--press: linear-gradient(
			90deg,
			rgb(0 0 0 / 0.75) 0%,
			#000 3%,
			rgb(0 0 0 / 0.8) 9%,
			#000 14%,
			rgb(0 0 0 / 0.5) 21%,
			rgb(0 0 0 / 0.92) 27%,
			#000 34%,
			rgb(0 0 0 / 0.58) 42%,
			rgb(0 0 0 / 0.88) 47%,
			#000 55%,
			rgb(0 0 0 / 0.52) 63%,
			rgb(0 0 0 / 0.95) 69%,
			rgb(0 0 0 / 0.78) 77%,
			#000 84%,
			rgb(0 0 0 / 0.6) 92%,
			rgb(0 0 0 / 0.3) 100%
		);
		--skip: linear-gradient(
			90deg,
			#000 0 7.3%,
			rgb(0 0 0 / 0.55) 7.3% calc(7.3% + 3px),
			#000 0 18.6%,
			rgb(0 0 0 / 0.55) 18.6% calc(18.6% + 6px),
			#000 0 21.1%,
			rgb(0 0 0 / 0.5) 21.1% calc(21.1% + 2px),
			#000 0 33.8%,
			rgb(0 0 0 / 0.45) 33.8% calc(33.8% + 4px),
			#000 0 44.2%,
			rgb(0 0 0 / 0.5) 44.2% calc(44.2% + 9px),
			#000 0 52.9%,
			rgb(0 0 0 / 0.6) 52.9% calc(52.9% + 2px),
			#000 0 58.4%,
			rgb(0 0 0 / 0.4) 58.4% calc(58.4% + 5px),
			#000 0 71.7%,
			rgb(0 0 0 / 0.45) 71.7% calc(71.7% + 7px),
			#000 0 79.5%,
			rgb(0 0 0 / 0.5) 79.5% calc(79.5% + 3px),
			#000 0 88.1%,
			transparent 88.1% calc(88.1% + 2px),
			#000 0 93.6%,
			transparent 93.6% calc(93.6% + 4px),
			#000 0
		);
		--grain: repeating-linear-gradient(
			90deg,
			#000 0 3px,
			rgb(0 0 0 / 0.72) 3px 4px,
			#000 4px 9px,
			rgb(0 0 0 / 0.84) 9px 10px,
			#000 10px 13px
		);
		--grain-2: repeating-linear-gradient(
			90deg,
			#000 0 7px,
			rgb(0 0 0 / 0.78) 7px 8.5px,
			#000 8.5px 17px
		);
		--tooth: repeating-linear-gradient(
			66deg,
			#000 0 2px,
			rgb(0 0 0 / 0.62) 2px 3px,
			#000 3px 6.5px,
			rgb(0 0 0 / 0.74) 6.5px 7.5px,
			#000 7.5px 9px
		);
		-webkit-mask-image: var(--press), var(--skip), var(--grain), var(--grain-2), var(--tooth);
		-webkit-mask-composite: source-in;
		mask-image: var(--press), var(--skip), var(--grain), var(--grain-2), var(--tooth);
		mask-composite: intersect;
	}

	/* Entrance: prefixed start and end states so they win the cascade. */
	.head.arm .part,
	.points.arm .part {
		opacity: 0;
		transform: translateY(16px);
	}
	.head.arm.in .part,
	.points.arm.in .part {
		opacity: 1;
		transform: none;
		transition:
			opacity 520ms var(--e),
			transform 720ms var(--e);
		transition-delay: calc(var(--i) * 120ms);
	}
	.head.arm.in.done .part,
	.points.arm.in.done .part {
		transition-delay: 0ms;
	}

	/* The rule is drawn left to right, slowly, once the heading has landed.
	   Unarmed (no JS, already in view, reduced motion) it simply sits at full width. */
	.head.arm .rule {
		transform: scaleX(0);
		opacity: 0;
	}
	.head.arm.in .rule {
		transform: none;
		opacity: 1;
		transition:
			transform 1400ms var(--e) 300ms,
			opacity 1ms linear 300ms;
	}

	/* Living element (whisper level): a slow chalk-dust drift, only while on screen. */
	.mote {
		opacity: 0;
	}
	@keyframes drift {
		0% {
			opacity: 0;
			transform: translate(0, 0);
		}
		25% {
			opacity: 0.9;
		}
		75% {
			opacity: 0.6;
		}
		100% {
			opacity: 0;
			transform: translate(12px, -28px);
		}
	}
	@media (prefers-reduced-motion: no-preference) {
		.dust.in .mote {
			animation: drift var(--t) linear infinite;
			animation-delay: var(--p);
			animation-play-state: paused;
		}
		.dust.in.live .mote {
			animation-play-state: running;
		}
	}
</style>
