<script lang="ts">
	// A solved problem with one wrong line: the student picks that line. After Check the line as it
	// should be is written under it.
	import { untrack } from 'svelte';
	import type { MistakeStep, StepProps } from '#lib/learn/types.js';
	import Board from '../kit/Board.svelte';
	import OptionList from '../kit/OptionList.svelte';
	import Picture from '../kit/Picture.svelte';
	import Words from '../kit/Words.svelte';

	let { step, value = $bindable(), grade, headingId }: StepProps<MistakeStep> = $props();

	const id = $props.id();
	// Coming back to a checked step shows the fix, but it does not come in again.
	const wasGraded = untrack(() => grade !== null);
</script>

<!-- One column that can shrink: with large text the picture is wider than a phone. -->
{#if step.picture}<Picture picture={step.picture} class="grid-cols-1" />{/if}
{#if step.problem !== undefined}
	<Board><p><Words text={step.problem} /></p></Board>
{/if}
<div class="relative">
	<OptionList
		options={step.lines.map((_, i) => ({ label: String(i + 1) }))}
		value={typeof value === 'number' ? value : undefined}
		onpick={(i) => (value = i)}
		right={grade ? step.answer : null}
		name={id}
		labelledby={headingId}
	>
		{#snippet body(i)}
			<Words text={step.lines[i]} />
			{#if grade && i === step.answer}
				<span class={['mt-1 block font-semibold text-success', !wasGraded && 'animate-rise']}>
					{@render fix()}
				</span>
			{/if}
		{/snippet}
	</OptionList>
	<!-- The answer panel says which line is wrong and why, but not what it should be. -->
	<p role="status" class="sr-only">
		{#if grade && !wasGraded}{@render fix()}{/if}
	</p>
</div>

{#snippet fix()}Fix: <Words text={step.fix} />{/snippet}
