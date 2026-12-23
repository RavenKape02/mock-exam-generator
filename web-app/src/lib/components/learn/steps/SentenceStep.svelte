<script lang="ts">
	// The reading coach: a text where the student taps the sentence that proves the answer. Every
	// sentence is a label around its words with a hidden radio button in it. A button would be a box
	// of its own; a label runs on in the line like any text.
	import { on } from 'svelte/events';
	import type { LessonText, SentenceStep, StepProps } from '#lib/learn/types.js';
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

	let tapping = false;
	/** Focus came by keyboard. A browser would also draw the ring when `pick` moves focus. */
	let ring = $state(false);

	/** The radio sits at the start of its sentence, which can be off the screen. Left alone, the
	    browser scrolls there, and the text moves away under the finger. Only for taps: the keys go
	    to the radio itself. */
	const pick = (label: HTMLLabelElement) =>
		on(label, 'click', (event) => {
			const radio = label.control;
			// Marking some words with the mouse is not a choice: the browser leaves that one alone.
			if (!radio || event.target === radio || getSelection()?.type === 'Range') return;
			event.preventDefault();
			tapping = true;
			radio.focus({ preventScroll: true });
			tapping = false;
			radio.click();
		});

	/** With the keyboard the browser only brings the radio into view, not the sentence after it. */
	function showSentence(event: FocusEvent & { currentTarget: HTMLInputElement }) {
		ring = !tapping;
		if (ring) event.currentTarget.labels?.[0].scrollIntoView({ block: 'nearest' });
	}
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
						{@attach pick}
						data-mark={mark}
						class={[
							// The see-through border fills the gap between two lines, so no tap falls in it.
							'-mx-0.5 touch-manipulation scroll-my-2 rounded-md border-y-[0.24em] border-transparent box-decoration-clone bg-clip-padding px-0.5 py-[0.1em] transition-colors duration-100 forced-colors:border-[Canvas]',
							ring &&
								'has-focus-visible:outline-2 has-focus-visible:outline-ring forced-colors:has-focus-visible:outline-[CanvasText]',
							!grade && 'cursor-pointer',
							mark === 'right'
								? // A formula is a box of its own, which the line under the words would leave out.
									'bg-success-soft text-success underline decoration-2 underline-offset-[0.22em] [&_.inline-block]:underline [&_.inline-block]:decoration-2'
								: mark === 'wrong'
									? 'bg-danger-soft text-danger'
									: i === value
										? // Forced colours would take the fill away, and with it the only sign of the choice.
											'bg-foreground text-background forced-colors:bg-[Highlight] forced-colors:text-[HighlightText] forced-colors:forced-color-adjust-none'
										: !grade && 'active:bg-track hover:pointer-fine:bg-muted'
						]}
						><input
							type="radio"
							class="sr-only"
							name={id}
							value={i}
							checked={i === value}
							disabled={grade !== null}
							onfocus={showSentence}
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
