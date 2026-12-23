<script lang="ts">
	// A hundred squares, so each one is 1%. They fill row by row, and a row is 10%.
	import { percentOf } from '#lib/learn/scenes.js';

	let { value }: { value: number } = $props();

	const SIZE = 8.2;
	const place = (i: number) => 1.2 + i * 9.94;
	/** One square, or the part of it given by `width` */
	const square = (i: number, width = SIZE) =>
		`M${place(i % 10)} ${place(Math.floor(i / 10))}h${width}v${SIZE}h${-width}z`;

	const all = Array.from({ length: 100 }, (_, i) => square(i)).join('');
	const filled = $derived.by(() => {
		const count = percentOf(value);
		const whole = Math.floor(count);
		const squares = Array.from({ length: whole }, (_, i) => square(i));
		if (count > whole) squares.push(square(whole, SIZE * (count - whole)));
		return squares.join('');
	});
</script>

<svg
	viewBox="0 0 100 100"
	fill="none"
	aria-hidden="true"
	class="block aspect-square w-full overflow-visible"
>
	<path d={all} class="stroke-chalk-axis" stroke-width="0.8" />
	<path d={filled} class="fill-sidebar-primary" />
</svg>
