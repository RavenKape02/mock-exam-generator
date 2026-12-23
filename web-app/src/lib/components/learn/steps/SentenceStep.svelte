<script lang="ts">
	// The reading coach: a text where the student taps the sentence that proves the answer. Every
	// sentence is a label around its words with a hidden radio button in it. A button would be a box
	// of its own; a label runs on in the line like any text.
	import type { LessonText, SentenceStep, StepProps } from '#lib/learn/types.js';
	import { cn } from '#lib/utils.js';
	import ChalkMark from '../ChalkMark.svelte';
	import Words from '../kit/Words.svelte';

	let {
		step,
		value = $bindable(),
		grade,
		headingId
	}: StepProps<SentenceStep & { passage: LessonText }> = $props();

	const id = $props.id();

	/** The paragraphs, each sentence with its number in the whole text */
	const paragraphs = $derived.by(() => {
		let n = 0;
		return step.passage.paragraphs.map((list) => list.map((text) => ({ text, i: n++ })));
	});

	const markOf = (i: number) =>
		!grade ? undefined : i === step.answer ? 'right' : i === value ? 'wrong' : undefined;
</script>

<div class="card-surface relative flex flex-col gap-3 p-4">
	{#if step.passage.title}
		<h3 class="text-lg leading-snug font-semibold"><Words text={step.passage.title} /></h3>
	{/if}
	<!-- Lines this far apart give each sentence its own room under a finger. -->
	<div
		role="radiogroup"
		aria-labelledby={headingId}
		class="flex flex-col gap-3 text-[1.0625rem] leading-[1.9]"
	>
		{#each paragraphs as sentences, p (p)}
			<p>
				{#each sentences as { text, i }, j (i)}
					{@const mark = markOf(i)}
					{j ? ' ' : ''}<label
						data-mark={mark}
						class={cn(
							// The see-through border fills the gap between two lines, so no tap falls in it.
							'-mx-0.5 touch-manipulation rounded-md border-y-[0.24em] border-transparent box-decoration-clone bg-clip-padding px-0.5 py-[0.1em] transition-colors duration-100 has-focus-visible:outline-2 has-focus-visible:outline-ring',
							!grade && 'cursor-pointer',
							mark === 'right'
								? 'bg-success-soft text-success underline decoration-2 underline-offset-[0.22em]'
								: mark === 'wrong'
									? 'bg-danger-soft text-danger'
									: i === value
										? 'bg-foreground text-background'
										: !grade && 'active:bg-track hover:pointer-fine:bg-muted'
						)}
						><input
							type="radio"
							class="sr-only"
							name={id}
							value={i}
							checked={i === value}
							disabled={grade !== null}
							onchange={() => (value = i)}
						/><Words {text} />{#if mark}&NoBreak;<ChalkMark
								kind={mark}
								class="inline size-[1.2em] align-[-0.2em]"
							/><span class="sr-only"
								>{mark === 'right' ? 'Right answer' : 'Your answer, wrong'}</span
							>{/if}</label
					>
				{/each}
			</p>
		{/each}
	</div>
</div>
