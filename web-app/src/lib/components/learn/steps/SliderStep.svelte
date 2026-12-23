<script lang="ts">
	// Move and see: a slider changes a drawing, and the student moves it until it reaches the goal in
	// the heading. The sentence under the drawing says what it shows, and it is the student's answer.
	import { untrack } from 'svelte';
	import Minus from '@lucide/svelte/icons/minus';
	import Plus from '@lucide/svelte/icons/plus';
	import { readout } from '#lib/learn/scenes.js';
	import type { SliderStep, StepProps } from '#lib/learn/types.js';
	import { cn } from '#lib/utils.js';
	import ChalkMark from '../ChalkMark.svelte';
	import Board from '../kit/Board.svelte';
	import PressButton from '../kit/PressButton.svelte';
	import { loadScene, type SceneComponent } from '../scenes/load.js';

	let { step, value = $bindable(), grade, headingId }: StepProps<SliderStep> = $props();

	const id = $props.id();
	// Coming back to a checked step shows the mark but does not shake it again.
	const wasGraded = untrack(() => grade !== null);

	let slider = $state<HTMLInputElement>();
	/** What a screen reader says after − or +. The slider itself says its own value. */
	let news = $state('');

	/** There is no answer until the student moves the slider, so Check stays off until then. */
	const at = $derived(typeof value === 'number' ? value : step.start);
	const words = $derived(readout(step.scene, at, step.params ?? {}));
	/** The scene keeps one scale for the whole slider, so it never jumps under the finger. */
	const params = $derived({
		...step.params,
		min: step.min,
		max: step.max,
		step: step.step
	});

	/** The longest sentence of the slider holds the room: a second line must not push the slider away
	    from the finger. */
	const longest = $derived.by(() => {
		const { scene, min, max } = step;
		const stops = Math.min(Math.round((max - min) / step.step), 360);
		let text = '';
		for (let i = 0; i <= stops; i++) {
			const next = readout(scene, min + ((max - min) * i) / stops, step.params ?? {});
			if (next.length > text.length) text = next;
		}
		return text;
	});

	/** A line never ends between a word and its number: "right / 11". A long word may let go of its
	    number, or with large text the two are wider than a small phone. */
	const unbroken = (text: string) => text.replace(/\b([a-z]{1,8}) (?=[−\d])/gi, '$1\u00a0');

	let Scene = $state.raw<SceneComponent | null>(null);
	let failed = $state(false);
	$effect(() => {
		let gone = false;
		loadScene(step.scene).then(
			(scene) => {
				if (!gone) Scene = scene;
			},
			() => {
				if (!gone) failed = true;
			}
		);
		return () => (gone = true);
	});

	/** One exact step. The browser does the sum, so 0.1 and 0.2 make 0.3, and it stops at the ends. */
	function nudge(way: 1 | -1) {
		if (!slider) return;
		if (way > 0) slider.stepUp();
		else slider.stepDown();
		value = slider.valueAsNumber;
		news = words;
	}
</script>

<div
	role="group"
	aria-labelledby={headingId}
	class="grid grid-cols-1 gap-3 short:gap-2 short:sm:grid-cols-[auto_minmax(0,1fr)] short:sm:items-center short:sm:gap-5"
