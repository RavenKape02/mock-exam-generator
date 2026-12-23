<script lang="ts">
	// The small reward at the end: today's tally mark, then how many answers were right. The one
	// place in Learn that moves for longer than 200ms; a tap or a key shows the end at once.
	import Tally from '../Tally.svelte';
	import Board from './Board.svelte';

	interface Props {
		right: number;
		asked: number;
		/** Study days, today's included. null when it is not known */
		days: number | null;
	}

	let { right, asked, days }: Props = $props();

	let root: HTMLElement;

	const part = $derived(asked ? Math.min(right / asked, 1) : 0);

	function skip() {
		root.getAnimations({ subtree: true }).forEach((animation) => animation.finish());
	}
</script>

<svelte:window onpointerdown={skip} onkeydown={skip} />

<div bind:this={root} class="grid w-full justify-items-center gap-6 short:gap-4">
	{#if days}
		<Board class="w-full">
			<Tally count={days} fresh class="short:h-16" />
			<p>{days} {days === 1 ? 'day' : 'days'} of study</p>
		</Board>
	{/if}
	{#if asked}
		<div class="flex items-center gap-4">
			<svg
				viewBox="0 0 84 84"
				fill="none"
				stroke-width="10"
				stroke-linecap="round"
				aria-hidden="true"
				class="size-20 flex-none -rotate-90 short:size-16"
			>
				<circle cx="42" cy="42" r="36" class="stroke-track" />
				{#if part}
					<circle
						cx="42"
						cy="42"
						r="36"
						pathLength="1"
						stroke-dasharray="{part} 2"
						style:--part={part}
						class="stroke-press ring"
					/>
				{/if}
			</svg>
			<p class="text-lg font-semibold tabular">{right} of {asked} right</p>
		</div>
	{/if}
</div>

<style>
	.ring {
		animation: ring 400ms var(--ease-out-quick);
	}
	@keyframes ring {
		from {
			stroke-dashoffset: var(--part);
		}
	}
	div :global(.tally-new) {
		stroke-dasharray: 1;
		animation: var(--animate-chalk);
		animation-duration: 260ms;
		animation-delay: 200ms;
	}
</style>
