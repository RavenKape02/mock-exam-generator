<script lang="ts">
	// Sort and match: put each item in its group. Tap an item, then a group, or do the same with the
	// keyboard. The items wait in a tray above the groups.
	import { tick, untrack } from 'svelte';
	import type { SortStep, StepProps } from '#lib/learn/types.js';
	import { cn } from '#lib/utils.js';
	import PatternFigure from '../kit/PatternFigure.svelte';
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

	/** Plays the way from `before` to where everything is now. `lead` is the item being placed. */
	function glide(before: Spots, lead: number | null = null) {
		const all = movers();
		for (const el of all) {
			for (const run of el.getAnimations()) if (run.id === MOVE) run.cancel();
		}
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
			// Above the others on its way
			const zIndex = leads ? 30 : 0;
			el.animate(
				[
					{ translate: `${x}px ${y}px`, zIndex },
					{ translate: '0 0', zIndex }
				],
				{
					id: MOVE,
					duration: 180,
					// --ease-drop for the item, --ease-out-quick for what makes room
					easing: leads ? 'cubic-bezier(0.34, 1.3, 0.64, 1)' : 'cubic-bezier(0.16, 1, 0.3, 1)'
				}
			);
		}
	}

	/** `change` moves an item to another box, which gives it a new node; `focus` goes to that node. */
	async function move(change: () => void, lead: number, focus?: { item: number; scroll: boolean }) {
		const before = spots();
		change();
		await tick();
		if (focus) {
			root
				.querySelector<HTMLElement>(`[data-move='item-${focus.item}']`)
				?.focus({ preventScroll: !focus.scroll });
		}
		glide(before, lead);
	}

	function put(item: number, group: number | null) {
		value = placed.map((g, i) => (i === item ? group : g));
	}

	// ---- Tap and keyboard ----

	function pressItem(item: number) {
		if (held === item) held = null;
		else if (placed[item] === null) held = item;
		else {
			void move(
				() => {
					put(item, null);
					held = item;
				},
				item,
				{ item, scroll: false }
			);
		}
	}

	function pressGroup(group: number, event: MouseEvent) {
		if (held === null || grade) return;
		const item = held;
		// A key press has no detail. The next item, or the last one placed, takes the focus.
		const next = tray.find((i) => i > item) ?? tray.find((i) => i !== item) ?? item;
		void move(
			() => {
				put(item, group);
				held = null;
			},
			item,
			event.detail === 0 ? { item: next, scroll: true } : undefined
		);
	}

	function onkeydown(event: KeyboardEvent) {
		if (event.key === 'Escape' && held !== null) {
			event.preventDefault();
			held = null;
		}
		// Enter held down would pick the item up and put it down again and again.
		if (event.key === 'Enter' && event.repeat && root.contains(event.target as Node)) {
			event.preventDefault();
		}
	}

	// ---- After Check ----

	const rightCount = $derived(step.items.filter((item, i) => item.group === placed[i]).length);

	// The tray goes and the marks make the items wider, so all glide into their new rows.
	$effect.pre(() => {
		if (!grade || wasGraded) return;
		untrack(() => {
			held = null;
			const before = spots();
			void tick().then(() => glide(before));
		});
	});
</script>

<svelte:window {onkeydown} />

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
			Now tap its group.
		{:else if tray.length}
			Tap an item, then its group.
		{:else}
			All placed. You can check now.
		{/if}
	</p>

	{#if !grade}
		<ul aria-label="Items to sort" class="flex min-h-12 flex-wrap items-start gap-2">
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
			<div class="relative grid grid-rows-[auto_1fr]">
				<span
					data-move="box-{g}"
					class={cn(
						'absolute inset-0 rounded-card border-2 border-dashed bg-card transition-colors duration-100',
						held !== null ? 'border-press' : 'border-key-edge'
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
	<li class="flex max-w-full">
		<PressButton
			variant="plain"
			data-move="item-{item}"
			off={grade !== null}
			on={grade ? undefined : held === item}
			mark={grade ? (wrong ? 'wrong' : 'right') : null}
			shake={wrong && !wasGraded}
			onclick={() => pressItem(item)}
			class={cn(
				'min-h-12 w-auto max-w-full',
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
