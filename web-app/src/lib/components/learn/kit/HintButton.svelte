<script lang="ts">
	// The button turns into the clue, and focus moves to it so it is read out.
	import Lightbulb from '@lucide/svelte/icons/lightbulb';
	import type { Txt } from '#lib/learn/types.js';
	import Words from './Words.svelte';

	interface Props {
		hint: Txt;
	}

	let { hint }: Props = $props();

	let open = $state(false);
</script>

{#if open}
	<p
		{@attach (node) => node.focus({ preventScroll: true })}
		tabindex="-1"
		class="flex animate-rise gap-2 py-2.5 leading-normal text-pretty outline-none"
	>
		<Lightbulb class="mt-0.5 size-5 flex-none text-brand-strong" aria-hidden="true" />
		<Words text={hint} class="min-w-0" />
	</p>
{:else}
	<button
		type="button"
		onclick={() => (open = true)}
		class="flex min-h-11 touch-manipulation items-center gap-2 justify-self-start rounded-full pr-3 font-semibold text-brand-strong select-none hover:underline hover:decoration-2"
	>
		<Lightbulb class="size-5 flex-none" aria-hidden="true" />Hint
	</button>
{/if}
