<script lang="ts">
	// A question with answers to pick from. A text to read, a picture and the board come first.
	import { LETTERS } from '#lib/learn/play.js';
	import type { LessonText, QuestionStep, StepProps } from '#lib/learn/types.js';
	import Board from '../kit/Board.svelte';
	import OptionList from '../kit/OptionList.svelte';
	import Picture from '../kit/Picture.svelte';
	import Words from '../kit/Words.svelte';

	let {
		step,
		value = $bindable(),
		grade,
		headingId
	}: StepProps<QuestionStep & { passage?: LessonText }> = $props();

	const id = $props.id();
</script>

{#if step.passage}
	<div class="card-surface flex flex-col gap-3 p-4 leading-relaxed">
		{#if step.passage.title}
			<h3 class="font-semibold"><Words text={step.passage.title} /></h3>
		{/if}
		{#each step.passage.paragraphs as sentences, i (i)}
			<p>
				{#each sentences as text, j (j)}{j ? ' ' : ''}<Words {text} />{/each}
			</p>
		{/each}
	</div>
{/if}
{#if step.picture}<Picture picture={step.picture} />{/if}
{#if step.board}
	<Board>
		{#each step.board as text, i (i)}
			<p><Words {text} /></p>
		{/each}
	</Board>
{/if}
<OptionList
	options={step.options.map((text, i) => ({ label: LETTERS[i], text }))}
	value={typeof value === 'number' ? value : undefined}
	onpick={(i) => (value = i)}
	right={grade ? step.answer : null}
	name={id}
	labelledby={headingId}
/>
