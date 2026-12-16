<!--
	The signature: a slim answer-sheet strip on the right edge, one empty lit-green ring per section,
	and the one chalk-yellow oval. The oval is a single fixed element showing a raster plate cut from
	the footage itself, so it is the same chalk as the board's. While the footage oval is at rest the
	overlay rides it unseen; before that oval reaches the header it lifts off: the overlay appears on
	it and the board under it is wiped (the hero's wipe plate fades in), then it flies to the strip.
	So the board's oval and the flying one are never both on screen. It slides between rings and
	flies back onto the board when the hero's oval comes back (then hands over to it).
	The closing picture's oval is covered by the same wipe plate (placed inside the closing section,
	under its glow and scrim) while the docked oval is yellow, so it scrolls in as a bare board. Once
	it is well on screen and the band sits under the flight path, the docked oval flies onto it,
	lands, and the plate and the overlay cross-fade so the pictured oval is the one that stays.
	Desktop only: 1280px wide and 640px tall or more (CSS and JS).
-->
<script lang="ts">
	import { OVAL_IN_FRAME as O, SECTIONS } from '#lib/components/marketing/landing/content.js';
	import { OVAL_PLATE, OVAL_WIPE as WP } from '#lib/components/marketing/landing/oval-plates.js';

	let active = $state(0);
	/** The ring the oval is sitting on (its own stroke hides under it), or -1. */
	let dockedAt = $state(-1);

	const FW = 1920;
	const FH = 1072;
	// The oval element's base size; every pose is a scale of this. The plate inside covers 1.2
	// times it, so the box maps onto the drawn oval.
	const BW = 480;
	const BH = 300;
	/** The docked oval's size: big enough to read as chalk, inside the 48px pill with margin. */
	const DW = 28;
	const DH = 18;

	type Box = { x: number; y: number; w: number; h: number; r: number; o: number };
	type Kind = 'none' | 'hero' | 'ring' | 'closing';

	/** Hero progress from which the footage oval has stopped moving (it is still drifting at 0.9). */
	const AT_REST = 0.97;
	const SLIDE = 380;
	const FLIGHT = 600;
	const FADE = 220;
	/** After landing on a pictured oval, how long the overlay takes to hand over to it. */
	const LAND = 250;
	/** Share of a flight off a pictured oval over which the overlay fades in. */
	const SHOW = 0.2;
	/** Lifting off the board: how long the overlay and the wiped board take to swap in. */
	const WIPE = 140;
	/** The footage oval's chalk halo past its drawn box. */
	const HALO = 1.1;
	/** The oval lifts off while its top is still this far below the header. */
	const CLEAR = 40;
	/** Header bottom to use if the header cannot be measured. */
	const HEADER = 72;
	/** Hysteresis on the hand-off thresholds, so scroll jitter does not yank the oval back and forth. */
	const GAP = 12;
	/** The closing flight starts once the pictured oval's centre is above this share of the screen. */
	const LANDS_AT = 0.72;
	/** ...and once the closing band's top is this far above the docked ring, so it flies over the band only. */
	const ROUTE = 24;
	/** Margin kept between a sliding oval and the pill's edge. */
	const EDGE = 3;

	const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
	const springy = (t: number) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;
	const inOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);
	const out = (t: number) => 1 - (1 - t) ** 2;

	/** Scale and offset of a 1920x1072 frame drawn with object-fit: cover, 50% 50%, in a box. */
	function fit(b: DOMRect) {
		const s = Math.max(b.width / FW, b.height / FH);
		return { s, x: (b.width - FW * s) / 2, y: (b.height - FH * s) / 2 };
	}

	/**
	 * Where the oval rests in the frame, on screen. Opacity 0: on a pictured oval the picture's own
	 * chalk is what shows.
	 */
	function cover(el: Element): Box {
		const b = el.getBoundingClientRect();
		const f = fit(b);
		return {
			x: b.left + f.x + O.cx * FW * f.s,
			y: b.top + f.y + O.cy * FH * f.s,
			w: O.w * FW * f.s,
			h: O.h * FH * f.s,
			r: O.rotateDeg,
			o: 0
		};
	}

	/** Half the height of the upright box around an ellipse of half-axes a, b turned by r degrees. */
	function halfY(a: number, b: number, r: number) {
		const t = (r * Math.PI) / 180;
		return Math.hypot(a * Math.sin(t), b * Math.cos(t));
	}

	/** Highest on-screen point of a pictured oval, chalk halo included. */
	const highest = (b: Box) => b.y - halfY(b.w / 2, b.h / 2, b.r) * HALO;

	/** 0..1 through the pinned hero, measured the same way as scrub.ts. */
	function heroProgress(top: Element, vh: number) {
		const r = top.getBoundingClientRect();
		const range = r.height - vh;
		return range > 0 ? Math.min(1, Math.max(0, -r.top / range)) : 0;
	}

	/** Stage-local transform that lays the wipe plate on its spot in a cover-fitted frame. */
	function plateAt(frame: Element) {
		const f = fit(frame.getBoundingClientRect());
		return `translate3d(${(f.x + WP.x * f.s).toFixed(2)}px,${(f.y + WP.y * f.s).toFixed(2)}px,0) scale(${f.s.toFixed(5)})`;
	}

	function run(root: HTMLElement) {
		const gate = matchMedia('(min-width: 1280px) and (min-height: 640px)');
		const still = matchMedia('(prefers-reduced-motion: reduce)');
		const fly = root.querySelector<HTMLElement>('[data-fly]')!;
		const plate = fly.querySelector('img')!;
		const rail = root.querySelector<HTMLElement>('[data-rail]')!;
		const rings = [...root.querySelectorAll<HTMLElement>('[data-ring]')];
		const q = (s: string) => document.querySelector<HTMLElement>(s);

		let armed = false;
		let raf = 0;
		let kind: Kind = 'none';
		let idx = -1;
		let cur: Box = { x: 0, y: 0, w: BW, h: BH, r: 0, o: 0 };
		let from = cur;
		let t0 = 0;
		let dur = 0;
		let ease = out;
		let lifts = false;
		let lands = false;
		let fresh = false;
		// A springy ring-to-ring move from rest: its overshoot is kept inside the pill. (A move cut
		// short eases in and out, so it never passes its ring.)
		let sliding = false;
		// The last frame's progress and lift, so a move cut short hands its pose on without a jump.
		let lastP = 1;
		let lastLift = 1;
		// The overlay is sitting on a pictured oval (riding it, or landed on it).
		let onPic = false;
		// Lifting off a pictured oval: when it began, which picture, and where the overlay and the
		// wipe started from.
		let leaving = false;
		let riding = false;
		let leftEl: HTMLElement | null = null;
		let liftAt = -Infinity;
		let liftO = 0;
		let wipeFrom = 0;
		let wipe = 0;
		let lastT = '';
		let lastO = '';
		let lastW = '';
		let lastWT = '';
		let lastPT = '';
		let lastPO = '';
		// The wipe plate laid on the closing picture's oval, inside the closing section.
		let patch: HTMLImageElement | undefined;
		let io: IntersectionObserver | undefined;
		let mo: MutationObserver | undefined;

		const loaded = (img: HTMLImageElement) => img.complete && img.naturalWidth > 0;

		const kick = () => {
			if (armed && !raf) raf = requestAnimationFrame(frame);
		};

		function frame(now: number) {
			raf = 0;
			const vh = innerHeight;
			const top = q('#top');
			const hero = q('[data-oval-frame="hero"]');
			const closing = q('[data-oval-frame="closing"]');
			const wipeEl = document.querySelector<HTMLImageElement>('[data-wipe]');
			// Only wipe the board once both plates can show, or the oval would vanish.
			const ready = loaded(plate) && !!wipeEl && loaded(wipeEl);
			// The closing oval can only be covered once its picture and its plate have loaded.
			const covers =
				!!patch && loaded(patch) && closing instanceof HTMLImageElement && loaded(closing);
			const scrub = top?.dataset.mode === 'scrub' && !still.matches;
			const header = q('.site-header');
			const hb = header ? Math.max(0, header.getBoundingClientRect().bottom) : HEADER;

			// Hand-offs follow the pictured ovals themselves, not the section boxes (box heights are
			// padded by 0.6 for the tilt and the chalk halo).
			const heroBox =
				scrub && top && hero?.dataset.settled === 'true' && heroProgress(top, vh) >= AT_REST
					? cover(hero)
					: undefined;
			let closeBox: Box | undefined;
			let k: Kind = 'ring';
			// Ride the footage oval while it is well clear of the header; lift off before it gets
			// there, and only come back once it is clear by a margin more.
			const liftLine = hb + CLEAR + (kind === 'hero' ? 0 : GAP);
			if (heroBox && highest(heroBox) > liftLine) k = 'hero';
			else if (!heroBox && top && top.getBoundingClientRect().bottom > 0) k = 'none';
			else if (closing) {
				const b = cover(closing);
				if (scrub && covers) {
					// Stay docked (the plate hides the pictured oval) until the oval is well on screen
					// and the band reaches above the docked ring, so the whole flight is over the band
					// and in view.
					const slack = kind === 'closing' ? GAP : 0;
					const band = (closing.closest('section') ?? closing).getBoundingClientRect();
					const ring = rings[active]?.getBoundingClientRect();
					const startY = ring ? ring.top + ring.height / 2 : vh / 2;
					if (
						b.y + b.h * 0.6 > 0 &&
						b.y < vh * LANDS_AT + slack &&
						band.top < startY - ROUTE + slack
					) {
						closeBox = b;
						k = 'closing';
					}
				} else if (b.y - b.h * 0.6 < vh * 1.4 && b.y + b.h * 0.6 > 0) {
					// No flight and no cover (reduced motion, no footage, plates not loaded): leave the
					// strip before the pictured oval shows.
					k = 'none';
				}
			}
			const i = active;

			if (k !== kind || (k === 'ring' && i !== idx)) {
				const slide = k === 'ring' && kind === 'ring';
				const fade = k === 'none' || kind === 'none';
				// Springy only from rest on a ring; a move cut short mid-flight eases in and out
				// from where it is, so it never overshoots.
				const spring = slide && lastP >= 1 && Math.abs(cur.w - DW) < 2 && Math.abs(cur.h - DH) < 2;
				const rest = (1 - lastP) * dur;
				dur = still.matches
					? 0
					: spring
						? SLIDE
						: slide
							? Math.max(SLIDE, rest)
							: !scrub
								? 0
								: fade
									? FADE
									: FLIGHT;
				ease = spring ? springy : fade ? out : inOut;
				sliding = spring;
				lifts = !slide && !fade;
				// Flying onto a pictured oval (the closing picture's, or the board's when scrolling
				// back up): arrive in full, then hand over to the picture.
				lands = lifts && (k === 'closing' || k === 'hero');
				// Off a pictured oval: swap the overlay in and wipe the picture, each from where it is
				// now. If the overlay was sitting on that oval, the flight starts on it.
				leaving = lifts && (kind === 'hero' || kind === 'closing');
				if (leaving) {
					liftAt = now;
					liftO = cur.o;
					wipeFrom = wipe;
					riding = onPic;
					leftEl = kind === 'hero' ? hero : closing;
				}
				// From hidden-and-parked the last spot is stale, so appear in place. Off a pictured
				// oval the spot is real (it was riding it unseen), so fly from there. A move cut short
				// keeps its lift baked into its size.
				fresh = kind === 'none';
				from = fresh ? { ...cur, o: 0 } : { ...cur, w: cur.w * lastLift, h: cur.h * lastLift };
				// A landing arrives in full, even if it was cut short while still fading in.
				if (lands) from = { ...from, o: 1 };
				t0 = now;
				kind = k;
				idx = i;
			}

			let tg: Box;
			if (k === 'hero' && heroBox) tg = heroBox;
			else if (k === 'closing' && closeBox) tg = closeBox;
			else if (k === 'ring' && rings[i]) {
				const b = rings[i].getBoundingClientRect();
				tg = { x: b.left + b.width / 2, y: b.top + b.height / 2, w: DW, h: DH, r: 0, o: 1 };
			} else tg = { ...cur, o: 0 };
			if (fresh) from = { ...tg, o: 0 };
			// The pictured oval keeps scrolling during the lift-off, so start from where it is now:
			// the flight begins exactly on it with no jump.
			if (leaving && riding && leftEl) from = { ...cover(leftEl), o: liftO };

			const moving = dur > 0 && !still.matches;
			const p = moving ? Math.min(1, (now - t0) / dur) : 1;
			const settle = lands && moving ? Math.min(1, Math.max(0, (now - t0 - dur) / LAND)) : 1;
			const e = ease(p);
			// Landing: hold, then hand over. Off a pictured oval: fade in as it starts to move.
			const oe = lands ? settle : lifts ? Math.min(1, p / SHOW) : e;
			const lift = lifts ? 1 + 0.18 * Math.sin(Math.PI * p) : 1;
			const swap = Math.min(1, (now - liftAt) / WIPE);
			let o = lerp(from.o, tg.o, Math.min(1, oe));
			if (leaving) o = lerp(liftO, 1, swap) * (lands ? 1 - settle : 1);
			let x = lerp(from.x, tg.x, e);
			let y = lerp(from.y, tg.y, e);
			let w = lerp(from.w, tg.w, e);
			let h = lerp(from.h, tg.h, e);
			if (k === 'ring') {
				// Never smaller than docked; a springy slide's overshoot stays inside the pill.
				w = Math.max(w, DW);
				h = Math.max(h, DH);
				if (sliding) {
					const pill = rail.getBoundingClientRect();
					x = Math.min(Math.max(x, pill.left + w / 2 + EDGE), pill.right - w / 2 - EDGE);
					y = Math.min(Math.max(y, pill.top + h / 2 + EDGE), pill.bottom - h / 2 - EDGE);
				}
			}
			cur = { x, y, w, h, r: lerp(from.r, tg.r, e), o };
			onPic = (k === 'hero' || k === 'closing') && p >= 1;
			lastP = p;
			lastLift = lift;

			const at =
				k === 'ring' && o > 0.5 && Math.abs(x - tg.x) < 4 && Math.abs(y - tg.y) < 4 ? i : -1;
			if (at !== dockedAt) dockedAt = at;

			// The wiped board: hidden while the board's own oval should show; in under the departing
			// overlay at lift-off; held while the overlay is away or flying back; out as it hands over.
			if (k === 'none') wipe = 0;
			else if (k === 'hero') wipe = lands && moving ? 1 - settle : 0;
			else wipe = lerp(wipeFrom, 1, swap);
			if (!ready) wipe = 0;

			const tf = `translate3d(${(cur.x - BW / 2).toFixed(1)}px,${(cur.y - BH / 2).toFixed(1)}px,0) rotate(${cur.r.toFixed(2)}deg) scale(${((cur.w / BW) * lift).toFixed(4)},${((cur.h / BH) * lift).toFixed(4)})`;
			if (tf !== lastT) fly.style.transform = lastT = tf;
			const op = Math.max(0, cur.o).toFixed(2);
			if (op !== lastO) fly.style.opacity = lastO = op;

			if (wipeEl && hero) {
				if (wipe > 0) {
					// Stage-local: the wipe plate sits in the hero stage, under its scrim.
					const wt = plateAt(hero);
					if (wt !== lastWT) wipeEl.style.transform = lastWT = wt;
				}
				const wo = wipe.toFixed(2);
				if (wo !== lastW) wipeEl.style.opacity = lastW = wo;
			}

			// The closing picture's oval shows exactly as much as the overlay does not: covered while
			// the oval is docked or flying to it, uncovered as the overlay hands over or lifts off.
			if (patch) {
				const cw = scrub && covers && (k === 'ring' || k === 'closing') ? Math.max(0, o) : 0;
				if (cw > 0 && closing) {
					const pt = plateAt(closing);
					if (pt !== lastPT) patch.style.transform = lastPT = pt;
				}
				const po = cw.toFixed(2);
				if (po !== lastPO) patch.style.opacity = lastPO = po;
			}

			if (p < 1 || settle < 1 || (k !== 'none' && k !== 'hero' && swap < 1)) kick();
		}

		/** The wipe plate for the closing picture: inside its section, over the picture, under its glow and scrim. */
		function addPatch() {
			const section = q('[data-oval-frame="closing"]')?.closest('section');
			if (!section) return;
			const img = document.createElement('img');
			img.src = WP.src;
			img.alt = '';
			img.width = WP.w;
			img.height = WP.h;
			img.decoding = 'async';
			img.setAttribute('aria-hidden', 'true');
			Object.assign(img.style, {
				position: 'absolute',
				top: '0',
				left: '0',
				zIndex: '-25',
				width: `${WP.w}px`,
				height: `${WP.h}px`,
				maxWidth: 'none',
				opacity: '0',
				pointerEvents: 'none',
				transformOrigin: '0 0'
			});
			section.append(img);
			patch = img;
			lastPT = '';
			lastPO = '';
		}

		function arm() {
			if (armed) return;
			armed = true;
			kind = 'none';
			cur = { ...cur, o: 0 };
			onPic = false;
			leaving = false;
			riding = false;
			sliding = false;
			lastP = 1;
			lastLift = 1;
			liftAt = -Infinity;
			addPatch();
			io = new IntersectionObserver(
				(entries) => {
					for (const en of entries)
						if (en.isIntersecting) active = SECTIONS.findIndex((s) => s.id === en.target.id);
					kick();
				},
				{ rootMargin: '-45% 0px -54% 0px' }
			);
			for (const s of SECTIONS) {
				const el = document.getElementById(s.id);
				if (el) io.observe(el);
			}
			const top = q('#top');
			if (top) {
				mo = new MutationObserver(kick);
				mo.observe(top, {
					attributes: true,
					subtree: true,
					attributeFilter: ['data-settled', 'data-mode']
				});
			}
			addEventListener('scroll', kick, { passive: true });
			addEventListener('resize', kick);
			// Decode the plates ahead of the lift-off, so none shows a blank first frame.
			for (const img of [plate, document.querySelector<HTMLImageElement>('[data-wipe]'), patch])
				img?.decode().then(kick, () => {});
			kick();
		}

		function disarm() {
			if (!armed) return;
			armed = false;
			io?.disconnect();
			mo?.disconnect();
			removeEventListener('scroll', kick);
			removeEventListener('resize', kick);
			cancelAnimationFrame(raf);
			raf = 0;
			// The wipe plates live outside the strip, so put the pictured ovals back.
			const wipeEl = q('[data-wipe]');
			if (wipeEl) wipeEl.style.opacity = '';
			wipe = 0;
			lastW = '';
			patch?.remove();
			patch = undefined;
			dockedAt = -1;
		}

		const sync = () => (gate.matches ? arm() : disarm());
		gate.addEventListener('change', sync);
		still.addEventListener('change', kick);
		sync();

		return () => {
			disarm();
			gate.removeEventListener('change', sync);
			still.removeEventListener('change', kick);
		};
	}
