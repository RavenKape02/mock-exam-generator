// The scroll-scrubbed hero drive, after .claude/skills/10k-websites/references/scrub-pipeline.md.
// Browser only: ScrubHero attaches it to the hero root. It reads window.scrollY / getBoundingClientRect
// inside rAF, so it rides on the root layout's Lenis without wheel handlers of its own.
//
// Contract with ScrubHero's markup:
//   root            the tall section; gets data-mode="scrub" | "static"
//   [data-oval-frame="hero"]  the sticky stage; gets data-load and data-settled / data-scrolled
//   [data-poster]   poster layer, [data-poster-end] last-frame layer (only filled if the video fails),
//                   [data-loader] progress ring, one <video>
//   [data-band]     caption bands: data-a, data-b, optional data-ramp, data-first, data-last;
//                   get inline opacity, --k and data-on

/** The five static-hero gates. Character-identical to the media query in ScrubHero.svelte. */
export const GATES = [
	'(max-width: 720px)',
	'(orientation: portrait) and (max-width: 1024px)',
	'(orientation: portrait) and (pointer: coarse)',
	'(orientation: landscape) and (pointer: coarse) and (max-height: 560px)',
	'(prefers-reduced-motion: reduce)'
];

type Band = {
	el: HTMLElement;
	a: number;
	b: number;
	ramp: number;
	first: boolean;
	last: boolean;
	op: number;
	k: number;
	on: boolean;
};

type Options = { video: string; poster: string; end: string; bytes: number };
type Connection = EventTarget & { saveData?: boolean };

const LERP = 0.16; // smoothing per 60fps frame
const LOAD_MS = 1100; // band one's one-time assembly on load
const WATCHDOG_MS = 20000; // a stream with no progress for this long is abandoned
const POSTER_SAFETY_MS = 4000;
const RING = 126; // circumference of the r=20 loader ring

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const smoothstep = (p: number, e0: number, e1: number) => {
	const t = clamp((p - e0) / (e1 - e0));
	return t * t * (3 - 2 * t);
};
/** Delta gate: write only on a real change, but always land the end values. */
const moved = (v: number, last: number, step: number) =>
	v !== last && (Math.abs(v - last) >= step || v === 0 || v === 1);
const flag = (el: HTMLElement, name: string, on: boolean) =>
	on ? el.setAttribute(name, 'true') : el.removeAttribute(name);

