<script lang="ts" generics="Q extends PaperQuestion">
	// The signature move: the exam's shaded answer sheet. One oval per question, grouped by
	// subject. Taking the exam it shades as you answer; in review it shows right and wrong.
	// A wrong oval also carries an X badge, so right and wrong never differ by colour alone.
	import Flag from '@lucide/svelte/icons/flag';
	import X from '@lucide/svelte/icons/x';
	import { cn } from '#lib/utils.js';
	import type { PaperQuestion } from '#lib/types.js';
	import type { BubbleStatus, ExamItem, ExamSection } from './exam.js';

	interface Props {
		sections: ExamSection<Q>[];
		/** Index of the question on screen */
		current: number;
		status: (item: ExamItem<Q>) => BubbleStatus;
		flagged?: (item: ExamItem<Q>) => boolean;
		onjump: (index: number) => void;
		mode?: 'exam' | 'review';
		class?: string;
	}

	let {
		sections,
		current,
		status,
		flagged = () => false,
		onjump,
		mode = 'exam',
		class: className
	}: Props = $props();

	const STATUS_WORDS: Record<BubbleStatus, string> = {
		blank: 'not answered',
		answered: 'answered',
		correct: 'correct',
		wrong: 'wrong'
	};

	/** A practice in progress shows checked answers as right or wrong, so the key names those too. */
	const checkedAny = $derived(
		mode === 'exam' &&
			sections.some((section) =>
				section.items.some((i) => {
					const s = status(i);
					return s === 'correct' || s === 'wrong';
				})
			)
	);

	function label(item: ExamItem<Q>, section: ExamSection<Q>, s: BubbleStatus) {
		const parts = [`${section.short} question ${item.n}`, STATUS_WORDS[s]];
		if (flagged(item)) parts.push('flagged');
		return parts.join(', ');
	}
</script>

<!-- The X badge on a wrong oval. The arguments place and size the badge and its X. It is a
     decoration: each oval's label already says "wrong". -->
{#snippet wrongBadge(className: string, iconClass: string)}
	<span
		class={cn(
			'absolute grid place-items-center rounded-full bg-danger text-background ring-card',
			className
		)}
		aria-hidden="true"
	>
		<X class={iconClass} strokeWidth={3} />
	</span>
{/snippet}

<nav aria-label="Answer sheet" class={cn('flex flex-col gap-4', className)}>
	{#each sections as section (section.slug)}
		{@const done = section.items.filter((i) => status(i) !== 'blank').length}
		<section aria-label={section.name} class="flex flex-col gap-1.5">
			<h3 class="flex items-center gap-2 px-0.5 text-xs font-medium">
				<span class="size-2 flex-none rounded-full" style:background={section.color}></span>
				<span class="min-w-0 flex-1 truncate">{section.name}</span>
				<span class="text-xs text-muted-foreground tabular">
					{mode === 'review'
						? section.items.filter((i) => status(i) === 'correct').length
						: done}/{section.items.length}
				</span>
			</h3>
			<ol class="grid grid-cols-[repeat(auto-fill,minmax(2.75rem,1fr))] gap-x-1">
				{#each section.items as item (item.question.id)}
					{@const s = status(item)}
					{@const isCurrent = item.index === current}
					<li>
						<button
							type="button"
							class="group relative grid h-11 w-full place-items-center rounded-xl transition-colors duration-150 hover:bg-muted"
							aria-label={label(item, section, s)}
							aria-current={isCurrent ? 'step' : undefined}
							onclick={() => onjump(item.index)}
						>
							<span
								class={cn(
									'relative grid h-7.5 w-10 place-items-center rounded-[50%] border-[1.5px] text-[0.78125rem] font-semibold tabular transition-[border-color,box-shadow,background-color] duration-150',
									s === 'blank'
										? 'border-foreground/30 text-muted-foreground group-hover:border-foreground/60'
										: // The oval itself takes the fill once the fill animation ends, so the number
											// always sits on a real background (and contrast checkers can measure it).
											cn(
												'border-transparent delay-100',
												s === 'correct'
													? 'bg-success'
													: s === 'wrong'
														? 'bg-danger'
														: 'bg-foreground'
											),
									mode === 'review' && s === 'blank' && 'border-dashed',
									isCurrent && 'ring-2 ring-brand ring-offset-2 ring-offset-card'
								)}
							>
								{#if s !== 'blank'}
									<span
										class={cn(
											'absolute -inset-px animate-fill rounded-[50%]',
											s === 'correct' ? 'bg-success' : s === 'wrong' ? 'bg-danger' : 'bg-foreground'
										)}
									></span>
								{/if}
								<span class={cn('relative', s !== 'blank' && 'text-background')}>{item.n}</span>
							</span>
							{#if s === 'wrong'}
								<!-- Top-left, so it never meets the flag in the top-right corner -->
								{@render wrongBadge('-top-0.5 -left-0.5 size-3.5 animate-fill ring-2', 'size-2.5')}
							{/if}
							{#if flagged(item)}
								<!-- Tucked into the cell's corner, clear of the oval's edge (the list's
								     padding leaves room for the 2px it pokes out). -->
								<Flag
									class="absolute -top-0.5 -right-0.5 size-3 fill-warning text-warning"
									aria-hidden="true"
								/>
							{/if}
						</button>
					</li>
				{/each}
			</ol>
		</section>
	{/each}

	<ul
		class="flex flex-wrap gap-x-3.5 gap-y-1 border-t border-border pt-3 text-xs text-muted-foreground"
		aria-label="Key"
	>
		{#if mode === 'exam'}
			<li class="flex items-center gap-1.5">
				<span class="h-2.5 w-3.5 rounded-[50%] bg-foreground"></span>Answered
			</li>
			{#if checkedAny}
				<li class="flex items-center gap-1.5">
					<span class="h-2.5 w-3.5 rounded-[50%] bg-success"></span>Correct
				</li>
				<li class="flex items-center gap-1.5">
					<span class="relative ml-1 h-2.5 w-3.5 rounded-[50%] bg-danger">
						{@render wrongBadge('-top-1.5 -left-1.5 size-3 ring-[1.5px]', 'size-2')}
					</span>Wrong
				</li>
			{/if}
			<li class="flex items-center gap-1.5">
				<span class="h-2.5 w-3.5 rounded-[50%] border border-foreground/40"></span>Not yet
			</li>
			<li class="flex items-center gap-1.5">
				<Flag class="size-3 fill-warning text-warning" aria-hidden="true" />Flagged
			</li>
		{:else}
			<li class="flex items-center gap-1.5">
				<span class="h-2.5 w-3.5 rounded-[50%] bg-success"></span>Correct
			</li>
			<li class="flex items-center gap-1.5">
				<span class="relative ml-1 h-2.5 w-3.5 rounded-[50%] bg-danger">
					{@render wrongBadge('-top-1.5 -left-1.5 size-3 ring-[1.5px]', 'size-2')}
				</span>Wrong
			</li>
			<li class="flex items-center gap-1.5">
				<span class="h-2.5 w-3.5 rounded-[50%] border border-dashed border-foreground/40"></span>Not
				answered
			</li>
			<!-- Only exams with flags show the marker (older exams never kept them) -->
			{#if sections.some((s) => s.items.some(flagged))}
				<li class="flex items-center gap-1.5">
					<Flag class="size-3 fill-warning text-warning" aria-hidden="true" />Flagged
				</li>
			{/if}
		{/if}
	</ul>
</nav>
