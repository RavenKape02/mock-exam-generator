<script lang="ts">
	// The lesson player: one step on screen at a time, a Check button, and the answer at once. A
	// lesson, a Quick 5 and a Daily review are all a list of steps here.
	//
	// It draws the heading, hint, buttons, answer panel and progress; a step draws only its body. It
	// knows nothing of the network: the page loads the run, calls `preloadSteps` first, and saves
	// what the callbacks hand it.
	import { tick, untrack, type Snippet } from 'svelte';
	import ArrowLeft from '@lucide/svelte/icons/arrow-left';
	import X from '@lucide/svelte/icons/x';
	import type { QuickSize } from '#lib/api/learn.js';
	import { buzz as vibrate } from '#lib/learn/buzz.js';
	import {
		footerFor,
		gradeStep,
		isGraded,
		isReady,
		revealCount,
		startShown
	} from '#lib/learn/play.js';
	import type { Grade, LessonPlace, PlayRun, PlayStep, StepValue, Txt } from '#lib/learn/types.js';
	import { cn } from '#lib/utils.js';
	import AnswerPanel from './kit/AnswerPanel.svelte';
	import HintButton from './kit/HintButton.svelte';
	import PressButton from './kit/PressButton.svelte';
	import StepProgress from './kit/StepProgress.svelte';
	import Words from './kit/Words.svelte';
	import { loadedFinish, loadedStep } from './steps/load.js';

	interface Props {
		/** Read once: the page renders a fresh player for another run. */
		run: PlayRun;
		/** For the finish screen; null while it is not known */
		streak: { days: number; todayDone: boolean } | null;
		/** For the finish screen of a lesson: the Quick 5 its topic can give, null for none */
		quick?: QuickSize | null;
		/** Buzz on Check */
		buzz: boolean;
		/** Where the X and "Back to Learn" go */
		exitHref: string;
		/** A quiet line under the top bar, e.g. that the log-in ended */
		notice?: Snippet;
		onanswer: (step: PlayStep, value: StepValue, grade: Grade) => void;
		onplace?: (place: LessonPlace) => void;
		onfinish: () => void;
	}

	let { run, streak, quick, buzz, exitHref, notice, onanswer, onplace, onfinish }: Props = $props();

	/**
	 * One position in the queue. An "Again" card has one for each time it comes up. Raw state, so an
	 * answer is saved as it is: `$state.snapshot` would add to the file every page loads.
	 */
	class Mark {
		value = $state.raw<StepValue>();
		grade = $state.raw<Grade | null>(null);
		/** Visible lines or frames */
		shown = $state(0);

		constructor(step: PlayStep, passed = false, value?: StepValue) {
			if (value !== undefined && isGraded(step) && isReady(step, value)) {
				this.value = value;
				this.grade = gradeStep(step, value);
			}
			this.shown = passed || this.grade ? revealCount(step) : startShown(step);
		}
	}

	const id = $props.id();
	const { steps, place, before = { asked: 0, right: 0 } } = untrack(() => run);

	/** Positions before `passed` were gone through already, so they show everything. */
	const marksFor = (order: PlayStep[], done: LessonPlace['done'], passed: number) =>
		order.map((step, i) => new Mark(step, i < passed, done[i]?.value));
	/** The steps to go through. It grows when a flashcard is asked again. */
	function queueOf(saved: LessonPlace | undefined): PlayStep[] {
		return saved
			? saved.order.flatMap((stepId) => steps.find((step) => step.id === stepId) ?? [])
			: steps;
	}

	let queue = $state.raw(queueOf(place));
	let at = $state(place?.at ?? 0);
	/** The furthest position opened: Back does not lower it. */
	let reached = $state(
		Math.max(0, place?.at ?? 0, ...Object.keys(place?.done ?? {}).map((i) => Number(i)))
	);
	let marks = $state.raw(untrack(() => marksFor(queue, place?.done ?? {}, reached)));
	/** Counts "Start over", so that a fresh start on the same position also gets a fresh step. */
	let round = $state(0);
	let direction = $state<'next' | 'prev'>('next');
	/** Opened with some of the lesson done, and still on that first screen */
	let resumed = $state(untrack(() => reached > 0 || marks.some((m) => m.grade)));
	let panelOpen = $state(false);
	let panelHeight = $state(0);
	let footerHeight = $state(0);
	let main = $state<HTMLElement>();

	const step = $derived<PlayStep | undefined>(queue[at]);
	const mark = $derived<Mark | undefined>(marks[at]);
	const last = $derived(at === queue.length - 1);
	const footer = $derived.by(() => {
		if (!step || !mark) return null;
		const next = footerFor(step, mark.value, mark.shown, mark.grade !== null);
		// A flashcard brings its own buttons, but one gone through already needs no flip to go on.
		if (next.action === 'none') {
			return at < reached ? { label: 'Continue', action: 'next' as const, ready: true } : null;
		}
		return next.action === 'next' && last ? { ...next, label: 'Finish' } : next;
	});
	/** The panel takes a plain string for a bank explanation, which can hold paragraphs and tables. */
	const why = $derived.by<Txt>(() => {
		const said = mark?.grade?.why ?? '';
		return step?.type === 'bank' || typeof said !== 'string' ? said : [said];
	});
	const results = $derived(marks.flatMap((m) => (m.grade ? [m.grade.right] : [])));

	// How much is done, with what was answered before this visit. "Again" makes the queue longer,
	// but the bar never goes back.
	const partDone = (position: number) =>
		(before.asked + position) / Math.max(1, before.asked + queue.length);
	let progress = $state(untrack(() => partDone(marks[reached]?.grade ? reached + 1 : reached)));
	const advance = (position: number) => (progress = Math.max(progress, partDone(position)));

	/** How far the open panel reaches above the bottom of the scrolling part. */
	const covered = $derived(panelOpen ? Math.max(0, panelHeight - footerHeight) + 16 : 0);

	// The marked rows stay in view above the panel; the student's own row wins when not both fit.
	$effect(() => {
		if (!panelOpen || !panelHeight) return;
		for (const kind of ['right', 'wrong']) {
			main?.querySelector(`[data-mark="${kind}"]`)?.scrollIntoView({ block: 'nearest' });
		}
	});

	// The next question's figure is fetched while the student works on this one. Not a normal
	// import: that file comes with everything a bank question needs, which a lesson does not.
	$effect(() => {
		const next = queue[at + 1];
		if (next?.type !== 'bank') return;
		const figures = [next.question, ...next.question.before].flatMap((q) => q.figure ?? []);
		if (!figures.length) return;
		import('#lib/components/exam/figure.js').then(
			({ prefetchFigure }) => figures.forEach(prefetchFigure),
			() => {} // The question loads its own figure when it opens.
		);
	});

	function savePlace() {
		if (!onplace || !step) return;
		const done: LessonPlace['done'] = {};
		marks.forEach(({ value, grade }, i) => {
			if (grade && value !== undefined) done[i] = { value, right: grade.right };
		});
		onplace({ v: 1, savedAt: Date.now(), order: queue.map((s) => s.id), at, done });
	}

	function go(to: number) {
		direction = to > at ? 'next' : 'prev';
		panelOpen = false;
		resumed = false;
		at = to;
		reached = Math.max(reached, to);
		advance(to);
		if (to < queue.length) savePlace();
		else onfinish();
	}

	function check() {
		if (!step || !mark) return;
		const { value } = mark;
		if (value === undefined) return;
		const grade = gradeStep(step, value);
		mark.grade = grade;
		mark.shown = revealCount(step);
		panelOpen = true;
		vibrate(buzz, grade.right);
		advance(at + 1);
		onanswer(step, value, grade);
		savePlace();
	}

	/** Show one more line, and bring what it added into view. */
	async function reveal() {
		if (!mark || !main) return;
		const height = main.scrollHeight;
		mark.shown++;
		await tick();
		main.scrollTop += main.scrollHeight - height;
	}

	/** The button at the bottom, or Enter. */
	function pressFooter() {
		if (!footer?.ready) return;
		if (footer.action === 'reveal') reveal();
		else if (footer.action === 'check') check();
		else go(at + 1);
	}

	function onfooter(event: MouseEvent) {
		// The second tap of a double tap may not skip a step the student has not read yet.
		const fresh = at === reached || at === 0;
		if (event.detail > 1 && fresh && footer?.action === 'next') return;
		pressFooter();
	}

	function onkeydown(event: KeyboardEvent) {
		if (event.key !== 'Enter' || event.repeat || event.defaultPrevented) return;
		if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
		// These have their own use for Enter.
		const target = event.target instanceof Element ? event.target : null;
		if (target?.closest("button, a, summary, input[type='range'], dialog") || !footer) return;
		// Check moves focus to Continue, and the rest of this key press would click it.
		event.preventDefault();
		pressFooter();
	}

	/** A focused button clicks itself again and again while Enter is held. */
	function onfooterkeydown(event: KeyboardEvent) {
		if (event.repeat && event.key === 'Enter') event.preventDefault();
	}

	/** A flashcard rated by the student: "Again" puts it at the end of the queue. */
	function onself(gotIt: boolean) {
		if (!step) return;
		if (!gotIt) {
			queue = [...queue, step];
			marks = [...marks, new Mark(step)];
		}
		go(at + 1);
	}

	function startOver() {
		queue = steps;
		marks = marksFor(steps, {}, 0);
		reached = 0;
		progress = partDone(0);
		round++;
		go(0);
	}

	function showFocused(event: FocusEvent) {
		if (event.target instanceof Element) event.target.scrollIntoView({ block: 'nearest' });
	}

	/** Each step starts at its top, with focus on its heading, so it is read out. */
	function arrive(heading: HTMLElement) {
		if (main) main.scrollTop = 0;
		heading.focus({ preventScroll: true });
	}
