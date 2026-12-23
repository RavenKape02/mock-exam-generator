<script lang="ts">
	// Sort and match: put each item in its group. Drag it there, or tap it and then a group, or do the
	// same with the keyboard. The items wait in a tray above the groups.
	import { tick, untrack } from 'svelte';
	import { edgeScroll, passedThreshold, zoneAt } from '#lib/learn/drag.js';
	import type { SortStep, StepProps, Txt } from '#lib/learn/types.js';
	import { cn } from '#lib/utils.js';
	import PatternFigure from './PatternFigure.svelte';
	import PressButton from '../kit/PressButton.svelte';
	import Words from '../kit/Words.svelte';

	let { step, value = $bindable(), grade, headingId }: StepProps<SortStep> = $props();

	const id = $props.id();
	// Coming back to a checked step shows the marks but does not shake them again.
	const wasGraded = untrack(() => grade !== null);

	/** The group of each item, or null while it is in the tray */
	const placed = $derived(
		Array.isArray(value) && value.length === step.items.length
			? value
			: step.items.map((): number | null => null)
	);
	const tray = $derived(step.items.flatMap((_, i) => (placed[i] === null ? [i] : [])));
	/** The item picked up by a tap or a key, waiting for its group */
	let held = $state<number | null>(null);

	/** The item being dragged, and the group under the pointer */
	let lifted = $state<number | null>(null);
	let over = $state<number | null>(null);

	/** What a screen reader says after a change. Filipino words in it keep their own sounds. */
	let news = $state<Txt>('');

	let root: HTMLElement;

	// ---- Moving: items glide from where they were to where they now are ----

	const MOVE = 'sort-move';
	type Spots = Map<string, { x: number; y: number }>;

	const movers = () => [...root.querySelectorAll<HTMLElement>('[data-move]')];

	/** Where everything is drawn now, in the middle of a move too */
	function spots(): Spots {
		return new Map(
			[root, ...movers()].map((el) => {
				const box = el.getBoundingClientRect();
				return [el.dataset.move ?? '', { x: box.left + box.width / 2, y: box.top }];
			})
		);
	}

	function stopGliding(el: HTMLElement) {
		for (const run of el.getAnimations()) if (run.id === MOVE) run.cancel();
		el.style.zIndex = '';
	}

	/** Plays the way from `before` to where everything is now. `lead` is the item being placed. */
	function glide(before: Spots, lead: number | null = null) {
		const all = movers();
		for (const el of all) stopGliding(el);
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		const after = spots();
		// When the whole step moved (a shorter page scrolls back), only the way inside it counts.
		const shift = after.get('')!.y - before.get('')!.y;
		for (const el of all) {
			const from = before.get(el.dataset.move!);
			const to = after.get(el.dataset.move!)!;
			if (!from) continue;
			const leads = el.dataset.move === `item-${lead}`;
			const [x, y] = [from.x - to.x, from.y - to.y + (leads ? 0 : shift)];
			if (Math.abs(x) < 0.5 && Math.abs(y) < 0.5) continue;
			const run = el.animate([{ translate: `${x}px ${y}px` }, { translate: '0 0' }], {
				id: MOVE,
				duration: 180,
				// --ease-drop for the item, --ease-out-quick for what makes room
				easing: leads ? 'cubic-bezier(0.34, 1.3, 0.64, 1)' : 'cubic-bezier(0.16, 1, 0.3, 1)'
			});
			if (!leads) continue;
			// Above the others on its way. Not a keyframe: that would keep the move off the compositor.
			el.style.zIndex = '30';
			run.onfinish = () => (el.style.zIndex = '');
		}
	}

	/** `change` moves an item to another box, which gives it a new node; `focus` goes to that node. */
	async function move(change: () => void, lead: number, focus?: { item: number; scroll: boolean }) {
		const before = spots();
		change();
		await tick();
		if (!root) return; // the student went on
		if (focus) {
			root
				.querySelector<HTMLElement>(`[data-move='item-${focus.item}']`)
				?.focus({ preventScroll: !focus.scroll });
		}
		glide(before, lead);
	}

	function put(item: number, group: number | null) {
		value = placed.map((g, i) => (i === item ? group : g));
		say(item, group);
	}

	// ---- Scrolling: long items push the groups off a small screen ----

	let panning = 0;
	/** Where the student was before a tap on an item scrolled down to the groups */
	let cameFrom: number | null = null;

	/** Scrolls within 180 ms, and at once with reduced motion. The browser's own smooth scrolling takes
	    up to a second. A new press, key or turn of the wheel stops it. */
	function panTo(scroller: HTMLElement, top: number, delay = 0) {
		cancelAnimationFrame(panning);
		const from = scroller.scrollTop;
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) return scroller.scrollTo(0, top);
		const start = performance.now() + delay;
		const frame = (now: number) => {
			const part = clamp((now - start) / 180, 0, 1);
			scroller.scrollTop = from + (top - from) * (1 - (1 - part) ** 4);
			if (part < 1) panning = requestAnimationFrame(frame);
		};
		panning = requestAnimationFrame(frame);
	}
	const stopPanning = () => cancelAnimationFrame(panning);

	/** Brings the groups into view, and no further than needed. When they do not all fit, the first
	    one is at the top. */
	function showGroups() {
		const scroller = scrollerOf(root);
		const view = viewOf(scroller);
		const groups = [...root.querySelectorAll('[data-zone]')].slice(1);
		const top = groups[0].getBoundingClientRect().top - view.top - 8;
		const below = groups.at(-1)!.getBoundingClientRect().bottom - view.bottom + 8;
		const way = Math.min(top, Math.max(below, 0));
		if (Math.abs(way) < 1) return;
		if (way > 0) cameFrom = scroller.scrollTop;
		panTo(scroller, scroller.scrollTop + way);
	}

	/** Back to where the last item was picked up, once the one just placed has landed */
	function showTray() {
		const items = root.querySelectorAll(`[data-zone='${TRAY}'] > li`);
		if (cameFrom !== null && items.length) {
			const scroller = scrollerOf(root);
			// The tray is shorter now, so its last item may be further up than that.
			const last = items[items.length - 1].getBoundingClientRect().top - viewOf(scroller).top - 8;
			panTo(scroller, Math.max(0, Math.min(cameFrom, scroller.scrollTop + last)), 180);
		}
		cameFrom = null;
	}

	// ---- What is said ----

	const partsOf = (text: Txt) => (Array.isArray(text) ? text : [text]);

	function say(item: number, group: number | null) {
		const { text, cell } = step.items[item];
		const name = partsOf(text ?? cell?.alt ?? '');
		if (group === null) {
			news = [...name, held === item ? ' picked up. Choose a group.' : ' is back in the list.'];
			return;
		}
		const left = tray.length ? ` ${tray.length} left.` : ' All placed. You can check now.';
		news = [...name, ' is in ', ...partsOf(step.groups[group]), '.', left];
	}

	// ---- Tap and keyboard ----

	function pressItem(item: number, event?: MouseEvent) {
		// Only a mouse click can be the one after a drag. A key press has no detail and always counts.
		if (drag?.moving || (item === dropped && event?.detail)) return;
		cameFrom = null;
		if (placed[item] === null) {
			held = held === item ? null : item;
			say(item, null);
			// By keyboard the page follows the focus.
			if (held !== null && event?.detail) showGroups();
		} else {
			void move(
				() => {
					held = item;
					put(item, null);
				},
				item,
				{ item, scroll: false }
			).then(() => root && event?.detail && showGroups());
		}
	}

	function pressGroup(group: number, event: MouseEvent) {
		if (held === null || grade || drag?.moving) return;
		const item = held;
		// A key press has no detail. The next item, or the last one placed, takes the focus.
		const next = tray.find((i) => i > item) ?? tray.find((i) => i !== item) ?? item;
		void move(
			() => {
				held = null;
				put(item, group);
			},
			item,
			event.detail === 0 ? { item: next, scroll: true } : undefined
		).then(() => root && event.detail && showTray());
	}

	// ---- Drag ----

	const TRAY = -1;
	/** The press that is, or may become, a drag. Not state: the item follows the pointer by itself. */
	let drag: {
		item: number;
		node: HTMLElement;
		pointer: number;
		start: { x: number; y: number };
		/** Where on the item the pointer holds it */
		grip: { x: number; y: number };
		at: { x: number; y: number };
		moving: boolean;
		scroller: HTMLElement;
		/** The next step of scrolling at an edge, 0 when it is still */
		frame: number;
		/** Takes the listeners away */
		off: AbortController;
	} | null = null;
	/** A mouse sends a click after a drag, and that one is not a tap. */
	let dropped: number | null = null;

	function grab(item: number, event: PointerEvent & { currentTarget: HTMLElement }) {
		if (grade || !event.isPrimary || event.button !== 0) return;
		// A press whose end never came (a menu opened over it) must not block the next one.
		if (drag?.moving) return endDrag();
		letGo();
		const node = event.currentTarget;
		const box = node.getBoundingClientRect();
		const start = { x: event.clientX, y: event.clientY };
		const off = new AbortController();
		drag = {
			item,
			node,
			pointer: event.pointerId,
			start,
			grip: { x: start.x - box.left, y: start.y - box.top },
			at: start,
			moving: false,
			scroller: scrollerOf(node),
			frame: 0,
			off
		};
		// On the window, because a quick mouse leaves the item before it counts as a drag.
		const { signal } = off;
		window.addEventListener('pointermove', onmove, { signal });
		window.addEventListener('pointerup', onup, { signal });
		// Every way a drag can end without a drop, so an item never hangs in the air.
		const cancel = () => endDrag();
		window.addEventListener('pointercancel', (e) => e.pointerId === drag?.pointer && cancel(), {
			signal
		});
		window.addEventListener('blur', cancel, { signal });
		// A finger's own capture sits on the text inside; losing that one is how the drag begins.
		node.addEventListener('lostpointercapture', (e) => e.target === node && cancel(), { signal });
		window.addEventListener('scroll', () => drag?.moving && follow(), { signal, capture: true });
	}

	function onmove(event: PointerEvent) {
		if (!drag || event.pointerId !== drag.pointer) return;
		// The button came up where the page could not see it
		if (event.pointerType === 'mouse' && !(event.buttons & 1)) return endDrag();
		drag.at = { x: event.clientX, y: event.clientY };
		if (!drag.moving) {
			const { at, start } = drag;
			if (!passedThreshold(at.x - start.x, at.y - start.y, event.pointerType)) return;
			lift(drag);
		}
		follow();
	}

	function lift({ item, node, pointer }: NonNullable<typeof drag>) {
		drag!.moving = true;
		dropped = item;
		lifted = item;
		held = null;
		stopGliding(node);
		node.setPointerCapture(pointer);
	}

	/** Puts the item under the pointer. Its list item stays behind and says where home is, so
	    scrolling or a change of layout never throws the item off. */
	function follow() {
		if (!drag) return;
		const { node, grip, at } = drag;
		const home = node.parentElement!.getBoundingClientRect();
		const view = viewOf(drag.scroller);
		const zone = zoneUnder(at);
		// Kept in view, with room for its larger size: past an edge it would make the page longer or
		// wider, and scrolling would never end.
		const [wide, high] = [node.offsetWidth, node.offsetHeight];
		const x = clamp(at.x - grip.x, view.left + wide * GROWTH, view.right - wide * (1 + GROWTH));
		const y = clamp(at.y - grip.y, view.top + high * GROWTH, view.bottom - high * (1 + GROWTH));
		node.style.translate = `${x - home.left}px ${y - home.top}px`;
		over = zone;
		if (!drag.frame && scrollSpeed()) scrollOn(performance.now());
	}

	/** Half of what a lifted item grows by (scale-104) */
	const GROWTH = 0.02;
	const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(n, max));

	function scrollerOf(node: HTMLElement): HTMLElement {
		for (let el = node.parentElement; el; el = el.parentElement) {
			if (/auto|scroll/.test(getComputedStyle(el).overflowY)) return el;
		}
		return document.documentElement;
	}

	/** The part of the scroller on screen, without its scrollbar */
	function viewOf(scroller: HTMLElement) {
		const page = scroller === document.documentElement;
		const box = scroller.getBoundingClientRect();
		const [left, top] = page ? [0, 0] : [box.left + scroller.clientLeft, box.top];
		return { left, top, right: left + scroller.clientWidth, bottom: top + scroller.clientHeight };
	}

	/** Near the top or bottom edge the page scrolls, but only the way the item was dragged: one
	    picked up at the top must not scroll up while it goes down. */
	function scrollSpeed() {
		if (!drag?.moving) return 0;
		const { top, bottom } = viewOf(drag.scroller);
		const speed = edgeScroll(drag.at.y, top, bottom);
		return speed * (drag.at.y - drag.start.y) > 0 ? speed : 0;
	}

	function scrollOn(before: number, top = drag!.scroller.scrollTop) {
		drag!.frame = requestAnimationFrame((now) => {
			if (!drag) return;
			const speed = scrollSpeed();
			drag.frame = 0;
			if (!speed) return;
			const { scroller } = drag;
			// The same speed on a 60 and a 120 Hz screen, and no leap after a slow frame
			const frames = clamp((now - before) / (1000 / 60), 0, 3);
			const next = clamp(top + speed * frames, 0, scroller.scrollHeight - scroller.clientHeight);
			scroller.scrollTop = next;
			scrollOn(now, next);
			follow();
		});
	}

	function zoneUnder({ x, y }: { x: number; y: number }) {
		// A group under the header or the Check button is not where the student points.
		const view = viewOf(drag!.scroller);
		if (zoneAt(x, y, [{ id: 0, ...view }]) === null) return null;
		const zones = [...root.querySelectorAll<HTMLElement>('[data-zone]')].map((el) => {
			const { left, top, right, bottom } = el.getBoundingClientRect();
			return { id: Number(el.dataset.zone), left, top, right, bottom };
		});
		return zoneAt(x, y, zones);
	}

	function onup(event: PointerEvent) {
		if (!drag || event.pointerId !== drag.pointer) return;
		drag.at = { x: event.clientX, y: event.clientY };
		const zone = drag.moving ? zoneUnder(drag.at) : null;
		endDrag(zone === null ? undefined : zone === TRAY ? null : zone);
	}

	/** Ends the drag and leaves the item in its place, with no way back drawn. */
	function letGo() {
		if (!drag) return;
		drag.off.abort();
		cancelAnimationFrame(drag.frame);
		drag.node.style.translate = '';
		drag = lifted = over = null;
	}

	/** Drops the item into a group or the tray (null), or sends it back where it came from. */
	function endDrag(group?: number | null) {
		if (!drag?.moving) return letGo();
		const { item } = drag;
		void move(() => {
			letGo();
			if (group !== undefined && group !== placed[item]) put(item, group);
		}, item);
	}

	/** After a flick, Chrome reads the finger as a scroll that is still rolling and gives the student's
	    next tap no click, unless the touch is taken here. Svelte's own touch handlers are passive. */
	function ownTouch(node: HTMLElement) {
		const take = (event: TouchEvent) => {
			if (drag?.moving && event.cancelable) event.preventDefault();
		};
		node.addEventListener('touchmove', take, { passive: false });
		return () => node.removeEventListener('touchmove', take);
	}

	/** The click comes right after the pointer goes up; the student's next tap must count again. */
	function onpointerup(event: PointerEvent) {
		if (!drag || drag.pointer === event.pointerId) setTimeout(() => (dropped = null));
	}

	function onpointerdown() {
		stopPanning();
		if (!drag?.moving) dropped = null;
	}

	function onkeydown(event: KeyboardEvent) {
		stopPanning();
		if (event.key === 'Escape' && (drag?.moving || held !== null)) {
			event.preventDefault();
			endDrag();
			if (held !== null) pressItem(held);
		}
		// Enter held down would pick the item up and put it down again and again.
		if (event.key === 'Enter' && event.repeat && root.contains(event.target as Node)) {
			event.preventDefault();
		}
	}

	$effect(() => () => {
		letGo();
		stopPanning();
	});

	// ---- After Check ----

	const rightCount = $derived(step.items.filter((item, i) => item.group === placed[i]).length);

	// The tray goes and the marks make the items wider, so all glide into their new rows.
	$effect.pre(() => {
		if (!grade || wasGraded) return;
		untrack(() => {
			held = null;
			const before = spots();
			letGo();
			void tick().then(() => root && glide(before));
		});
	});
