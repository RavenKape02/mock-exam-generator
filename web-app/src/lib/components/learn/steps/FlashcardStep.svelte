<script lang="ts">
	// A card to remember: turn it over, then say if you knew it. It is not graded. "Again" brings it
	// back at the end of the set.
	import { tick } from 'svelte';
	import type { FlashcardStep, StepProps } from '#lib/learn/types.js';
	import PressButton from '../kit/PressButton.svelte';
	import Words from '../kit/Words.svelte';

	let { step, onself }: StepProps<FlashcardStep> = $props();

	let open = $state(false);
	/** Turned over at least once, so the student has seen the answer */
	let seen = $state(false);
	let rating = $state<HTMLElement>();
	let answer = $state<HTMLElement>();

	async function flip(event: MouseEvent) {
		// The second tap of a double tap on the step before may not turn a card nobody has read.
		if (event.detail > 1 && !seen) return;
		open = !open;
		if (seen) return;
		seen = true;
		await tick();
		// The buttons come into view, but a long answer is read first: its first line stays on screen.
		rating?.scrollIntoView({ block: 'nearest' });
		answer?.scrollIntoView({ block: 'nearest' });
	}

	/** Enter held down would turn the card over and over. */
	function onkeydown(event: KeyboardEvent) {
		if (event.repeat && event.key === 'Enter') event.preventDefault();
	}

	// On a short screen the buttons can come up under the finger: the second tap of a double tap may
	// not rate the card.
	const rate = (gotIt: boolean) => (event: MouseEvent) => {
		if (event.detail < 2) onself?.(gotIt);
	};
</script>

<!-- Both sides lie in one grid cell, so the card is as tall as the longer one. -->
<button
	type="button"
	aria-expanded={open}
	onclick={flip}
	{onkeydown}
	class="block w-full touch-manipulation rounded-card text-center text-[1.375rem] leading-snug font-semibold text-balance select-none perspective-[900px]"
>
	<span
		class={[
			'grid min-h-55 grid-cols-1 transition-transform duration-200 ease-out-quick transform-3d *:col-start-1 *:row-start-1 *:grid *:content-center *:gap-2 *:rounded-card *:p-5 *:backface-hidden short:min-h-42 short:*:p-4',
			open && 'rotate-y-180'
		]}
	>
		<span aria-hidden={open} class="border-2 border-chalk-line bg-board text-chalk">
			<Words text={step.front} />
			<span class="text-base font-normal text-chalk-soft">Tap to flip</span>
		</span>
		<span aria-hidden={!open} class="rotate-y-180 border-2 border-key-edge bg-card">
			<span class="relative">
				<!-- The place of the first line. The whole answer can be taller than the screen. -->
				<span bind:this={answer} class="absolute top-0 h-[1lh] w-px scroll-mt-6"></span>
				<Words text={step.back} />
			</span>
			{#if step.note !== undefined}
				<Words text={step.note} class="text-base font-normal text-muted-foreground" />
			{/if}
		</span>
	</span>
</button>

<div class="relative">
	<!-- The side that is up now: not every screen reader says a button's words again when they change. -->
	<p role="status" class="sr-only">
		{#if open}
			<Words text={step.back} />
			{#if step.note !== undefined}<Words text={step.note} />{/if}
		{:else if seen}
			<Words text={step.front} />
		{/if}
	</p>
	{#if seen}
		<div
			bind:this={rating}
			class="grid animate-rise grid-cols-[repeat(auto-fit,minmax(min(100%,8rem),1fr))] gap-2.5"
		>
			<PressButton variant="plain" class="font-semibold" onclick={rate(false)}>Again</PressButton>
			<PressButton onclick={rate(true)}>Got it</PressButton>
		</div>
	{/if}
</div>