</script>

<svelte:window {onkeydown} />

<div
	data-learn
	class="mx-auto grid h-dvh w-full max-w-[38.75rem] grid-cols-1 grid-rows-[auto_minmax(0,1fr)_auto] overflow-hidden"
>
	<header class="px-4 pt-[max(0.5rem,env(safe-area-inset-top))] pb-1">
		<h1 class="sr-only">{run.title}</h1>
		<div class="flex items-center gap-2">
			<!-- eslint-disable svelte/no-navigation-without-resolve -- callers pass a resolved href -->
			<a
				href={exitHref}
				aria-label="Leave"
				class="-ml-2.5 grid size-11 flex-none touch-manipulation place-items-center rounded-full hover:bg-track"
			>
				<X class="size-6" aria-hidden="true" />
			</a>
			<!-- eslint-enable svelte/no-navigation-without-resolve -->
			<StepProgress value={progress} label="Progress" />
		</div>
		<!-- Always there, so a screen reader hears the notice when it comes. -->
		<div role="status">{@render notice?.()}</div>
	</header>

	{#if step && mark}
		<!-- A step with nothing to press takes focus here, so the keyboard can scroll it.
		     relative: hidden (sr-only) text inside is absolutely positioned, and must scroll with <main>,
		     not make the page taller than the screen. -->
		<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
		<main
			bind:this={main}
			tabindex={footer && footer.action !== 'check' ? 0 : undefined}
			style:padding-bottom={covered ? `${covered}px` : undefined}
			style:scroll-padding-bottom={covered ? `${covered}px` : undefined}
			class="relative overflow-x-hidden overflow-y-auto overscroll-contain px-4 pt-3 pb-6 -outline-offset-2 transition-none"
		>
			<!-- By position, not by step id: a card asked again right away is a new one. -->
			{#key `${round}.${at}`}
				{@const Step = loadedStep(step.type)}
				<!-- A long expression breaks, or it would be cut off with large text. A table does not:
				     it scrolls in its own box. -->
				<div
					class={cn(
						'grid grid-cols-1 gap-4 wrap-anywhere short:gap-3 [&_table]:wrap-normal',
						direction === 'next' ? 'animate-step-next' : 'animate-step-prev'
					)}
				>
					<div class="grid gap-1">
						<h2
							{@attach arrive}
							id="{id}-heading"
							tabindex="-1"
							aria-describedby={resumed ? `${id}-resumed` : undefined}
							class={cn(
								'text-balance outline-none',
								step.type === 'bank'
									? 'text-sm font-medium text-muted-foreground tabular'
									: 'text-[1.375rem] leading-tight font-semibold tracking-tight'
							)}
						>
							{#if step.type === 'bank'}{step.title}{:else}<Words text={step.title} />{/if}
						</h2>
						{#if resumed}
							<div class="flex flex-wrap items-center gap-x-3 text-sm text-muted-foreground">
								<p id="{id}-resumed">You're back where you left off</p>
								<button
									type="button"
									onclick={startOver}
									class="min-h-11 touch-manipulation font-semibold text-brand-strong hover:underline hover:decoration-2"
								>
									Start over
								</button>
							</div>
						{/if}
					</div>
					<Step
						{step}
						bind:value={mark.value}
						shown={mark.shown}
						grade={mark.grade}
						headingId="{id}-heading"
						{onself}
					/>
					{#if 'hint' in step && step.hint && !mark.grade}
						<!-- The clue takes the button's place and can be longer than the room left for it. -->
						<div onfocusin={showFocused}>
							<HintButton hint={step.hint} />
						</div>
					{/if}
				</div>
			{/key}
		</main>

		<!-- Under the open panel, so it leaves the tab order with it. -->
		<footer
			bind:offsetHeight={footerHeight}
			inert={panelOpen}
			class="flex flex-wrap gap-2.5 px-4 pt-2 pb-[max(1rem,env(safe-area-inset-bottom))]"
		>
			{#if at > 0}
				<PressButton
					variant="plain"
					aria-label="Back"
					class="w-15 flex-none"
					onclick={() => go(at - 1)}
				>
					<ArrowLeft class="size-6 flex-none" aria-hidden="true" />
				</PressButton>
			{/if}
			{#if footer}
				<PressButton
					off={!footer.ready}
					class="w-auto flex-auto"
					onclick={onfooter}
					onkeydown={onfooterkeydown}
				>
					{footer.label}
				</PressButton>
			{/if}
		</footer>
		<AnswerPanel
			open={panelOpen}
			right={mark.grade?.right ?? true}
			{why}
			answer={mark.grade?.answer}
			{last}
			oncontinue={() => go(at + 1)}
			bind:height={panelHeight}
		/>
	{:else}
		{@const Finish = loadedFinish()}
		<Finish
			{run}
			right={before.right + results.filter(Boolean).length}
			asked={before.asked + results.length}
			{streak}
			{quick}
			{exitHref}
		/>
	{/if}
</div>
