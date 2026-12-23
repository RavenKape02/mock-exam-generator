<script lang="ts">
	// A chalk check or cross, drawn in one stroke when it appears. The words beside it say the same.
	import { cn } from '#lib/utils.js';

	interface Props {
		kind: 'right' | 'wrong';
		class?: string;
	}

	let { kind, class: className }: Props = $props();
</script>

<svg
	viewBox="0 0 24 24"
	fill="none"
	stroke="currentColor"
	stroke-width="3.4"
	stroke-linecap="round"
	stroke-linejoin="round"
	aria-hidden="true"
	class={cn('size-7 flex-none', kind === 'right' ? 'text-success' : 'text-danger', className)}
>
	<path
		pathLength="1"
		class="animate-chalk [stroke-dasharray:1]"
		d={kind === 'right'
			? 'M4 13.2c2 1.4 3.4 3.3 4.7 5.6C11.2 12.5 14.7 8 20.5 4.6'
			: 'M6 6l12 12M18 6L6 18'}
	/>
</svg>
