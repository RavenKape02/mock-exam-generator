<script lang="ts">
	// The end of a run: how many were right, today's tally mark, and where to go next.
	import { resolve } from '$app/paths';
	import type { QuickSize } from '#lib/api/learn.js';
	import { streakAfterFinish } from '#lib/learn/plan.js';
	import type { PlayRun } from '#lib/learn/types.js';
	import Board from './kit/Board.svelte';
	import FinishMarks from './kit/FinishMarks.svelte';
	import { press } from './kit/press.js';
	import Tally from './Tally.svelte';

	interface Props {
		run: PlayRun;
		right: number;
		asked: number;
		/** null while it is not known */
		streak: { days: number; todayDone: boolean } | null;
		/** What a lesson's topic can go on with: null for nothing, undefined while it is not known */
		quick?: QuickSize | null;
		exitHref: string;
	}

	let { run, right, asked, streak, quick, exitHref }: Props = $props();

	const TITLES = $derived({
		lesson: 'Lesson done',
		quick5: `Quick ${asked} done`,
		review: 'Review done'
	});

	/** Every question was answered before this visit, so today's mark is not a new one. */
	const old = $derived(!run.steps.length);
	/** A lesson's id starts with its level, subject and topic: what a Quick 5 asks for. */
	const topic = $derived(quick === null ? '' : run.lessonId?.split('/').slice(0, 3).join('/'));

	/** The second tap of a double tap on the last button lands here: it may not leave the page. */
	function onclick(event: MouseEvent) {
		if (event.detail > 1) event.preventDefault();
	}
</script>

<!-- Centred with auto margins: with little height the top can still be scrolled to. -->
<main class="relative flex min-h-0 flex-col overflow-y-auto px-4 py-4 short:py-1">
	<div class="my-auto grid animate-step-next justify-items-center gap-6 text-center short:gap-2">
		<h2
			{@attach (node) => node.focus({ preventScroll: true })}
			tabindex="-1"
			class="text-2xl font-semibold tracking-tight outline-none"
		>
			{TITLES[run.kind]}
		</h2>
		{#if !streak}
			<p class="text-lg">Today counts</p>
		{:else if old && streak.days}
			<Board class="w-full">
				<Tally count={streak.days} class="short:h-16" />
				<p>{streak.days} {streak.days === 1 ? 'day' : 'days'} of study</p>
			</Board>
		{/if}
		<FinishMarks {right} {asked} days={streak && !old ? streakAfterFinish(streak) : null} />
	</div>
</main>
<footer
	class="grid gap-2 px-4 pt-2 pb-[max(1rem,env(safe-area-inset-bottom))] short:grid-cols-[repeat(auto-fit,minmax(min(100%,8.5rem),1fr))] short:gap-2.5"
>
	<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- callers pass a resolved href -->
	<a href={exitHref} {onclick} {@attach press} data-tone="go" class="key w-full">
		<span class="key-face">Back to Learn</span>
	</a>
	{#if topic}
		<a
			href="{resolve('app/learn/play')}?quick={topic}"
			{onclick}
			{@attach press}
			class="key w-full font-semibold"
		>
			<span class="key-face">
				{quick && quick.left < quick.size ? 'Continue' : 'Try'} Quick {quick?.size ?? 5}
			</span>
		</a>
	{/if}
</footer>
