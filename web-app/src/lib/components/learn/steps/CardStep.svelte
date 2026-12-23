<script lang="ts">
	// Something to read: a picture, a few sentences, and what to look at on the board.
	import type { CardStep, StepProps } from '#lib/learn/types.js';
	import Board from '../kit/Board.svelte';
	import Picture from '../kit/Picture.svelte';
	import Words from '../kit/Words.svelte';

	let { step }: StepProps<CardStep> = $props();
</script>

{#if step.picture}<Picture picture={step.picture} />{/if}
<div class="flex flex-col gap-3 text-lg leading-normal text-pretty short:text-base">
	{#each step.body as text, i (i)}
		<p><Words {text} /></p>
	{/each}
</div>
{#if step.board}
	<Board>
		{#each step.board as text, i (i)}
			<p><Words {text} /></p>
		{/each}
	</Board>
{/if}