</script>

<svelte:window
	onwheel={stopPanning}
	{onkeydown}
	{onpointerup}
	onpointerdowncapture={onpointerdown}
/>

<!-- What moves lies side by side in one layer, so an item on its way is never under a box. -->
<div
	bind:this={root}
	role="group"
	aria-labelledby={headingId}
	class="@container isolate grid gap-3 select-none [overflow-anchor:none]"
>
	<p class="text-sm text-muted-foreground">
		{#if grade}
			{rightCount} of {step.items.length} in the right group
		{:else if held !== null}
			Now choose its group.
		{:else if tray.length}
			Drag, or tap an item, then a group.
		{:else}
			All placed. You can check now.
		{/if}
	</p>

	<p role="status" class="sr-only"><Words text={news} /></p>

	{#if !grade}
		<ul
			data-zone={TRAY}
			aria-label="Items to sort"
			class="flex min-h-12 flex-wrap items-start gap-2"
		>
			{#each tray as item (item)}
				{@render chip(item)}
			{/each}
		</ul>
	{/if}

	<div
		class={cn(
			'grid gap-2',
			step.groups.length === 3 ? '@min-[30rem]:grid-cols-3' : '@min-[30rem]:grid-cols-2'
		)}
	>
		{#each step.groups as group, g (g)}
			<div data-zone={g} class="relative grid grid-rows-[auto_1fr]">
				<span
					data-move="box-{g}"
					class={cn(
						'absolute inset-0 rounded-card border-2 bg-card transition-colors duration-100',
						over === g
							? 'border-press bg-[color-mix(in_oklab,var(--press)_14%,var(--card))] forced-colors:border-4 forced-colors:border-[Highlight]'
							: 'border-dashed',
						over !== g &&
							(held !== null || lifted !== null
								? 'border-press forced-colors:border-[Highlight]'
								: 'border-key-edge')
					)}
				></span>
				<!-- The button covers the whole box, under the items: its label stays free of them. -->
				<button
					type="button"
					aria-disabled={held === null || undefined}
					onclick={(event) => pressGroup(g, event)}
					class={cn(
						'flex min-h-11 touch-manipulation items-center rounded-card px-3.5 pt-1 text-left font-semibold after:absolute after:inset-0 after:rounded-card',
						held === null && 'cursor-default'
					)}
				>
					<span data-move="name-{g}" class="relative min-w-0 leading-snug wrap-anywhere">
						<span class="sr-only">Put in</span>
						<span id="{id}-{g}"><Words text={group} /></span>
					</span>
				</button>
				<ul
					aria-labelledby="{id}-{g}"
					class="pointer-events-none relative flex min-h-9 flex-wrap content-start items-start gap-2 px-3 pt-1 pb-3"
				>
					{#each step.items.keys() as item (item)}
						{#if placed[item] === g}{@render chip(item)}{/if}
					{/each}
				</ul>
			</div>
		{/each}
	</div>
</div>

{#snippet chip(item: number)}
	{@const { text, cell, group } = step.items[item]}
	{@const wrong = grade !== null && placed[item] !== group}
	<li
		class={cn(
			'flex max-w-full rounded-[1.125rem]',
			lifted === item && 'outline-2 -outline-offset-2 outline-key-edge outline-dashed'
		)}
	>
		<PressButton
			variant="plain"
			data-move="item-{item}"
			off={grade !== null}
			on={grade ? undefined : held === item}
			mark={grade ? (wrong ? 'wrong' : 'right') : null}
			shake={wrong && !wasGraded}
			onclick={(event) => pressItem(item, event)}
			onpointerdown={(event) => grab(item, event)}
			{@attach ownTouch}
			class={cn(
				'min-h-12 w-auto max-w-full min-w-12 transition-[scale] duration-100',
				// The page scrolls from anywhere but an item.
				!grade && 'cursor-grab touch-none',
				// Lifted is up again, not pressed
				lifted === item &&
					'z-50 scale-104 cursor-grabbing [&>.key-face]:[transform:translateY(-4px)] [&>.key-face]:shadow-lift',
				// While an item is picked up, a tap on a placed one goes through to its box.
				held === null || placed[item] === null ? 'pointer-events-auto' : 'pointer-events-none'
			)}
		>
			<span class="min-w-0 text-left leading-snug wrap-anywhere">
				{#if cell}<PatternFigure {cell} class="size-14" />{/if}
				{#if text !== undefined}<Words {text} />{/if}
				{#if wrong}
					<span class="block text-sm font-medium">
						Goes in <Words text={step.groups[group]} />
					</span>
				{/if}
			</span>
		</PressButton>
	</li>
{/snippet}