>
	{#if !failed}
		<!-- One column that can shrink: with large text the drawing is wider than a phone. -->
		<Board class="grid-cols-1 py-4 short:py-2 short:sm:p-3">
			<div class="aspect-square w-64 max-w-full short:w-44 short:sm:w-40">
				{#if Scene}<Scene value={at} {params} />{/if}
			</div>
		</Board>
	{/if}

	<div class="@container grid min-w-0 grid-cols-1 gap-1">
		<div
			data-mark={grade ? (grade.right ? 'right' : 'wrong') : undefined}
			class={cn(
				// Never a number on two lines: with large text the mark goes under the words, which then
				// have the whole row. The longest word has to fit the smallest phone.
				'flex items-center gap-2 rounded-[1.125rem] border-2 px-3 py-1.5 text-center text-[length:min(1.125rem,10vw)] leading-snug font-semibold wrap-normal tabular transition-colors duration-100 @max-[14rem]:flex-col @max-[14rem]:gap-1 short:py-1',
				!grade
					? 'border-transparent'
					: grade.right
						? 'border-success bg-success-soft'
						: 'border-danger bg-danger-soft',
				grade && !grade.right && !wasGraded && 'animate-shake'
			)}
		>
			<span
				class="grid min-w-0 flex-1 grid-cols-1 items-center text-balance @max-[14rem]:w-full [&>*]:[grid-area:1/1]"
			>
				<span class="invisible" aria-hidden="true">{unbroken(longest)}</span>
				<span>{unbroken(words)}</span>
			</span>
			{#if grade}
				<ChalkMark kind={grade.right ? 'right' : 'wrong'} />
				<span class="sr-only">{grade.right ? 'Right answer' : 'Your answer, wrong'}</span>
			{/if}
		</div>

		<!-- With large text on a phone the slider takes a row of its own, above the buttons. -->
		<div class="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3">
			<label
				for="{id}-slider"
				class="order-first col-span-3 text-center text-sm text-muted-foreground"
			>
				{step.label}
			</label>
			{@render nudger(-1)}
			<input
				bind:this={slider}
				id="{id}-slider"
				type="range"
				min={step.min}
				max={step.max}
				step={step.step}
				value={at}
				disabled={grade !== null}
				aria-valuetext={words}
				class="@max-[14rem]:order-first @max-[14rem]:col-span-3"
				oninput={(event) => {
					value = event.currentTarget.valueAsNumber;
					news = '';
				}}
			/>
			{@render nudger(1)}
		</div>
		<p role="status" class="sr-only">{news}</p>
	</div>
</div>

{#snippet nudger(way: 1 | -1)}
	{@const Icon = way > 0 ? Plus : Minus}
	<PressButton
		variant="plain"
		aria-label={way > 0 ? 'More' : 'Less'}
		aria-describedby="{id}-slider"
		off={grade !== null || (way > 0 ? at >= step.max : at <= step.min)}
		onclick={() => nudge(way)}
		class={cn('min-h-13 w-13 [&>.key-face]:px-0', way > 0 && 'col-start-3')}
	>
		<Icon class="size-5 flex-none" aria-hidden="true" />
	</PressButton>
{/snippet}

<style>
	/* The browser's own slider with our track and thumb. 44px tall, so a finger finds it. */
	input {
		--rail: color-mix(in oklab, var(--muted-foreground) 80%, var(--background));
		appearance: none;
		width: 100%;
		height: 2.75rem;
		margin: 0;
		border-radius: 999px;
		background: transparent;
		cursor: pointer;
		touch-action: pan-y;
		-webkit-tap-highlight-color: transparent;
	}
	input:disabled {
		cursor: default;
	}
	@media (forced-colors: active) {
		input {
			--rail: CanvasText;
		}
	}
	/* One rule for each browser: a selector it does not know would make it drop a shared one. */
	input::-webkit-slider-runnable-track {
		height: 0.375rem;
		border-radius: 999px;
		background: var(--rail);
	}
	input::-moz-range-track {
		height: 0.375rem;
		border-radius: 999px;
		background: var(--rail);
	}
	input::-webkit-slider-thumb {
		appearance: none;
		width: 2rem;
		height: 2rem;
		margin-top: -0.8125rem;
		border: 0.25rem solid var(--card);
		border-radius: 50%;
		background: var(--press);
		box-shadow: var(--shadow-lift);
	}
	input::-moz-range-thumb {
		box-sizing: border-box;
		width: 2rem;
		height: 2rem;
		border: 0.25rem solid var(--card);
		border-radius: 50%;
		background: var(--press);
		box-shadow: var(--shadow-lift);
	}
</style>
