<script lang="ts">
	// Today's one to three tasks. The first one still to do has the page's main button; the others are
	// plain links, so there is always one clear thing to start.
	import { resolve } from '$app/paths';
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import type { LearnHome } from '#lib/api/learn.js';
	import ChalkMark from '#lib/components/learn/ChalkMark.svelte';
	import Panel from '#lib/components/student/Panel.svelte';
	import { shortDate } from '#lib/components/student/format.js';
	import { pill } from '#lib/components/student/styles.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import { topicsFor } from '#lib/data/topics.js';
	import { AVAILABLE } from '#lib/learn/lessons/load.js';
	import { planToday, type PlanTask } from '#lib/learn/plan.js';
	import type { SubjectSlug } from '#lib/types.js';
	import { cn } from '#lib/utils.js';
	import { playHref } from './links.js';

	interface Props {
		home: LearnHome;
		class?: string;
	}

	let { home, class: className }: Props = $props();

	interface Row {
		title: string;
		note: string;
		/** The main button's words */
		action: string;
		href: string;
		done: boolean;
	}

	const rows = $derived(planToday(home, AVAILABLE).map(rowFor));
	const next = $derived(rows.findIndex((row) => !row.done));

	const questions = (n: number) => `${n} question${n === 1 ? '' : 's'}`;
	/** Nothing for a topic that was switched off after the student finished something in it. */
	const nameOf = (subject: SubjectSlug, topic: string) =>
		topicsFor(home.level, subject).find(({ slug }) => slug === topic)?.name;

	function rowFor(task: PlanTask): Row {
		const { done } = task;
		if (task.kind === 'review') {
			return {
				title: 'Daily review',
				note: done
					? `${questions(task.count)} reviewed today`
					: `${questions(task.count)} you got wrong before`,
				action: 'Start review',
				href: playHref(`review=${home.level}`),
				done
			};
		}
		if (task.kind === 'mock') {
			const open = task.openExamId;
			const { lastOn } = home.mock;
			return {
				title: open ? 'Finish your mock exam' : done ? 'Mock exam' : 'Take a mock exam',
				note: done
					? 'Submitted today'
					: open
						? 'Your answers are saved'
						: lastOn
							? `Your last one was on ${shortDate(lastOn)}`
							: 'It shows which topics to work on',
				action: open ? 'Continue exam' : 'Set up exam',
				href: resolve(open ? `app/exams/${open}` : 'app/exams/new'),
				done
			};
		}
		const name = nameOf(task.subject, task.topic);
		if (task.kind === 'lesson') {
			return {
				title: task.lesson.title,
				note: done ? 'Lesson finished today' : `A short lesson in ${name ?? 'your weakest topic'}`,
				action: 'Start lesson',
				href: playHref(`lesson=${task.lesson.id}`),
				done
			};
		}
		const { size, left } = task;
		const started = left < size;
		return {
			title: `Quick ${size}${name ? `: ${name}` : ''}`,
			note: done
				? 'Finished today'
				: started
					? `${questions(left)} left`
					: `${questions(size)} you have not seen yet`,
			action: `${started ? 'Continue' : 'Start'} Quick ${size}`,
			href: playHref(`quick=${home.level}/${task.subject}/${task.topic}`),
			done
		};
	}
</script>

{#snippet words(row: Row)}
	<span class="min-w-0 flex-1">
		<span
			class={cn('block leading-snug font-medium text-balance', row.done && 'text-muted-foreground')}
		>
			{#if row.done}<span class="sr-only">Done: </span>{/if}{row.title}
		</span>
		<span class="mt-0.5 block text-sm text-muted-foreground tabular">{row.note}</span>
	</span>
{/snippet}
{#snippet todo()}
	<span class="m-0.5 size-6 flex-none rounded-full border-2 border-input" aria-hidden="true"></span>
{/snippet}

<!-- eslint-disable svelte/no-navigation-without-resolve -- every href here is built with resolve() -->
<Panel title="Today" class={className}>
	{#if rows.length && next < 0}
		<p class="mb-2 text-lg leading-snug font-semibold tracking-[-0.02em]">That's it for today.</p>
	{:else if !rows.length}
		<p class="text-sm leading-relaxed text-muted-foreground">
			Nothing is planned for today. Pick any topic below.
		</p>
	{/if}
	<ul class="-my-1 flex flex-col divide-y divide-border">
		{#each rows as row, i (row.href)}
			<li>
				{#if row.done}
					<div class="flex min-h-16 items-center gap-3 py-3">
						<ChalkMark kind="right" />
						{@render words(row)}
					</div>
				{:else if i === next}
					<div class="flex flex-wrap items-center gap-3 py-3">
						{@render todo()}
						{@render words(row)}
						<Button href={row.href} class={cn(pill, 'w-full @md:w-auto')}>{row.action}</Button>
					</div>
				{:else}
					<a
						href={row.href}
						class="-mx-2 flex min-h-16 touch-manipulation items-center gap-3 rounded-xl px-2 py-3 transition-colors duration-150 hover:bg-muted"
					>
						{@render todo()}
						{@render words(row)}
						<ChevronRight class="size-4.5 flex-none text-muted-foreground" aria-hidden="true" />
					</a>
				{/if}
			</li>
		{/each}
	</ul>
</Panel>
