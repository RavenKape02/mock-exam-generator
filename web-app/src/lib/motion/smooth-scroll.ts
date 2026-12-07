// Lenis smooth scrolling (the owner asked for it). Wheel and trackpad scrolling glide; touch scrolling
// stays native, so phones keep their own feel. Lenis switches itself off for people who prefer
// reduced motion.
//
// It only smooths wheels and trackpads, so it only starts where there is a mouse or trackpad
// (a fine pointer that can hover), and only once the browser is idle after the first paint: its
// code is fetched then, and setting it up stays out of the page's first moments. Phones never
// load it.

import type Lenis from 'lenis';
import type { LenisOptions } from 'lenis';

const OPTIONS: LenisOptions = {
	autoRaf: true,
	lerp: 0.12,
	syncTouch: false,
	// Inner scroll areas (question card, answer sheet, dialogs) keep scrolling on their own.
	allowNestedScroll: true,
	anchors: true,
	prevent: (node) => node.closest('dialog, [popover]') !== null
};

/** Devices Lenis is for: a mouse or trackpad. */
const FINE_POINTER = '(hover: hover) and (pointer: fine)';
/** How long after the first paint Lenis may wait for the browser to be idle. */
const IDLE_TIMEOUT_MS = 2000;

let lenisClass: Promise<typeof Lenis> | undefined;
/** Lenis's code, fetched the first time it is needed (and again later if that fetch failed). */
const loadLenis = () =>
	(lenisClass ??= import('lenis').then(
		(module) => module.default,
		(error: unknown) => {
			lenisClass = undefined;
			throw error;
		}
	));

/** Run `task` when the browser is next idle (within the timeout). Returns a cancel function. */
function whenIdle(task: () => void): () => void {
	if ('requestIdleCallback' in window) {
		const id = requestIdleCallback(task, { timeout: IDLE_TIMEOUT_MS });
		return () => cancelIdleCallback(id);
	}
	const id = setTimeout(task, 200);
	return () => clearTimeout(id);
}

/**
 * Keep a Lenis from `create` running while `media` matches, started when the browser is idle.
 * `onReady` gets it once it runs, and null whenever it stops. Returns a function that stops it.
 */
function smoothWhile(
	media: MediaQueryList,
	create: (LenisClass: typeof Lenis) => Lenis | null,
	onReady?: (lenis: Lenis | null) => void
): () => void {
	let lenis: Lenis | null = null;
	let cancel = () => {};
	// Bumped on every change, so a Lenis whose code arrives after a later change is not started.
	let run = 0;

	const stop = () => {
		run++;
		cancel();
		lenis?.destroy();
		lenis = null;
		onReady?.(null);
	};

	const update = () => {
		stop();
		if (!media.matches) return;
		const current = run;
		cancel = whenIdle(() => {
			loadLenis().then(
				(LenisClass) => {
					if (current !== run) return;
					lenis = create(LenisClass);
					onReady?.(lenis);
				},
				// Smooth scrolling is a nicety: without its code, scrolling stays native.
				() => {}
			);
		});
	};

	update();
	media.addEventListener('change', update);
	return () => {
		media.removeEventListener('change', update);
		stop();
	};
}

/**
 * Smooth-scroll the page itself. `onReady` gets the Lenis once it runs (null when it stops).
 * Call the returned function to stop.
 */
export function smoothWindow(onReady?: (lenis: Lenis | null) => void): () => void {
	return smoothWhile(matchMedia(FINE_POINTER), (LenisClass) => new LenisClass(OPTIONS), onReady);
}

/**
 * Attachment for an element that scrolls on its own (the app shell's main area on tablets and up).
 * Its first child is the scrolled content. Only active while `query` matches, because below that
 * breakpoint the page itself scrolls and a Lenis on this element would swallow wheel events.
 */
export function smoothElement(query: string, onReady?: (lenis: Lenis | null) => void) {
	return (wrapper: HTMLElement) =>
		smoothWhile(
			matchMedia(`${query} and ${FINE_POINTER}`),
			(LenisClass) => {
				const content = wrapper.firstElementChild;
				return content ? new LenisClass({ ...OPTIONS, wrapper, content }) : null;
			},
			onReady
		);
}
