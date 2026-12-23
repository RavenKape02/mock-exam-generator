<script lang="ts">
	// A problem solved on the board, one line at a time. When a line is left out, an empty place waits
	// for it there and the student picks it from the answers; after Check it is written in.
	import { untrack } from 'svelte';
	import { LETTERS } from '#lib/learn/play.js';
	import type { SolveLine, SolvePlay, StepProps } from '#lib/learn/types.js';
	import Board from '../kit/Board.svelte';
	import OptionList from '../kit/OptionList.svelte';
	import Picture from '../kit/Picture.svelte';
	import Words from '../kit/Words.svelte';

	let { step, value = $bindable(), shown, grade }: StepProps<SolvePlay> = $props();

	const id = $props.id();
	// Only what comes after this moment is new: lines seen before, or a checked step, do not move.
	const { start, wasGraded } = untrack(() => ({ start: shown, wasGraded: grade !== null }));

	const given = $derived(step.ask === null ? step.lines : step.lines.slice(0, step.ask));
	const left = $derived(step.ask === null ? undefined : step.lines[step.ask]);
	/** The line to find, once every line before it is there */
	const next = $derived(shown >= given.length ? left : undefined);

	let list = $state<HTMLElement>();

	// The player scrolls down by all that a press added. When the answers come with the last line,
	// that can push the line itself off the screen, so it is brought back before anything is drawn.
	$effect(() => {
		if (shown <= start) return;
		const line = list?.children[shown - 1];
		const frame = requestAnimationFrame(() => line?.scrollIntoView({ block: 'nearest' }));
		return () => cancelAnimationFrame(frame);
	});
</script>

{#snippet written({ text, note }: SolveLine)}
	<span class="block text-base font-normal tracking-normal text-chalk-soft">
		<Words text={note} />
	</span>
	<Words {text} />
{/snippet}

<!-- One column that can shrink: with large text the picture is wider than a phone. -->
{#if step.picture}<Picture picture={step.picture} class="grid-cols-1" />{/if}
<Board>
	<p><Words text={step.problem} /></p>
	<!-- New lines are read out. The answer panel already speaks after Check, so this stays quiet then. -->
	<ol
		bind:this={list}
		aria-live={grade ? 'off' : 'polite'}
		class="grid w-full gap-3.5 *:scroll-my-5 short:gap-2"
	>
		{#each given.slice(0, shown) as line, i (i)}
			<li class={[i >= start && 'animate-rise']}>{@render written(line)}</li>
		{/each}
		{#if next}
			<!-- The answer already takes its room here, unseen, so Check moves nothing. So does every other
			     option, or a long answer would give itself away by the size of its place. -->
			<li
				class={[
					'grid items-center rounded-lg outline-2 outline-offset-4 outline-dashed *:col-start-1 *:row-start-1 short:outline-offset-2',
					grade ? 'outline-transparent' : 'outline-chalk-axis'
				]}
			>
				<span id="{id}-next" class={['text-lg text-chalk-soft', grade && 'invisible']}>
					What comes next?
				</span>
				{#each next.ask?.options as text, i (i)}
					<span class="invisible">{@render written({ text, note: next.note })}</span>
				{/each}
				<span class={[!grade && 'invisible', grade && !wasGraded && 'animate-rise']}>
					{@render written(next)}
				</span>
			</li>
		{/if}
	</ol>
</Board>
{#if next?.ask}
	<OptionList
		options={next.ask.options.map((text, i) => ({ label: LETTERS[i], text }))}
		value={typeof value === 'number' ? value : undefined}
		onpick={(i) => (value = i)}
		right={grade ? next.ask.answer : null}
		name={id}
		labelledby="{id}-next"
	/>
{/if}
