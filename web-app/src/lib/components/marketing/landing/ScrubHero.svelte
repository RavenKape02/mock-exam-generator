<!--
	The landing hero (section #top). Two layouts share one root:
	- scrub: a 660svh track with a sticky stage (about 90vh of scroll per caption band); scroll drives the hero-v2 footage and the caption bands
	  (drive code in scrub.ts);
	- static: phones, portrait tablets, landscape phones, reduced motion and Save-Data get a composed
	  still of the final frame with the same copy and CTAs, all real HTML at first paint.
	CSS picks the layout at first paint with the five gates; scrub.ts mirrors them live in data-mode.
	Colour tokens (--board, --chalk, ...) come from the page root; every var() carries its fallback.
-->
<script lang="ts">
	import { resolve } from '$app/paths';
	import { Button } from '#lib/components/ui/button/index.js';
	import heroScrub from '#lib/assets/landing/hero-scrub.mp4';
	import heroFirst from '#lib/assets/landing/hero-first.webp';
	import heroEnd from '#lib/assets/landing/hero-end.webp';
	import heroEndPortrait from '#lib/assets/landing/hero-end-portrait.webp';
	import {
		CTA,
		HERO_BANDS,
		HERO_SETTLE,
		STATIC_HERO
	} from '#lib/components/marketing/landing/content.js';
	import { scrubHero } from '#lib/components/marketing/landing/scrub.js';
	import { OVAL_WIPE } from '#lib/components/marketing/landing/oval-plates.js';
	import { splitText, type Piece } from '#lib/components/marketing/landing/split-text.js';

	/** Peak alpha of each band's own scrim, tuned per beat (hook darkest). */
	const SCRIM = ['72%', '66%', '64%', '64%'];
	const VIDEO_BYTES = 2895519;

	const bands = HERO_BANDS.map((band, i) => ({
		title: band.title,
		entrance: band.entrance,
		a: band.range[0],
		b: band.range[1],
		label: 'label' in band ? band.label : undefined,
		sub: 'sub' in band ? band.sub : undefined,
		words: splitText(band.title, 7 + i * 13, band.entrance),
		style: `${i === 0 ? '' : 'opacity:0;'}--k:0;--sa:${SCRIM[i] ?? '64%'}`
	}));
	const settleWords = splitText(HERO_SETTLE.line, 71, 'settle');

	// Written by scrub.ts after hydration; rendered as expressions so the attribute selectors stay live.
	const js: string | undefined = undefined;

	function drive(node: HTMLElement) {
		return scrubHero(node, {
			video: heroScrub,
			poster: heroFirst,
			end: heroEnd,
			bytes: VIDEO_BYTES
		});
	}
</script>

{#snippet visual(words: Piece[])}
	<span aria-hidden="true"
		>{#each words as w (w.key)}<span class="w" style={w.style}
				>{#if w.chars}{#each w.chars as c (c.key)}<span class="c" style={c.style}>{c.text}</span
						>{/each}{:else}{w.text}{/if}</span
			>{w.gap}{/each}</span
	>
{/snippet}

{#snippet ctas()}
	<div class="ctas">
		<div class="cta-row">
			<Button
				href={resolve('signup')}
				class="h-12 rounded-full bg-[var(--chalk,#EDF2EF)] px-6 text-base font-semibold text-[var(--board-scrim,#0F241D)] [text-shadow:none] hover:bg-[color-mix(in_srgb,var(--chalk,#EDF2EF)_84%,var(--lit-green,#4CC28A))] focus-visible:outline-[var(--lit-green,#4CC28A)]"
			>
				{CTA.primary}
			</Button>
			<a class="ghost" href="#try">{CTA.tryFirst}</a>
		</div>
		<p class="micro">{CTA.micro}</p>
	</div>
{/snippet}

<section id="top" class="hero" data-mode={js} {@attach drive}>
	<div class="scrub">
		<div class="stage" data-oval-frame="hero" data-load={js} data-settled={js} data-scrolled={js}>
			<div class="poster" data-poster aria-hidden="true"></div>
			<div class="poster poster-end" data-poster-end aria-hidden="true"></div>
			<video
				muted
				playsinline
				preload="none"
				aria-hidden="true"
				tabindex="-1"
				disablepictureinpicture
			></video>
			<!-- The board with its oval wiped away: OvalStrip places and shows it when the oval
			     lifts off (desktop only), so the board's oval and the flying one never both show. -->
			<img
				class="wipe"
				data-wipe
				src={OVAL_WIPE.src}
				alt=""
				width={OVAL_WIPE.w}
				height={OVAL_WIPE.h}
				loading="lazy"
				decoding="async"
			/>
			<div class="base-scrim" aria-hidden="true"></div>

			{#each bands as band, i (band.title)}
				<div
					class="band"
					data-band
					data-i={i}
					data-entrance={band.entrance}
					data-a={band.a}
					data-b={band.b}
					data-first={i === 0 ? '' : undefined}
					data-ramp={band.entrance === 'blur' ? 0.04 : undefined}
					data-on={js}
					style={band.style}
				>
					<div class="copy">
						{#if band.label}
							<p class="chip">{band.label}</p>
						{/if}
						{#if i === 0}
							<h1 class="display">
								<span class="sr-only">{band.title}</span>{@render visual(band.words)}
							</h1>
						{:else if band.entrance === 'blur'}
							<p class="line stack">
								<span class="sr-only">{band.title}</span>
								<span class="sharp" aria-hidden="true">{band.title}</span>
								<span class="soft" aria-hidden="true">{band.title}</span>
							</p>
						{:else}
							<p class="line">
								<span class="sr-only">{band.title}</span>{@render visual(band.words)}
							</p>
						{/if}
						{#if band.sub}
							<p class="sub">{band.sub}</p>
						{/if}
					</div>
				</div>
			{/each}

			<div
				class="band settle"
				data-band
				data-last
				data-entrance="settle"
				data-a={HERO_SETTLE.range[0]}
				data-b={HERO_SETTLE.range[1]}
				data-ramp="0.05"
				data-on={js}
				style="opacity:0;--k:0;--sa:70%"
			>
				<div class="copy" data-hero-copy>
					<p class="display">
						<span class="sr-only">{HERO_SETTLE.line}</span>{@render visual(settleWords)}
					</p>
					<p class="sub">{HERO_SETTLE.sub}</p>
					{@render ctas()}
				</div>
			</div>

			<svg class="loader" data-loader viewBox="0 0 48 48" aria-hidden="true">
				<circle class="loader-track" cx="24" cy="24" r="20" />
				<circle class="loader-fill" cx="24" cy="24" r="20" />
			</svg>
			<svg class="cue" viewBox="0 0 24 24" aria-hidden="true">
				<path d="M6 9.5l6 6 6-6" />
			</svg>
		</div>
	</div>

	<div class="still">
		<div class="still-frame">
			<picture class="still-art">
				<source
					media="(orientation: landscape) and (min-width: 640px)"
					srcset={heroEnd}
					width="1920"
					height="1072"
				/>
				<img
					src={heroEndPortrait}
					alt=""
					width="603"
					height="1072"
					loading="lazy"
					decoding="async"
				/>
			</picture>
			<div class="still-copy" data-hero-copy>
				<p class="chip">{STATIC_HERO.label}</p>
				<h1 class="display">{STATIC_HERO.title}</h1>
				<p class="sub">{STATIC_HERO.sub}</p>
				{@render ctas()}
			</div>
		</div>
	</div>
</section>

<style>
	.hero {
		--scrim: var(--board-scrim, #0f241d);
		--tshadow:
			0 1px 2px color-mix(in srgb, var(--scrim) 95%, transparent),
			0 3px 12px color-mix(in srgb, var(--scrim) 78%, transparent),
			0 10px 44px color-mix(in srgb, var(--scrim) 80%, transparent);
		position: relative;
		background: var(--board, #18382d);
		color: var(--chalk, #edf2ef);
	}

	/* ---------- Layout switch: the five gates, character-identical to GATES in scrub.ts ---------- */
	.still {
		display: none;
	}
	@media (max-width: 720px),
		(orientation: portrait) and (max-width: 1024px),
		(orientation: portrait) and (pointer: coarse),
		(orientation: landscape) and (pointer: coarse) and (max-height: 560px),
		(prefers-reduced-motion: reduce) {
		.scrub {
			display: none;
		}
		.still {
			display: block;
		}
	}
	/* The sixth gate (Save-Data) is only visible to JS. */
	.hero[data-mode='static'] .scrub {
		display: none;
	}
	.hero[data-mode='static'] .still {
		display: block;
	}

	/* ---------- Shared type ---------- */
	.display {
		font-size: clamp(2.4rem, 5.6vw, 4.25rem);
		font-weight: 600;
		letter-spacing: -0.045em;
		line-height: 1.02;
		max-inline-size: 12ch;
		text-wrap: balance;
	}
	.settle .display {
		max-inline-size: 15ch;
	}
	.line {
		font-size: clamp(1.85rem, 3.5vw, 3rem);
		font-weight: 600;
		letter-spacing: -0.04em;
		line-height: 1.08;
		max-inline-size: 17ch;
		text-wrap: balance;
	}
	.sub {
		font-size: clamp(1.0625rem, 1.3vw, 1.25rem);
		line-height: 1.5;
		max-inline-size: 34ch;
		text-wrap: pretty;
	}
	.chip {
		display: inline-flex;
		align-items: center;
		min-height: 2rem;
		padding: 0.3rem 0.85rem;
		border: 1px solid color-mix(in srgb, var(--chalk-muted, #a9bfb4) 30%, transparent);
		border-radius: 999px;
		background: color-mix(in srgb, var(--scrim) 58%, transparent);
		backdrop-filter: blur(10px);
		font-size: 0.8125rem;
		font-weight: 500;
		font-variant-numeric: tabular-nums;
		line-height: 1.3;
		text-shadow: 0 1px 3px color-mix(in srgb, var(--scrim) 85%, transparent);
	}
	/* The still art is plain behind the chip, so a blur would only slow a phone's first paint. */
	.still .chip {
		backdrop-filter: none;
	}
	.ctas {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 0.6rem;
		margin-top: 0.35rem;
	}
	.cta-row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem 0.75rem;
	}
	.micro {
		max-inline-size: 40ch;
		font-size: 0.875rem;
		line-height: 1.4;
		color: var(--chalk-muted, #a9bfb4);
	}
	.ghost {
		position: relative;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-height: 3rem;
		padding: 0 1.25rem;
		border-radius: 999px;
		font-weight: 500;
		color: var(--chalk, #edf2ef);
		text-decoration: underline;
		text-decoration-color: color-mix(in srgb, var(--chalk, #edf2ef) 45%, transparent);
		text-shadow: none;
	}
	.ghost::before {
		content: '';
		position: absolute;
		inset: 0;
		border-radius: inherit;
		background: color-mix(in srgb, var(--chalk, #edf2ef) 12%, transparent);
		opacity: 0;
		transition: opacity 160ms var(--ease-standard, ease);
	}
	.ghost:hover::before {
		opacity: 1;
	}
	.ghost:focus-visible {
		outline: 2px solid var(--lit-green, #4cc28a);
		outline-offset: 2px;
	}

	/* ---------- Scrub stage ---------- */
	/* Flick test: each band is about 0.16 of progress, so 5.6 screens of range gives each about
	   90vh, a full-opacity plateau of about 68vh (five or more 120px flicks at 900px tall). */
	.scrub {
		height: 660svh;
	}
	.stage {
		position: sticky;
		top: 0;
		height: 100svh;
		overflow: hidden;
		isolation: isolate;
		background: var(--board, #18382d);
	}
	.poster,
	video,
	.base-scrim {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		pointer-events: none;
	}
	.poster {
		background: center / cover no-repeat;
	}
	.poster-end {
		opacity: 0;
	}
	video {
		object-fit: cover;
		object-position: 50% 50%;
		opacity: 0;
		transform: translateZ(0);
		transition: opacity 500ms var(--ease-standard, ease);
	}
	.stage[data-load='ready'] video {
		opacity: 1;
	}
	.stage[data-load='failed'] video {
		display: none;
	}
	.wipe {
		position: absolute;
		top: 0;
		left: 0;
		width: 551px;
		max-width: none;
		height: 344px;
		opacity: 0;
		pointer-events: none;
		transform-origin: 0 0;
	}
	/* Global base scrim: header band, the caption lane (left), and a soft radial vignette.
	   The right-hand action lane (shaft, oval) is left bright. */
	.base-scrim {
		background:
			linear-gradient(
				to bottom,
				color-mix(in srgb, var(--scrim) 55%, transparent),
				transparent 24%
			),
			linear-gradient(
				to right,
				color-mix(in srgb, var(--scrim) 36%, transparent) 30%,
				transparent 55%
			),
			radial-gradient(
				ellipse 120% 90% at 50% 45%,
				transparent 35%,
				color-mix(in srgb, var(--scrim) 62%, transparent) 100%
			);
	}

	/* Caption lane: left 6vw to at most 42vw; the top 16% stays clear for the header. */
	.band {
		position: absolute;
		top: 16%;
		bottom: 7%;
		left: 6vw;
		width: min(36vw, 38rem);
		display: flex;
		flex-direction: column;
		justify-content: center;
		pointer-events: none;
		text-shadow: var(--tshadow);
	}
	.band[data-i='1'] {
		justify-content: flex-start;
		padding-top: 8vh;
	}
	.band[data-i='3'] {
		justify-content: flex-end;
		padding-bottom: 9vh;
	}
	.settle {
		width: min(38vw, 38rem);
	}
	.settle[data-on] {
		pointer-events: auto;
	}
	.copy {
		position: relative;
		isolation: isolate;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 1.1rem;
	}
	/* Per-band scrim: rides the band's opacity and deepens with --k. The ellipse's last stop
	   (76% of 64% = 48.6% of the box) lands inside the box on both axes, so it reaches zero
	   alpha before the pseudo-element's edge: no straight seam. Same centre and reach as before.
	   Worst-pixel audit (hero-v2 frames, text-shadow not counted): 5.1:1 or better for every band. */
	.copy::before {
		content: '';
		position: absolute;
		inset: -45% -48% -45% -63%;
		z-index: -1;
		pointer-events: none;
		opacity: calc(0.25 + 0.75 * var(--k, 1));
		background: radial-gradient(
			ellipse 64% 62% at 50% 50%,
			color-mix(in srgb, var(--scrim) var(--sa, 66%), transparent) 0%,
			color-mix(in srgb, var(--scrim) calc(var(--sa, 66%) * 0.66), transparent) 46%,
			transparent 76%
		);
	}

	/* Entrances: transform and opacity only, scrubbed off --k, fully reversible. */
	.w,
	.c {
		display: inline-block;
	}
	.w {
		white-space: nowrap;
	}
	[data-entrance='drift'] .w {
		--kc: clamp(0, (var(--k, 1) - var(--th, 0)) * 2.8, 1);
		opacity: var(--kc);
		transform: translateY(calc((1 - var(--kc)) * -0.45em));
	}
	[data-entrance='drift'] .chip {
		opacity: clamp(0, var(--k, 1) * 3, 1);
	}
	[data-entrance='drift'] .sub {
		--ks: clamp(0, (var(--k, 1) - 0.45) * 2.4, 1);
		opacity: var(--ks);
		transform: translateY(calc((1 - var(--ks)) * -0.6em));
	}
	.stack {
		display: grid;
	}
	.sharp,
	.soft {
		grid-area: 1 / 1;
	}
	.sharp {
		opacity: var(--k, 1);
	}
	.soft {
		opacity: calc(1 - var(--k, 1));
		filter: blur(10px);
		text-shadow: none;
	}
	[data-entrance='scatter'] .c {
		--kc: clamp(0, (var(--k, 1) - var(--th, 0)) * 2.6, 1);
		opacity: var(--kc);
		transform: translate(
				calc((1 - var(--kc)) * var(--jx, 0em)),
				calc((1 - var(--kc)) * var(--jy, 0em))
			)
			rotate(calc((1 - var(--kc)) * var(--jr, 0deg)));
	}
	[data-entrance='rise'] .w,
	[data-entrance='settle'] .w {
		--kc: clamp(0, (var(--k, 1) - var(--th, 0)) * 3, 1);
		opacity: var(--kc);
		transform: translateY(calc((1 - var(--kc)) * 0.55em));
	}
	.settle .sub {
		--ks: clamp(0, (var(--k, 1) - 0.66) * 4, 1);
		opacity: var(--ks);
		transform: translateY(calc((1 - var(--ks)) * 0.6em));
	}
	.settle .ctas {
		--kb: clamp(0, (var(--k, 1) - 0.78) * 5, 1);
		opacity: var(--kb);
		transform: translateY(calc((1 - var(--kb)) * 0.75rem));
	}

	/* Loader ring while the Blob streams; a scroll cue once it is in (or failed). */
	.loader,
	.cue {
		position: absolute;
		left: 50%;
		bottom: 5vh;
		width: 2.25rem;
		height: 2.25rem;
		margin-left: -1.125rem;
		opacity: 0;
		pointer-events: none;
		transition: opacity 400ms var(--ease-standard, ease);
	}
	.loader {
		transform: rotate(-90deg);
	}
	.loader circle {
		fill: none;
		stroke: var(--chalk, #edf2ef);
		stroke-width: 3;
	}
	.loader-track {
		opacity: 0.2;
	}
	.loader-fill {
		stroke-dasharray: 126;
		stroke-dashoffset: var(--ld, 126);
		stroke-linecap: round;
	}
	.stage[data-load='loading'] .loader {
		opacity: 0.85;
	}
	.cue path {
		fill: none;
		stroke: var(--chalk, #edf2ef);
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.stage[data-load='ready']:not([data-scrolled]) .cue,
	.stage[data-load='failed']:not([data-scrolled]) .cue {
		opacity: 0.8;
		animation: bob 2.4s var(--ease-standard, ease) -0.6s infinite;
	}
	@keyframes bob {
		50% {
			transform: translateY(6px);
		}
	}
	@media (max-height: 560px) {
		.loader,
		.cue {
			display: none;
		}
	}

	/* ---------- Static hero: a designed still of the final frame ---------- */
	.still-frame {
		--iw: min(100vw, 34rem);
		position: relative;
		isolation: isolate;
		overflow: clip;
		padding: max(5.75rem, 16svh) 1.25rem calc(var(--iw) * 0.94);
		text-shadow: var(--tshadow);
	}
	/* Portrait crop anchored to the bottom; the oval sits below the copy, the top melts into the board.
	   The fades over the art write --board and --scrim out as rgb(): a color-mix() in a gradient is
	   blended in another colour space, and that made the graphics chip prepare a costly program for
	   it before a phone's first paint. */
	.still-art {
		position: absolute;
		z-index: -1;
		left: 50%;
		bottom: 0;
		display: block;
		width: var(--iw);
		aspect-ratio: 603 / 1072;
		translate: -50% 0;
	}
	.still-art img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: 50% 50%;
	}
	.still-art::after {
		content: '';
		position: absolute;
		inset: -1px;
		background: linear-gradient(
			to bottom,
			var(--board, #18382d) 0%,
			rgb(24 56 45 / 0.72) 22%,
			rgb(24 56 45 / 0.5) 40%,
			rgb(24 56 45 / 0.42) 47%,
			transparent 51%,
			transparent 90%,
			var(--board, #18382d) 100%
		);
	}
	.still-copy {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 1.1rem;
		max-width: 36rem;
		margin-inline: auto;
	}
	/* The micro line sits where the portrait still turns warm (its copy ends at 47% of the art):
	   full chalk over the deeper board band above keeps it at 4.5:1 or better. */
	.still-copy .micro {
		color: var(--chalk, #edf2ef);
	}
	/* Phones: the ghost wraps under the button, so its text lines up with the copy's left edge;
	   the hover wash and 48px height keep the tap target. */
	@media (max-width: 34rem) {
		.still-copy .ghost {
			padding-inline: 0;
		}
		.still-copy .ghost::before {
			inset: 0 -0.75rem;
		}
	}
	@media (min-width: 34rem) {
		.still-frame {
			padding-inline: 2rem;
		}
		.still-art::after {
			background:
				linear-gradient(
					to bottom,
					var(--board, #18382d) 0%,
					rgb(24 56 45 / 0.72) 22%,
					rgb(24 56 45 / 0.5) 40%,
					rgb(24 56 45 / 0.42) 47%,
					transparent 51%,
					transparent 90%,
					var(--board, #18382d) 100%
				),
				linear-gradient(
					to right,
					var(--board, #18382d),
					transparent 20%,
					transparent 80%,
					var(--board, #18382d)
				);
		}
	}
	/* Landscape (wide reduced-motion desktops, phones held sideways): the full frame, copy in the left lane. */
	@media (orientation: landscape) and (min-width: 640px) {
		.still-frame {
			display: flex;
			align-items: center;
			min-height: max(100svh, 34rem);
			padding: max(5.5rem, 16svh) 6vw 12svh;
		}
		.still-art {
			inset: 0;
			width: auto;
			aspect-ratio: auto;
			translate: none;
		}
		.still-art::after {
			background:
				radial-gradient(
					ellipse 62% 90% at 16% 52%,
					rgb(15 36 29 / 0.72) 0%,
					rgb(15 36 29 / 0.46) 46%,
					transparent 76%
				),
				linear-gradient(
					to bottom,
					rgb(15 36 29 / 0.55) 0%,
					transparent 22%,
					transparent 78%,
					var(--board, #18382d) 100%
				);
		}
		.still-copy {
			width: min(36vw, 36rem);
			max-width: none;
			margin: 0;
		}
	}
</style>