</script>

<div class="oval-strip" {@attach run}>
	<nav class="rail" data-rail aria-label="Page sections">
		<ol>
			{#each SECTIONS as s, i (s.id)}
				<li>
					<a
						href="#{s.id}"
						aria-label={s.name}
						aria-current={active === i ? 'location' : undefined}
					>
						<span class={['ring', dockedAt === i && 'docked']} data-ring></span>
						<span class="tip" aria-hidden="true">{s.name}</span>
					</a>
				</li>
			{/each}
		</ol>
	</nav>

	<!-- The footage's own chalk oval, cut out with its grain and ragged edge (see oval-plates.ts). -->
	<div data-fly class="fly" aria-hidden="true">
		<img src={OVAL_PLATE} alt="" width="511" height="319" loading="lazy" decoding="async" />
	</div>
</div>

<style>
	.oval-strip {
		display: none;
	}

	@media (min-width: 1280px) and (min-height: 640px) {
		.oval-strip {
			display: contents;
		}
	}

	.rail {
		position: fixed;
		top: 50%;
		right: 4px;
		z-index: 30;
		width: 48px;
		padding: 6px 0;
		border-radius: 24px;
		background: var(--board, #18382d);
		box-shadow: 0 0 0 1px rgb(237 242 239 / 0.12);
		transform: translateY(-50%);
	}

	ol {
		display: flex;
		flex-direction: column;
		gap: 2px;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	a {
		position: relative;
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		margin-inline: auto;
		border-radius: 999px;
		outline: none;
	}

	a:focus-visible {
		box-shadow: inset 0 0 0 2px var(--lit-green, #4cc28a);
	}

	.ring {
		width: 26px;
		height: 16px;
		border: 1.5px solid var(--lit-green, #4cc28a);
		border-radius: 50%;
		transition:
			transform 200ms cubic-bezier(0.2, 0.8, 0.2, 1),
			opacity 160ms ease-out;
	}

	a:hover .ring,
	a:focus-visible .ring {
		transform: scale(1.15);
	}

	/* The docked oval covers its ring; hide the ring's stroke so no second outline shows. */
	.ring.docked {
		opacity: 0;
	}

	.tip {
		position: absolute;
		top: 50%;
		right: calc(100% + 10px);
		padding: 6px 10px;
		border-radius: 8px;
		background: var(--board-scrim, #0f241d);
		color: var(--chalk, #edf2ef);
		font-size: 0.8125rem;
		font-weight: 500;
		line-height: 1.2;
		white-space: nowrap;
		opacity: 0;
		pointer-events: none;
		transform: translate(6px, -50%);
		transition:
			opacity 160ms ease-out,
			transform 160ms ease-out;
	}

	a:hover .tip,
	a:focus-visible .tip {
		opacity: 1;
		transform: translate(0, -50%);
	}

	.fly {
		position: fixed;
		top: 0;
		left: 0;
		z-index: 31;
		width: 480px;
		height: 300px;
		opacity: 0;
		pointer-events: none;
		transform-origin: 50% 50%;
	}

	/* 1.2 times the box: the plate's chalk edge sits on the box's drawn oval. No will-change, so
	   the plate is drawn at its shown size rather than scaled down from a full-size layer. */
	.fly img {
		position: absolute;
		top: -10%;
		left: -10%;
		width: 120%;
		max-width: none;
		height: 120%;
	}

	@media (prefers-reduced-motion: reduce) {
		.ring,
		.tip {
			transition: none;
		}
	}
</style>
