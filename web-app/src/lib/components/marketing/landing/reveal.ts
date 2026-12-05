import type { Attachment } from 'svelte/attachments';

/**
 * Entrance state for one element, as a class string handed to `set`:
 *   arm  - start states apply (JS is running, motion allowed, element began off screen)
 *   in   - the entrance has started (sticky, never removed)
 *   done - the entrance has settled; stagger delays are retired
 *   live - the element is on screen right now (living loops run only then)
 *
 * Without JS, or when the element is already in view on attach, or under reduced
 * motion, the element is never armed, so it simply shows its final state.
 * One IntersectionObserver is shared by every caller.
 */
type Listener = (e: IntersectionObserverEntry) => void;

const listeners = new Map<Element, Listener>();
let io: IntersectionObserver | undefined;

const observer = () =>
	(io ??= new IntersectionObserver(
		(entries) => {
			for (const e of entries) listeners.get(e.target)?.(e);
		},
		{ rootMargin: '0px 0px -8% 0px' }
	));

export function reveal(set: (cls: string) => void, settleMs = 1400): Attachment<Element> {
	return (node) => {
		const mq = matchMedia('(prefers-reduced-motion: reduce)');
		let armed = false;
		let entered = false;
		let done = false;
		let live = false;
		let last = '';
		let timer: ReturnType<typeof setTimeout> | undefined;

		const emit = () => {
			const cls = [armed && 'arm', entered && 'in', done && 'done', live && 'live']
				.filter(Boolean)
				.join(' ');
			if (cls !== last) set((last = cls));
		};
		const finish = () => {
			clearTimeout(timer);
			entered = done = true;
			emit();
		};

		const box = node.getBoundingClientRect();
		if (mq.matches || (box.top < innerHeight && box.bottom > 0)) finish();
		else {
			armed = true;
			emit();
		}

		listeners.set(node, (e) => {
			live = e.isIntersecting;
			if (live && !entered) {
				entered = true;
				timer = setTimeout(() => {
					done = true;
					emit();
				}, settleMs);
			}
			emit();
		});
		observer().observe(node);

		const onMotion = () => {
			if (mq.matches && !done) finish();
		};
		mq.addEventListener('change', onMotion);

		return () => {
			clearTimeout(timer);
			listeners.delete(node);
			io?.unobserve(node);
			mq.removeEventListener('change', onMotion);
		};
	};
}
