<script lang="ts">
	// The chalkboard: what the student looks at (a problem, a picture), apart from what they press.
	import type { Snippet } from 'svelte';
	import { cn } from '#lib/utils.js';

	interface Props {
		children: Snippet;
		class?: string;
	}

	let { children, class: className }: Props = $props();
</script>

<div
	class={cn(
		'grid grid-cols-1 justify-items-center gap-3.5 rounded-card bg-board px-5 py-6 text-center text-2xl leading-tight font-medium tracking-tight text-balance text-chalk tabular short:gap-2 short:p-4 short:text-xl',
		className
	)}
>
	{@render children()}
</div>
