<script lang="ts">
	// The strip of chalkboard under today's tasks: study days as tally marks, and the days left to the
	// exam.
	import type { LearnHome } from '#lib/api/learn.js';
	import Tally from '#lib/components/learn/Tally.svelte';

	interface Props {
		home: LearnHome;
		/** "Change" or "Add exam date" was pressed */
		ondate: () => void;
	}

	let { home, ondate }: Props = $props();

	const days = $derived(home.streak.days);
	const left = $derived(home.daysLeft);
</script>

<section
	class="flex flex-wrap items-center gap-x-4 rounded-card bg-board px-4 py-1.5 text-sm text-chalk shadow-card"
	aria-label="Study days and exam date"
>
	<p class="flex min-w-0 flex-auto items-center gap-2.5 py-1 font-medium tabular">
		<!-- The screen's one chalk-yellow mark is the newest stroke. -->
		<Tally count={days} fresh class="h-6 flex-none" />
		{#if days}
			{days}
			{days === 1 ? 'day' : 'days'} of study
		{:else}
			Finish a task to add a mark
		{/if}
	</p>
	<p class="flex flex-wrap items-center gap-x-2.5 text-chalk-soft tabular">
		{#if left !== null}
			{left ? `${left} ${left === 1 ? 'day' : 'days'} to your exam` : 'Your exam is today'}
		{/if}
		<!-- One button for both, so it is still there when the form gives the focus back. -->
		<button
			type="button"
			onclick={ondate}
			class="min-h-11 touch-manipulation text-left font-medium text-chalk underline decoration-chalk-axis underline-offset-4 transition-colors duration-150 hover:decoration-chalk focus-visible:outline-chalk pointer-fine:min-h-8"
		>
			{#if left === null}
				Add exam date
			{:else}
				Change <span class="sr-only">your exam date</span>
			{/if}
		</button>
	</p>
</section>
