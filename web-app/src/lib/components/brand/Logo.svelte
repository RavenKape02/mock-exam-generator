<script lang="ts">
	import { cn } from '#lib/utils.js';

	interface Props {
		/** Show the "Oplan Aral" wordmark next to the mark */
		wordmark?: boolean;
		size?: number;
		class?: string;
	}

	let { wordmark = false, size = 36, class: className }: Props = $props();
	const PETALS = [0, 45, 90, 135, 180, 225, 270, 315];
</script>

<!-- The mark is the brand Bloom: eight white petals around a chalk-yellow centre, like a shaded
     answer bubble. src/lib/assets/favicon.svg and static/ icons are the same drawing. -->
<span class={cn('inline-flex items-center gap-2.5', className)}>
	<svg
		width={size}
		height={size}
		viewBox="0 0 40 40"
		aria-hidden={wordmark ? 'true' : undefined}
		role={wordmark ? undefined : 'img'}
		aria-label={wordmark ? undefined : 'Oplan Aral'}
		class="shrink-0"
	>
		<rect width="40" height="40" rx="11" fill="#1f8a5b" />
		<g fill="#fff">
			{#each PETALS as angle (angle)}
				<ellipse cx="20" cy="11.2" rx="3.4" ry="6.2" transform="rotate({angle} 20 20)" />
			{/each}
		</g>
		<circle cx="20" cy="20" r="4.4" fill="#f2d06b" stroke="#1f8a5b" stroke-width="1.6" />
	</svg>
	{#if wordmark}
		<span class="text-[1.05rem] font-semibold tracking-[-0.02em] text-foreground">Oplan Aral</span>
	{/if}
</span>