export function scrubHero(
	root: HTMLElement,
	{ video: src, poster, end, bytes }: Options
): () => void {
	const stage = root.querySelector<HTMLElement>('[data-oval-frame="hero"]');
	const video = root.querySelector('video');
	const posterEl = root.querySelector<HTMLElement>('[data-poster]');
	const endEl = root.querySelector<HTMLElement>('[data-poster-end]');
	const loader = root.querySelector<SVGElement>('[data-loader]');
	if (!stage || !video || !posterEl || !endEl || !loader) return () => {};

	const bands: Band[] = Array.from(root.querySelectorAll<HTMLElement>('[data-band]'), (el) => {
		const a = Number(el.dataset.a);
		const b = Number(el.dataset.b);
		return {
			el,
			a,
			b,
			ramp: Number(el.dataset.ramp) || Math.min(0.025, (b - a) * 0.35),
			first: el.hasAttribute('data-first'),
			last: el.hasAttribute('data-last'),
			op: -1,
			k: -1,
			on: false
		};
	});
	const settleEl = bands.find((b) => b.last)?.el;
	const mqls = GATES.map((q) => matchMedia(q));
	const conn = (navigator as Navigator & { connection?: Connection }).connection;

	let on = false;
	let onScreen = true;
	let raf = 0;
	let lastTick = 0;
	let shown = 0;
	let loadT0 = -1;
	let loadK = 0;
	let settled = false;
	let failed = false;
	let endOp = -1;
	let lastTop = 0;
	let trackH = 0;
	let scrolled = false;
	let seekBusy = false;
	let pending: number | null = null;
	let started = false;
	let initDone = false;
	let ctrl: AbortController | undefined;
	let objectUrl = '';
	let watchdog: ReturnType<typeof setTimeout> | undefined;
	let safety: ReturnType<typeof setTimeout> | undefined;

	/** 0..1 through the pinned hero. */
	function progress() {
		const r = root.getBoundingClientRect();
		lastTop = r.top;
		if (r.height > innerHeight * 2) trackH = r.height;
		const range = r.height - innerHeight;
		return range > 0 ? clamp(-r.top / range) : 0;
	}

	// ---- Gated seeks (coalesce to the newest, one follow-up, never deadlock) ----
	function requestSeek(t: number) {
		if (!video!.duration || !Number.isFinite(t)) return;
		if (seekBusy) {
			pending = t;
			return;
		}
		if (Math.abs(video!.currentTime - t) < 0.01) return;
		seekBusy = true;
		video!.currentTime = t;
	}
	function onSeeked() {
		seekBusy = false;
		if (pending !== null) {
			const t = pending;
			pending = null;
			requestSeek(t);
		}
	}
	function onVideoError() {
		seekBusy = false; // the deadlock escape
		pending = null;
		failVideo();
	}

	// ---- Captions: delta-gated opacity, --k and data-on per band ----
	function paint(p: number) {
		for (const band of bands) {
			const f = Math.min(0.02, (band.b - band.a) / 3);
			const op =
				(band.first ? 1 : smoothstep(p, band.a, band.a + f)) *
				(band.last ? 1 : 1 - smoothstep(p, band.b - f, band.b));
			let k = clamp((p - band.a) / band.ramp);
			if (band.first) k = Math.max(k, loadK);
			if (moved(op, band.op, 0.004)) {
				band.op = op;
				band.el.style.opacity = op.toFixed(3);
			}
			if (moved(k, band.k, 0.008)) {
				band.k = k;
				band.el.style.setProperty('--k', k.toFixed(3));
			}
			const visible = op > 0.6;
			if (visible !== band.on) {
				band.on = visible;
				flag(band.el, 'data-on', visible);
			}
		}
		// Video failed: the still last frame fades in under bands three and four, so the settle
		// (and the signature overlay on it) still lands on the oval, not on the opening drawings.
		if (failed) {
			const e = smoothstep(p, 0.45, 0.84);
			if (moved(e, endOp, 0.004)) endEl!.style.opacity = (endOp = e).toFixed(3);
		}
		const s = on && p >= 0.9;
		if (s !== settled) flag(stage!, 'data-settled', (settled = s));
		const sc = p > 0.03;
		if (sc !== scrolled) flag(stage!, 'data-scrolled', (scrolled = sc));
	}

	// ---- The rAF loop that rests ----
	function tick(now: number) {
		raf = 0;
		const dt = Math.min(100, now - (lastTick || now));
		lastTick = now;
		if (loadK < 1) {
			if (loadT0 < 0) loadT0 = now;
			const t = clamp((now - loadT0) / LOAD_MS);
			loadK = 1 - (1 - t) ** 3;
		}
		const target = progress();
		shown += (target - shown) * (1 - Math.pow(1 - LERP, dt / 16.667));
		if (Math.abs(target - shown) < 0.0005) shown = target;
		requestSeek(shown * video!.duration);
		paint(shown);
		if (on && onScreen && (shown !== target || loadK < 1)) raf = requestAnimationFrame(tick);
		else lastTick = 0;
	}
	function wake() {
		if (on && onScreen && !raf) raf = requestAnimationFrame(tick);
	}

	// ---- Poster first, then the streamed Blob with an honest ring ----
	function failVideo() {
		if (failed) return;
		failed = true;
		stage!.dataset.load = 'failed'; // CSS hides the video and swaps the ring for a scroll cue
		endEl!.style.backgroundImage = `url("${end}")`;
		paint(shown);
	}
	async function loadBlob() {
		ctrl = new AbortController();
		const abort = () => ctrl?.abort();
		watchdog = setTimeout(abort, WATCHDOG_MS);
		const res = await fetch(src, { priority: 'low', signal: ctrl.signal });
		if (!res.ok || !res.body) throw new Error(`video ${res.status}`);
		const total = Number(res.headers.get('Content-Length')) || bytes;
		const reader = res.body.getReader();
		const chunks: BlobPart[] = [];
		let got = 0;
		let lastRing = 0;
		for (;;) {
			const { done, value } = await reader.read();
			if (done) break;
			clearTimeout(watchdog);
			watchdog = setTimeout(abort, WATCHDOG_MS);
			chunks.push(value);
			got += value.length;
			const frac = Math.min(1, got / total);
			const now = performance.now();
			if (now - lastRing > 100 || frac === 1) {
				lastRing = now;
				loader!.style.setProperty('--ld', String(Math.round(RING * (1 - frac))));
			}
		}
		clearTimeout(watchdog);
		loader!.style.setProperty('--ld', '0');
		objectUrl = URL.createObjectURL(new Blob(chunks, { type: 'video/mp4' }));
		video!.addEventListener(
			'canplay',
			() => {
				// Some WebKit builds paint seeked frames only after one play(); it is muted and paused at once.
				video!.play().then(
					() => {
						video!.pause();
						requestSeek(shown * video!.duration);
					},
					() => {}
				);
				requestSeek(shown * video!.duration);
				stage!.dataset.load = 'ready';
			},
			{ once: true }
		);
		video!.preload = 'auto';
		video!.src = objectUrl;
		video!.load();
	}
	function startBlobFetch() {
		if (started) return;
		started = true;
		clearTimeout(safety);
		loadBlob().catch(failVideo);
	}
	/** Runs once, and only on the gated scrub path: phones, reduced motion and Save-Data never fetch. */
	function initHeroOnce() {
		if (initDone) return;
		initDone = true;
		stage!.dataset.load = 'loading';
		posterEl!.style.backgroundImage = `url("${poster}")`;
		const img = new Image();
		img.onload = img.onerror = startBlobFetch;
		img.src = poster;
		safety = setTimeout(startBlobFetch, POSTER_SAFETY_MS);
	}

	// ---- The live gate ----
	function onScroll() {
		wake();
	}
	function enableScrub() {
		if (on) return;
		on = true;
		initHeroOnce();
		addEventListener('scroll', onScroll, { passive: true });
		addEventListener('resize', onScroll, { passive: true });
		for (const b of bands) b.op = b.k = -1; // stale pinned styles get rewritten
		shown = progress();
		paint(shown);
		requestSeek(shown * video!.duration);
		wake();
	}
	/** `keepPlace`: a live switch to the still while the reader is inside the tall track. */
	function disableScrub(keepPlace = false) {
		if (!on) return;
		on = false;
		// Measured from the track height cached while it was tall: a frame can run after the CSS
		// switch, so the live rect may already be the collapsed one.
		const inside = keepPlace && lastTop < 0 && -lastTop < trackH - innerHeight;
		removeEventListener('scroll', onScroll);
		removeEventListener('resize', onScroll);
		if (raf) cancelAnimationFrame(raf);
		raf = 0;
		lastTick = 0;
		if (settled) flag(stage!, 'data-settled', (settled = false));
		// The track just collapsed to one screen: bring the reader back to the still hero instead
		// of leaving them partway into the next section.
		if (inside) scrollTo({ top: scrollY + root.getBoundingClientRect().top, behavior: 'instant' });
	}
	function applyHeroMode() {
		const still = mqls.some((m) => m.matches) || !!conn?.saveData;
		root.dataset.mode = still ? 'static' : 'scrub';
		if (still) disableScrub(true);
		else enableScrub();
	}

	// Keyboard users tabbing into the settle CTAs before they have scrolled there: jump to the settle.
	function onFocusIn(e: FocusEvent) {
		if (!on || !settleEl?.contains(e.target as Node) || settleEl.hasAttribute('data-on')) return;
		const r = root.getBoundingClientRect();
		scrollTo({ top: scrollY + r.top + (r.height - innerHeight) * 0.96, behavior: 'instant' });
		shown = progress();
		paint(shown);
		wake();
	}

	const io = new IntersectionObserver(([entry]) => {
		onScreen = entry.isIntersecting;
		if (onScreen) wake();
		else if (raf) {
			cancelAnimationFrame(raf);
			raf = 0;
			lastTick = 0;
		}
	});
	io.observe(root);
	video.addEventListener('seeked', onSeeked);
	video.addEventListener('error', onVideoError);
	root.addEventListener('focusin', onFocusIn);
	for (const m of mqls) m.addEventListener('change', applyHeroMode);
	conn?.addEventListener('change', applyHeroMode);
	applyHeroMode();

	return () => {
		disableScrub();
		io.disconnect();
		for (const m of mqls) m.removeEventListener('change', applyHeroMode);
		conn?.removeEventListener('change', applyHeroMode);
		root.removeEventListener('focusin', onFocusIn);
		video.removeEventListener('seeked', onSeeked);
		video.removeEventListener('error', onVideoError);
		clearTimeout(watchdog);
		clearTimeout(safety);
		ctrl?.abort();
		if (objectUrl) URL.revokeObjectURL(objectUrl);
	};
}
