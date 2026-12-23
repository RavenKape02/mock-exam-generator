<script lang="ts">
	// The chalkboard beside today's tasks: study days as tally marks, and the days left to the exam.
	import type { LearnHome } from '#lib/api/learn.js';
	import Tally from '#lib/components/learn/Tally.svelte';
	import { cn } from '#lib/utils.js';

	interface Props {
		home: LearnHome;
		/** "Change" or "Add your exam date" was pressed */
		ondate: () => void;
		class?: string;
	}

	let { home, ondate, class: className }: Props = $props();

	const days = $derived(home.streak.days);
	const left = $derived(home.daysLeft);

	const link =
		'min-h-11 touch-manipulation text-left text-sm font-medium underline decoration-chalk-axis underline-offset-4 transition-colors duration-150 hover:decoration-chalk focus-visible:outline-chalk';
</script>

<section
	class={cn(
		'flex flex-col justify-between gap-4 rounded-card bg-board px-4 pt-4 pb-2 text-chalk shadow-card sm:px-[18px] sm:pt-[18px]',
		className
	)}
	aria-label="Study days and exam date"
>
	<!-- With large text the words go under the tally. -->
	<div class="flex flex-1 flex-wrap content-center items-center gap-x-5 gap-y-3">
		<!-- The screen's one chalk-yellow mark is the newest stroke. -->
		<Tally count={days} fresh class="h-16 flex-none lg:h-20" />
		<div class="min-w-0 flex-1 basis-32">
			{#if days}
				<p class="text-xl leading-tight font-semibold tracking-[-0.02em] tabular">
					{days}
					{days === 1 ? 'day' : 'days'} of study
				</p>
			{/if}
			<p class={days ? 'mt-1 text-sm text-chalk-soft' : 'text-lg leading-snug font-medium'}>
				{#if home.streak.todayDone}
					Today is on the board.
				{:else if days}
					Finish one task to add today.
				{:else}
					Finish one task to add your first mark.
				{/if}
			</p>
		</div>
	</div>
	<div
		class="flex flex-wrap items-center justify-between gap-x-4 border-t border-chalk-line pt-2 text-sm"
	>
		{#if left !== null}
			<p class="tabular">
				{left ? `${left} ${left === 1 ? 'day' : 'days'} to your exam` : 'Your exam is today'}
			</p>
		{/if}
		<!-- One button for both, so it is still there when the form gives the focus back. -->
		<button type="button" onclick={ondate} class={link}>
			{#if left === null}
				Add your exam date
			{:else}
				Change <span class="sr-only">your exam date</span>
			{/if}
		</button>
	</div>
</section>
