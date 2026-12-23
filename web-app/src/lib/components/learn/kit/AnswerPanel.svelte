<script lang="ts">
	// Slides over the bottom after Check: right or not, the answer, why, and Continue. Focus goes to
	// Continue, which is described by the text, so a screen reader reads it without a live region.
	import RichText from '#lib/components/exam/RichText.svelte';
	import type { Txt } from '#lib/learn/types.js';
	import ChalkMark from '../ChalkMark.svelte';
	import PressButton from './PressButton.svelte';
	import Words from './Words.svelte';

	interface Props {
		open: boolean;
		right: boolean;
		why: Txt;
		/** "The answer is B.", after a wrong answer */
		answer?: string;
		/** The last step: the button says "Finish" */
		last?: boolean;
		oncontinue: () => void;
		/** Its height in px, 0 while closed, so the page can leave that much room below */
		height?: number;
	}

	let {
		open,
		right,
		why,
		answer,
		last = false,
		oncontinue,
		height = $bindable()
	}: Props = $props();

	const id = $props.id();
	let button = $state<HTMLButtonElement>();

	// While it slides away it keeps what it said, though the page has already moved on.
	let said: { right: boolean; why: Txt; answer?: string; last: boolean } = {
		right: true,
		why: '',
		last: false
	};
	const view = $derived.by(() => {
		if (open) said = { right, why, answer, last };
		return said;
	});

	$effect(() => {
		if (open) button?.focus({ preventScroll: true });
	});

	// A double tap on Check lands its second tap here, and a held Enter keeps pressing: neither may
	// skip the answer.
	function onclick(event: MouseEvent) {
		if (open && event.detail < 2) oncontinue();
	}
	function onkeydown(event: KeyboardEvent) {
		if (event.repeat && event.key === 'Enter') event.preventDefault();
	}
</script>

<div
	bind:offsetHeight={height}
	inert={!open}
	class={[
		'panel fixed inset-x-0 bottom-0 z-40 max-h-[60dvh] flex-col rounded-t-3xl border-t-2 pb-[max(1rem,env(safe-area-inset-bottom))]',
		view.right ? 'border-success/30 bg-success-soft' : 'border-danger/30 bg-danger-soft',
		open && 'open'
	]}
>
	<!-- Long explanations scroll here. It takes focus so the keyboard can scroll it too. -->
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<div
		role="region"
		aria-label="Answer"
		tabindex="0"
		class="min-h-0 overflow-y-auto overscroll-contain rounded-t-3xl px-4 pt-4 pb-1.5 -outline-offset-4 short:pt-3"
	>
		<!-- The button is described by this, not by the region: a label would replace the words.
		     Both are as wide as the player above. -->
		<div id="{id}-text" class="mx-auto flex max-w-[36.75rem] flex-col gap-1 text-pretty">
			<p
				class={[
					'flex items-center gap-2 text-lg leading-snug font-semibold',
					view.right ? 'text-success' : 'text-danger'
				]}
			>
				{#key view}<ChalkMark kind={view.right ? 'right' : 'wrong'} />{/key}
				{view.right ? 'Right' : 'Not quite'}
			</p>
			{#if view.answer}<p class="font-semibold">{view.answer}</p>{/if}
			{#if typeof view.why === 'string'}
				<!-- A bank explanation: it has paragraphs and tables, which Words would lose. -->
				<RichText text={view.why} class="leading-relaxed" />
			{:else}
				<p class="leading-relaxed"><Words text={view.why} /></p>
			{/if}
		</div>
	</div>
	<div class="mx-auto w-full max-w-[38.75rem] flex-none px-4 pt-2">
		<PressButton
			bind:el={button}
			variant={view.right ? 'go' : 'danger'}
			aria-describedby="{id}-text"
			{onclick}
			{onkeydown}
		>
			{view.last ? 'Finish' : 'Continue'}
		</PressButton>
	</div>
</div>

<style>
	/* Gone from the page once it has slid away. `display`, not `visibility`: with reduced motion the
	   button would still count as hidden at the moment it takes focus. */
	.panel {
		display: none;
		transform: translateY(102%);
		transition:
			transform 120ms var(--ease-exit),
			display 120ms;
		transition-behavior: allow-discrete;
	}
	.panel.open {
		display: flex;
		transform: none;
		transition: transform 180ms var(--ease-out-quick);

		@starting-style {
			transform: translateY(102%);
		}
	}
</style>
