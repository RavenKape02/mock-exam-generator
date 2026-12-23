<script lang="ts">
	// The answers to pick from: native radio buttons drawn as press-down rows, so arrow keys and
	// screen readers work by themselves. After Check the same rows get their colour and chalk mark.
	import { untrack, type Snippet } from 'svelte';
	import RichText from '#lib/components/exam/RichText.svelte';
	import type { Txt } from '#lib/learn/types.js';
	import { cn } from '#lib/utils.js';
	import ChalkMark from '../ChalkMark.svelte';
	import { press } from './press.js';
	import Words from './Words.svelte';

	interface Props {
		/** `bank`: the text of a bank question, whose lines break as they do on the exam */
		options: { label: string; text?: Txt; bank?: string; lang?: string }[];
		value: number | undefined;
		onpick: (index: number) => void;
		/** The right option, once the answer is checked: it also locks the choice */
		right: number | null;
		/** Radio group name, unique on the page */
		name: string;
		/** Id of the heading that asks the question */
		labelledby: string;
		columns?: 1 | 2;
		/** Drawn instead of `text`, e.g. a figure */
		body?: Snippet<[number]>;
	}

	let { options, value, onpick, right, name, labelledby, columns = 1, body }: Props = $props();

	let list: HTMLElement;
	// Coming back to a checked step shows the marks but does not shake it again.
	const wasGraded = untrack(() => right !== null);

	const markOf = (i: number) =>
		right === null ? undefined : i === right ? 'right' : i === value ? 'wrong' : undefined;

	// Keys 1 to 5 choose, but only while focus is in this step (from its heading to its options), so
	// a stray key elsewhere can't change an answer (WCAG 2.1.4).
	function onkeydown(event: KeyboardEvent) {
		if (right !== null || event.defaultPrevented || event.repeat) return;
		if (event.metaKey || event.ctrlKey || event.altKey || !/^[1-5]$/.test(event.key)) return;
		const i = Number(event.key) - 1;
		if (i >= options.length) return;
		const heading = document.getElementById(labelledby);
		let step: HTMLElement | null = list;
		while (step && heading && !step.contains(heading)) step = step.parentElement;
		if (!step?.contains(event.target as Node)) return;
		event.preventDefault();
		onpick(i);
		list.querySelectorAll('input')[i].focus();
	}

	/** With the keyboard the browser only brings the hidden radio into view, not its row. */
	function showRow({ currentTarget: radio }: FocusEvent & { currentTarget: HTMLInputElement }) {
		if (radio.matches(':focus-visible')) radio.labels?.[0].scrollIntoView({ block: 'nearest' });
	}
</script>

<svelte:window {onkeydown} />

<div
	bind:this={list}
	role="radiogroup"
	aria-labelledby={labelledby}
	class={cn(
		'@container grid gap-2',
		// Never more than two (34%), and one when large text leaves no room for two
		columns === 2
			? 'grid-cols-[repeat(auto-fit,minmax(min(100%,max(8rem,34%)),1fr))] gap-2.5'
			: 'grid-cols-1'
	)}
>
	{#each options as option, i (i)}
		{@const mark = markOf(i)}
		{@const picked = i === value}
		<label
			{@attach press}
			data-on={picked ? '' : undefined}
			data-mark={mark}
			data-locked={right !== null ? '' : undefined}
			class={cn(
				'key scroll-my-2 justify-start text-left has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring',
				mark === 'wrong' && !wasGraded && 'animate-shake'
			)}
		>
			<input
				type="radio"
				class="sr-only"
				{name}
				value={i}
				checked={picked}
				disabled={right !== null}
				onfocus={showRow}
				onchange={() => onpick(i)}
			/>
			<span
				class={cn(
					'key-face',
					columns === 2 ? 'gap-2 px-2.5' : '@max-[14rem]:gap-2 @max-[14rem]:px-2.5'
				)}
			>
				<!-- In two columns, or with large text on a phone, the mark goes under the letter, to leave
				     room for the figure or the words. -->
				<span class="flex flex-none flex-col items-center gap-1">
					<span
						class={cn(
							'relative grid size-8 flex-none place-items-center rounded-full border-2 text-xs font-semibold transition-colors duration-100',
							mark === 'right'
								? 'border-success text-success'
								: mark === 'wrong'
									? 'border-danger'
									: picked
										? 'border-foreground'
										: 'border-key-edge text-foreground'
						)}
					>
						{#if picked}
							<span
								class={cn(
									'absolute -inset-0.5 animate-fill rounded-full forced-colors:bg-[Highlight]',
									mark === 'right' ? 'bg-success' : mark === 'wrong' ? 'bg-danger' : 'bg-foreground'
								)}
							></span>
						{/if}
						<span
							class={cn(
								'relative',
								picked &&
									'text-background forced-colors:text-[HighlightText] forced-colors:forced-color-adjust-none'
							)}>{option.label}</span
						>
					</span>
					{@render chalk(mark, columns === 1 && '@min-[14rem]:hidden')}
				</span>
				<span
					lang={option.lang}
					class={cn(
						'min-w-0 flex-1 leading-snug wrap-anywhere',
						// Beside its letter, not beside the room kept for the mark
						!body &&
							(columns === 2
								? 'self-start pt-1.25'
								: '@max-[14rem]:self-start @max-[14rem]:pt-1.25')
					)}
				>
					{#if body}{@render body(i)}{:else if option.bank !== undefined}<RichText
							text={option.bank}
							inline
						/>{:else if option.text !== undefined}<Words text={option.text} />{/if}
				</span>
				{#if columns === 1}{@render chalk(mark, '@max-[14rem]:hidden')}{/if}
				{#if mark}
					<span class="sr-only">{mark === 'right' ? 'Right answer' : 'Your answer, wrong'}</span>
				{/if}
			</span>
		</label>
	{/each}
</div>

<!-- Its room is kept from the start, so checking never moves the words. -->
{#snippet chalk(mark: 'right' | 'wrong' | undefined, hidden: string | false)}
	<span class={cn('size-7 flex-none', hidden)}>
		{#if mark}<ChalkMark kind={mark} />{/if}
	</span>
{/snippet}
