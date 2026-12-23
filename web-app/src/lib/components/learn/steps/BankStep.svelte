<script lang="ts">
	// A question from the bank, as in Quick 5 and Daily review: its passage, the questions it builds
	// on with their answers, then the question itself.
	import RichText from '#lib/components/exam/RichText.svelte';
	import QuestionStem from '#lib/components/exam/QuestionStem.svelte';
	import { passageParts, questionLang } from '#lib/components/exam/exam.js';
	import { creditFor } from '#lib/data/sources.js';
	import type { BankStep, StepProps } from '#lib/learn/types.js';
	import OptionList from '../kit/OptionList.svelte';

	let { step, value = $bindable(), grade, headingId }: StepProps<BankStep> = $props();

	const id = $props.id();
	const question = $derived(step.question);
	const lang = $derived(questionLang(question));
	const credit = $derived(grade ? creditFor(question.source, step.level) : null);
	/** -1 becomes undefined: nothing chosen yet */
	const picked = $derived(question.options.findIndex((o) => o.label === value));
</script>

{#each step.passages as passage (passage.id)}
	{@const { title, body } = passageParts(passage)}
	<details open class="card-surface group px-4">
		<summary
			class="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 rounded-xl py-2 font-semibold [&::-webkit-details-marker]:hidden"
		>
			<span class="min-w-0">{title ?? 'Reading passage'}</span>
			<span class="flex-none text-sm font-medium text-muted-foreground group-open:hidden">Show</span
			>
			<span class="hidden flex-none text-sm font-medium text-muted-foreground group-open:inline">
				Hide
			</span>
		</summary>
		<RichText text={body} class="pt-1 pb-4 leading-relaxed text-pretty" />
	</details>
{/each}

{#if question.before.length}
	<section aria-labelledby="{id}-before" class="card-surface flex flex-col gap-4 p-4">
		<h3 id="{id}-before" class="text-sm font-semibold">
			{question.before.length === 1
				? 'Question this one builds on'
				: 'Questions this one builds on'}
		</h3>
		{#each question.before as parent (parent.id)}
			{@const answer = parent.options.find((o) => o.label === parent.key)}
			<div class="flex flex-col gap-3">
				<QuestionStem question={parent} />
				<p class="font-semibold text-success">
					Answer: {parent.key}{#if answer?.text}. <RichText
							text={answer.text}
							lang={questionLang(parent)}
							inline
						/>{/if}
				</p>
			</div>
		{/each}
	</section>
{/if}

<QuestionStem {question} id="{id}-stem" priority />
<!-- The list is named by the heading ("Question 3 of 12"), so the group around it says the question -->
<div role="group" aria-labelledby="{id}-stem">
	<OptionList
		options={question.options.map(({ label, text }) => ({ label, bank: text, lang }))}
		value={picked < 0 ? undefined : picked}
		onpick={(i) => (value = question.options[i].label)}
		right={grade ? question.options.findIndex((o) => o.label === question.key) : null}
		name={id}
		labelledby={headingId}
	/>
</div>
{#if credit}<p class="text-xs text-muted-foreground">Source: {credit}</p>{/if}
