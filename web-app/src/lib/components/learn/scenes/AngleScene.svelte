<script lang="ts">
	// An angle that opens, or (`triangle`) a right triangle whose left angle opens while its longest
	// side keeps its length. Only the moving angle has its size written in.
	import { arcPath, clamp, radians, show } from '#lib/learn/scenes.js';
	import type { SceneParams } from '#lib/learn/types.js';

	let { value, params }: { value: number; params: SceneParams } = $props();

	const triangle = $derived(params.shape === 'triangle');
	const degrees = $derived(clamp(value, 0, triangle ? 90 : 360));
	/** The corner of the angle, and how long the side that turns is */
	const corner = $derived(triangle ? { x: 18, y: 88, side: 80 } : { x: 50, y: 58, side: 40 });
	const end = $derived({
		x: corner.x + corner.side * Math.cos(radians(degrees)),
		y: corner.y - corner.side * Math.sin(radians(degrees))
	});
	const label = $derived.by(() => {
		// In a narrow or a flat triangle there is no room inside, so it goes beside the corner.
		if (triangle && (degrees > 62 || degrees < 14)) return { x: corner.x - 10, y: corner.y - 4 };
		const half = radians(degrees / 2);
		// Halfway between the sides, and further out while the angle is too narrow for it
		const r = clamp(10 + 5.2 / Math.sin(Math.min(half, Math.PI / 2) || 0.01), 24, 49);
		return { x: corner.x + r * Math.cos(half), y: corner.y - r * Math.sin(half) };
	});
	/** The square of the right angle, and the arc of the moving one. In a narrow triangle both shrink,
	    so that they never touch. */
	const square = $derived(Math.min(6, (end.x - corner.x) / 3, (corner.y - end.y) / 2));
	const arc = $derived(triangle ? Math.min(12, end.x - corner.x - square - 1) : 12);
	const isRight = $derived(!triangle && degrees === 90);
</script>

<svg
	viewBox="0 0 100 100"
	fill="none"
	stroke-width="2"
	stroke-linecap="round"
	stroke-linejoin="round"
	aria-hidden="true"
	class="block aspect-square w-full overflow-visible tracking-normal"
>
	{#if triangle}
		{#if square > 0.5}
			<path
				d="M{end.x - square} {corner.y}v{-square}h{square}"
				class="stroke-chalk-soft"
				stroke-width="1.4"
			/>
		{/if}
		<path d="M{corner.x} {corner.y}H{end.x}V{end.y}" class="stroke-chalk" />
	{:else}
		<path d="M{corner.x} {corner.y}h{corner.side}" class="stroke-chalk" />
	{/if}
	{#if isRight}
		<path d="M{corner.x + 9} {corner.y}v-9h-9" class="stroke-chalk-soft" stroke-width="1.6" />
	{:else if degrees >= 360}
		<circle cx={corner.x} cy={corner.y} r="12" class="stroke-chalk-soft" stroke-width="1.6" />
	{:else if degrees > 0 && arc > 2.5}
		<path
			d={arcPath(corner.x, corner.y, arc, degrees)}
			class="stroke-chalk-soft"
			stroke-width="1.6"
		/>
	{/if}
	<path
		d="M{corner.x} {corner.y}L{end.x} {end.y}"
		class="stroke-sidebar-primary"
		stroke-width="2.4"
	/>
	<circle cx={corner.x} cy={corner.y} r="1.8" class="fill-chalk" />
	<text
		x={label.x}
		y={label.y}
		font-size="8.5"
		text-anchor="middle"
		dominant-baseline="central"
		stroke-width="2.5"
		paint-order="stroke"
		class="fill-chalk stroke-board font-medium">{show(degrees)}°</text
	>
</svg>
