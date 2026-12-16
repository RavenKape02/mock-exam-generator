<script lang="ts">
	// Ring timer in the exam header. Its menu (a native popover, no menu library) turns the time
	// limit off (no countdown, and the exam won't submit by itself). The clock turns amber with five
	// minutes left and gets a wash in the last minute; colour is never the only signal, because the
	// exam's status strip says "5 minutes left." and "1 minute left." in words.
	import TimerOff from '@lucide/svelte/icons/timer-off';
	import ChevronDown from '@lucide/svelte/icons/chevron-down';
	import ScoreRing from '#lib/components/data-viz/ScoreRing.svelte';
	import { cn } from '#lib/utils.js';
	import { formatClock } from './exam.js';

	interface Props {
		secondsLeft: number;
		totalSeconds: number;
		on: boolean;
	}

	let { secondsLeft, totalSeconds, on = $bindable() }: Props = $props();

	const id = $props.id();

	const fiveMinutes = $derived(on && secondsLeft <= 300);
	const lastMinute = $derived(on && secondsLeft <= 60);
	const clock = $derived(formatClock(secondsLeft));
</script>

<button
	type="button"
	popovertarget="timer-{id}"
	class={cn(
		'flex h-11 flex-none items-center gap-2 rounded-full pr-2.5 pl-1.5 text-sm font-semibold tabular transition-colors duration-150',
		lastMinute ? 'bg-warning-soft text-warning' : 'bg-secondary hover:bg-muted',
		fiveMinutes && !lastMinute && 'text-warning',
		!on && 'pl-3 font-medium text-muted-foreground'
	)}
	aria-label={on ? `Time left ${clock}. Time limit options` : 'No time limit. Time limit options'}
>
	{#if on}
		<span aria-hidden="true">
			<ScoreRing
				value={secondsLeft}
				max={totalSeconds}
				size={30}
				stroke={4}
				color={fiveMinutes ? 'var(--warning)' : 'var(--brand)'}
				label="Time left"
			/>
		</span>
		<span aria-hidden="true">{clock}</span>
	{:else}
		<TimerOff class="size-4" aria-hidden="true" />
		<span class="hidden sm:inline">No time limit</span>
	{/if}
	<ChevronDown class="size-3.5 opacity-60" aria-hidden="true" />
</button>

<div
	id="timer-{id}"
	popover="auto"
	class={cn(
		'fixed inset-auto top-[calc(env(safe-area-inset-top)+4rem)] right-3 m-0 w-64 origin-top-right rounded-2xl border bg-popover p-1.5 text-popover-foreground shadow-lift',
		'transition-[opacity,scale,display,overlay] transition-discrete duration-150 ease-enter',
		'scale-95 opacity-0 open:scale-100 open:opacity-100 starting:open:scale-95 starting:open:opacity-0'
	)}
>
	<button
		type="button"
		role="switch"
		aria-checked={on}
		onclick={() => (on = !on)}
		class="flex min-h-11 w-full items-center justify-between gap-3 rounded-xl px-3 text-sm transition-colors hover:bg-accent"
	>
		Time limit
		<span
			class={cn(
				'relative h-5 w-9 flex-none rounded-full transition-colors duration-150',
				on ? 'bg-brand' : 'bg-input'
			)}
			aria-hidden="true"
		>
			<span
				class={cn(
					'absolute top-0.5 left-0.5 size-4 rounded-full bg-white shadow transition-transform duration-150 ease-spring',
					on && 'translate-x-4'
				)}
			></span>
		</span>
	</button>
	<p class="px-3 pb-2 text-xs text-muted-foreground">
		{on
			? 'The clock counts down, and the exam submits itself at 0:00. Turn it off to practice with no time limit.'
			: "No time limit, and the exam won't submit by itself. Turn it on to practice under exam time."}
	</p>
</div>
