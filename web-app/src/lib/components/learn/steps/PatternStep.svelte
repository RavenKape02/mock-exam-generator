<script lang="ts">
	// The pattern trainer: a row or a square of pictures with one missing. With notes it is a walk, one
	// picture and what changed at a time; then the student picks the missing one.
	import { untrack } from 'svelte';
	import { LETTERS } from '#lib/learn/play.js';
	import type { PatternCell, PatternStep, StepProps } from '#lib/learn/types.js';
	import Board from '../kit/Board.svelte';
	import OptionList from '../kit/OptionList.svelte';
	import PatternFigure from '../kit/PatternFigure.svelte';
	import Words from '../kit/Words.svelte';

	let { step, value = $bindable(), shown, grade, headingId }: StepProps<PatternStep> = $props();

	const MISSING: PatternCell = { alt: 'Missing', text: '?' };

	const id = $props.id();
	// Only what comes after this moment is new, and moves in.
	const { start, wasGraded } = untrack(() => ({ start: shown, wasGraded: grade !== null }));

	/** Pictures on the board now: all of them when there is no walk */
	const visible = $derived(step.notes ? Math.min(shown, step.frames.length) : step.frames.length);
	/** Where the walk is */
	const last = $derived(visible - 1);
	const note = $derived(step.notes?.[last]);
	const ready = $derived(visible === step.frames.length);

	let list = $state<HTMLElement>();
	let words = $state<HTMLElement>();

	// The room of the pictures and the note is there from the start, so the player sees nothing new to
	// scroll to, and on the last press only the answers. Once it has scrolled, the new picture is
	// brought into view, then the note, which wins when not both fit.
	$effect(() => {
		if (!step.notes || shown <= start) return;
		const picture = list?.children[last];
		const frame = requestAnimationFrame(() => {
			for (const el of [picture, words]) el?.scrollIntoView({ block: 'nearest' });
		});
		return () => cancelAnimationFrame(frame);
	});
</script>

{#if step.frames.length}
	<!-- On a phone held sideways a square and its note do not fit under each other. -->
	<div
		class={[
			'grid grid-cols-1 gap-4 short:gap-3',
			step.notes &&
				step.columns < step.frames.length &&
				'short:sm:grid-cols-[auto_minmax(0,1fr)] short:sm:items-center short:sm:gap-5'
		]}
	>
		<!-- In px: with large text the pictures would only lose room to wider gaps. -->
		<Board class="px-[12px] py-[16px] short:p-[12px]">
			<ol
				bind:this={list}
				aria-label={step.columns < step.frames.length
					? `Pattern, ${step.columns} in each row`
					: 'Pattern'}
				style:grid-template-columns="repeat({step.columns}, minmax(0, var(--cell)))"
				class="grid w-full justify-center gap-[6px] [--cell:80px] *:scroll-my-3 short:gap-[4px] short:[--cell:64px]"
			>
				{#each step.frames as cell, i (i)}
					{@const missing = cell === null && i < visible && !grade}
					<!-- Places still to come are empty, so nothing moves when a picture appears. -->
					<li
						aria-hidden={i >= visible || undefined}
						class={[
							'grid aspect-square place-items-center rounded-md border-2',
							missing ? 'border-dashed border-chalk-axis' : 'border-chalk-line'
						]}
					>
						{#if i < visible}
							<PatternFigure
								cell={cell ?? (grade ? step.options[step.answer] : MISSING)}
								class="p-[6%] {(cell ? step.notes && i >= start : grade && !wasGraded)
									? 'animate-rise'
									: ''}"
							/>
						{/if}
					</li>
				{/each}
			</ol>
		</Board>
		{#if note !== undefined}
			<!-- One note at a time, in the room of two lines, so what is below it stays where it is. -->
			<p
				bind:this={words}
				role="status"
				class={[
					'relative scroll-my-3 text-lg leading-normal text-pretty short:text-base',
					!ready && 'min-h-[3em]'
				]}
			>
				{#if last >= start}<span class="sr-only">{step.frames[last]?.alt ?? MISSING.alt}.</span
					>{/if}
				{#key last}<Words text={note} class="block {last >= start ? 'animate-rise' : ''}" />{/key}
			</p>
		{/if}
	</div>
{/if}
{#if ready}
	<OptionList
		options={step.options.map((_, i) => ({ label: LETTERS[i] }))}
		value={typeof value === 'number' ? value : undefined}
		onpick={(i) => (value = i)}
		right={grade ? step.answer : null}
		name={id}
		labelledby={headingId}
		columns={2}
	>
		{#snippet body(i)}
			<PatternFigure cell={step.options[i]} class="mx-auto max-w-24 short:max-w-20" />
		{/snippet}
	</OptionList>
{/if}
