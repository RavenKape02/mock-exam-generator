<!--
	The public landing page ("Chalk Dust Settles", design/landing/design-package.md).
	The landing colour tokens live on the page root and inherit into every landing component.
	The hero and the closing band are always dark (board world); every section between them uses
	the app's light/dark tokens. Copy comes from lib/components/marketing/landing/content.ts.
	html/body are shared, so the sideways-scroll guard (overflow-x: clip) sits on the page root.
-->
<script lang="ts">
	import { resolve } from '$app/paths';
	import Logo from '#lib/components/brand/Logo.svelte';
	import SocialMeta from '#lib/components/common/SocialMeta.svelte';
	import ClosingCta from '#lib/components/marketing/landing/ClosingCta.svelte';
	import { CTA } from '#lib/components/marketing/landing/content.js';
	import EnvironmentLayer from '#lib/components/marketing/landing/EnvironmentLayer.svelte';
	import Faq from '#lib/components/marketing/landing/Faq.svelte';
	import HowItWorks from '#lib/components/marketing/landing/HowItWorks.svelte';
	import LandingFooter from '#lib/components/marketing/landing/LandingFooter.svelte';
	import OvalStrip from '#lib/components/marketing/landing/OvalStrip.svelte';
	import ScrubHero from '#lib/components/marketing/landing/ScrubHero.svelte';
	import TryQuestionSheet from '#lib/components/marketing/landing/TryQuestionSheet.svelte';
	import WhatsInside from '#lib/components/marketing/landing/WhatsInside.svelte';
	import WhyDifferent from '#lib/components/marketing/landing/WhyDifferent.svelte';
	import { Button } from '#lib/components/ui/button/index.js';

	const DESCRIPTION =
		"Free college and high school entrance mock exams for Filipino students. Each exam starts with questions you haven't seen, and the next one gives you more of your weak topics.";

	const BOARD = '#18382D';

	/**
	 * Dark mode only, scoped to the landing root: the app's near-black ground becomes a deep board
	 * green (between --board-scrim and the app's #101714), and the surfaces sit a visible green
	 * step above it instead of grey. Muted text is chalk-muted: 8.7:1 on the ground and 7.1:1 on
	 * cards (AA). Every section between the hero and the footer, the footer and the header's paper
	 * backdrop read these, so there is one ground from the hero's ledge down. The header's board
	 * remap ([data-board], below) is set on the header itself, so it still wins over the hero.
	 */
	const DARK_GROUND = [
		'dark:[--background:#0f201a]',
		'dark:[--card:#163127]',
		'dark:[--popover:#1a372c]',
		'dark:[--secondary:#1c392e]',
		'dark:[--muted:#1a352b]',
		'dark:[--muted-foreground:#a9bfb4]',
		'dark:[--accent:#1d3d30]',
		'dark:[--brand-soft:#1d3d30]',
		'dark:[--border:#264536]',
		'dark:[--input:#30503f]'
	];

	/**
	 * Header attachment: data-board is set while the header sits over the hero (light-on-board
	 * styling), and the browser chrome colour follows. It flips to paper early once the hero's
	 * copy ([data-hero-copy], whichever layout is showing) slides up under the header, so the
	 * leaving headline never runs into the wordmark. Scroll position is read in a rAF (Lenis
	 * drives native scroll, so plain scroll events still fire); no wheel handlers. Delta-gated:
	 * the DOM is written only when the answer flips.
	 */
	function followBoard(header: HTMLElement) {
		const metas = [...document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')];
		const saved = metas.map((m) => m.content);
		const root = header.parentElement;
		let frame = 0;
		let last: boolean | undefined;

		const measure = () => {
			frame = 0;
			const hero = document.getElementById('top');
			let next = hero ? hero.getBoundingClientRect().bottom > 40 : false;
			if (next && hero) {
				const edge = header.getBoundingClientRect().bottom;
				for (const el of hero.querySelectorAll('[data-hero-copy]')) {
					const r = el.getBoundingClientRect();
					if (r.height > 0 && r.top < edge) next = false;
				}
			}
			if (next === last) return;
			last = next;
			header.toggleAttribute('data-board', next);
			// Off the board, the chrome follows the landing's own ground (green in dark mode).
			const ground = root ? getComputedStyle(root).backgroundColor : '';
			metas.forEach((m, i) => (m.content = next ? BOARD : ground || saved[i]));
		};
		const queue = () => {
			if (!frame) frame = requestAnimationFrame(measure);
		};

		measure();
		window.addEventListener('scroll', queue, { passive: true });
		window.addEventListener('resize', queue, { passive: true });
		return () => {
			cancelAnimationFrame(frame);
			window.removeEventListener('scroll', queue);
			window.removeEventListener('resize', queue);
			metas.forEach((m, i) => (m.content = saved[i]));
		};
	}

	function skipToMain() {
		document.getElementById('main')?.focus({ preventScroll: true });
	}
</script>

<svelte:head>
	<title>Oplan Aral · Free college and high school entrance mock exams</title>
	<meta name="description" content={DESCRIPTION} />
	<meta name="theme-color" content={BOARD} />
</svelte:head>

<SocialMeta title="Oplan Aral: free entrance mock exams" description={DESCRIPTION} path="/" />

<div class={['landing relative isolate min-h-dvh bg-background text-foreground', DARK_GROUND]}>
	<EnvironmentLayer />

	<a
		href="#main"
		onclick={skipToMain}
		class="skip sr-only z-50 rounded-full px-5 focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:inline-flex focus:min-h-11 focus:items-center"
	>
		Skip to content
	</a>

	<header class="site-header fixed inset-x-0 top-0 z-40" data-board {@attach followBoard}>
		<div
			class="layer paper-layer border-b bg-background/85 backdrop-blur-md"
			aria-hidden="true"
		></div>
		<div
			class="relative mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 text-foreground sm:px-6 lg:px-8"
		>
			<a href={resolve('')} class="-m-1 rounded-xl p-1" aria-label="Oplan Aral home">
				<Logo wordmark size={32} />
			</a>
			<nav aria-label="Account" class="flex items-center gap-1.5">
				<Button
					href={resolve('login')}
					variant="ghost"
					class="h-11 rounded-full px-4 text-[0.9375rem]"
				>
					{CTA.logIn}
				</Button>
				<Button
					href={resolve('signup')}
					class="hidden h-11 rounded-full px-5 text-[0.9375rem] min-[360px]:inline-flex"
				>
					{CTA.signUp}
				</Button>
			</nav>
		</div>
	</header>

	<main id="main" tabindex="-1" class="outline-none">
		<ScrubHero />

		<div class="gutter mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
			<TryQuestionSheet class="bg-transparent px-0 sm:px-0" />
			<HowItWorks />
			<WhyDifferent />
			<WhatsInside />
			<Faq />
			<ClosingCta class="mt-8" />
		</div>
	</main>

	<div class="gutter mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
		<LandingFooter class="mt-16" />
	</div>

	<OvalStrip />
</div>

<style>
	.landing {
		--board: #18382d;
		--board-scrim: #0f241d;
		--board-panel: #21473a;
		--chalk: #edf2ef;
		--chalk-muted: #a9bfb4;
		--chalk-yellow: #f2d06b;
		--lit-green: #4cc28a;
		overflow-x: clip;
	}

	.skip:focus {
		background: var(--board, #18382d);
		color: var(--chalk, #edf2ef);
		outline: 2px solid var(--lit-green, #4cc28a);
		outline-offset: 2px;
	}

	/*
	 * Two backdrops cross-fade: a soft scrim over the board, paper everywhere else. The scrim is the
	 * header's own background, so the header text sits on it for contrast checkers too (on a sibling
	 * layer they measured the chalk text against the page's paper behind the header). Its strength
	 * is a registered property, so it fades like the paper layer's opacity does. It is --board-scrim
	 * written out as rgb(), for the reason ScrubHero gives at .still-art.
	 */
	@property --board-scrim-alpha {
		syntax: '<percentage>';
		inherits: false;
		initial-value: 0%;
	}
	.site-header {
		background-image: linear-gradient(
			180deg,
			rgb(15 36 29 / var(--board-scrim-alpha, 0%)),
			transparent
		);
		transition: --board-scrim-alpha 220ms var(--ease-standard, ease);
	}
	.site-header[data-board] {
		--board-scrim-alpha: 62%;
	}
	/* An upright phone has only plain board behind the header, so it takes that colour: the
	   gradient alone held back the first paint by about a tenth of a second. */
	@media (max-width: 720px) and (orientation: portrait) {
		.site-header {
			background-image: none;
			transition: background-color 220ms var(--ease-standard, ease);
		}
		.site-header[data-board] {
			background-color: var(--board, #18382d);
		}
	}
	.layer {
		position: absolute;
		inset: 0;
		pointer-events: none;
		transition:
			opacity 220ms var(--ease-standard, ease),
			visibility 220ms;
	}
	/* Hidden as well as see-through: its blur would still be drawn, before the first paint. */
	.site-header[data-board] .paper-layer {
		visibility: hidden;
		opacity: 0;
	}

	/* Over the board, the shared tokens are remapped so Logo and Button read light-on-board. */
	.site-header[data-board] {
		--foreground: var(--chalk, #edf2ef);
		--muted: var(--board-panel, #21473a);
		--primary: var(--chalk, #edf2ef);
		--primary-foreground: var(--board-scrim, #0f241d);
		--ring: var(--lit-green, #4cc28a);
	}

	/* The oval strip rail (48px at right: 4px) shows from 1280x640; keep content clear of it. */
	@media (min-width: 1280px) and (min-height: 640px) {
		.gutter {
			padding-inline: max(2rem, calc(3.5rem - (100vw - 90rem) / 2));
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.site-header,
		.layer {
			transition: none;
		}
	}
</style>
