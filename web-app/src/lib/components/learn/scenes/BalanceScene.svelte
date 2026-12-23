<script lang="ts">
	// An equation as a pair of scales: "2,3" and 11 are 2x + 3 = 11. The heavier side goes down, and
	// it is level only when x is right. Something to take away (−3) is dashed.
	import { balanceSides, radians, show } from '#lib/learn/scenes.js';
	import type { SceneParams } from '#lib/learn/types.js';

	let { value, params }: { value: number; params: SceneParams } = $props();

	const sides = $derived(balanceSides(value, params));
	/** Up to 13 degrees, and 1 too many already shows */
	const tilt = $derived.by(() => {
		const more = sides.right - sides.left;
		return Math.abs(more) < 1e-9 ? 0 : Math.sign(more) * 13 * (1 - Math.exp(-Math.abs(more) / 4));
	});

	interface Block {
		x: number;
		y: number;
		size: number;
		wide: number;
		text: string;
		kind: 'x' | 'unit';
		away: boolean;
	}

	/** Blocks in rows from the plate up, in the middle of it. What is taken away, not whole or too
	    many to count is one block with its size on it. `y` counts up from the plate. */
	function stack(count: number, kind: Block['kind'], from: number): Block[] {
		if (!count) return [];
		const [most, size, columns] = kind === 'x' ? [6, 13, 3] : [25, 7, 5];
		if (count < 0 || !Number.isInteger(count) || count > most) {
			const number = kind === 'x' && Math.abs(count) === 1 ? '−' : show(count);
			const text = kind === 'x' ? `${number}x` : number;
			const wide = Math.max(16, text.length * 5.5 + 5);
			return [{ x: -wide / 2, y: from, size: 13, wide, text, kind, away: count < 0 }];
		}
		return Array.from({ length: count }, (_, i) => {
			const row = Math.floor(i / columns);
			const inRow = Math.min(columns, count - row * columns);
			return {
				x: ((i % columns) - inRow / 2) * size,
				y: from + row * size,
				size,
				wide: size,
				text: kind === 'x' ? 'x' : '',
				kind,
				away: false
			};
		});
	}
	const left = $derived.by(() => {
		const boxes = stack(sides.count, 'x', 0);
		const top = Math.max(0, ...boxes.map((box) => box.y + box.size));
		return [...boxes, ...stack(sides.extra, 'unit', top)];
	});
	const right = $derived(stack(sides.right, 'unit', 0));
</script>

{#snippet pan(way: 1 | -1, blocks: Block[])}
	<g
		transform="translate({50 + way * 28 * Math.cos(radians(tilt))} {78 +
			way * 28 * Math.sin(radians(tilt))})"
	>
		<path d="M0 0V-6M-20 -6H20" class="stroke-chalk" stroke-width="2.2" />
		{#each blocks as block, i (i)}
			<rect
				x={block.x + 0.5}
				y={-7.6 - block.y - block.size + 0.5}
				width={block.wide - 1}
				height={block.size - 1}
				rx="1"
				stroke-width="1"
				stroke-dasharray={block.away ? '1.8 1.4' : undefined}
				class={block.away
					? 'stroke-chalk'
					: block.kind === 'x'
						? 'fill-sidebar-primary'
						: 'fill-chalk-soft'}
			/>
			{#if block.text}
				<text
					x={block.x + block.wide / 2}
					y={-7.6 - block.y - block.size / 2}
					font-size="8.5"
					text-anchor="middle"
					dominant-baseline="central"
					class={['font-semibold', block.away ? 'fill-chalk' : 'fill-board']}>{block.text}</text
				>
			{/if}
		{/each}
	</g>
{/snippet}

<svg
	viewBox="0 0 100 100"
	fill="none"
	stroke-linecap="round"
	stroke-linejoin="round"
	aria-hidden="true"
	class="block aspect-square w-full overflow-visible tracking-normal"
>
	<path d="M50 78L41 97H59Z" class="fill-chalk/15 stroke-chalk" stroke-width="2" />
	<path d="M22 78H78" transform="rotate({tilt} 50 78)" class="stroke-chalk" stroke-width="2.6" />
	{@render pan(-1, left)}
	{@render pan(1, right)}
	<circle cx="50" cy="78" r="2.4" class="fill-chalk" />
</svg>
