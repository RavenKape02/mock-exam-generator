<script lang="ts" module>
	import type { LearnTopic } from '#lib/api/learn.js';
	import type { LessonInfo } from '#lib/learn/types.js';

	export interface TopicRow extends LearnTopic {
		name: string;
		lessons: LessonInfo[];
		quick: import('#lib/api/learn.js').QuickSize | null;
	}
</script>

<script lang="ts">
	// One subject's topics, one line each. A topic opens in place to its lessons and its Quick 5. The
	// rows are independent: opening one never closes another, so nothing above the finger moves.
	import { untrack } from 'svelte';
	import BookOpen from '@lucide/svelte/icons/book-open';
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import Zap from '@lucide/svelte/icons/zap';
	import type { LearnHome, TopicState } from '#lib/api/learn.js';
	import ChalkMark from '#lib/components/learn/ChalkMark.svelte';
	import { topicPracticeHref } from '#lib/data/exams.js';
	import { cn } from '#lib/utils.js';
	import { playHref } from './links.js';

	interface Props {
		home: LearnHome;
		/** The one to work on first at the top */
		topics: TopicRow[];
		/** The topic the student comes back from: it is open. Else the first one is. */
		from: string | null;
		label: string;
	}

	let { home, topics, from, label }: Props = $props();

	/** Only at the start. After that the student opens and closes them, also through a reload. */
	const start = untrack(
		() => topics.find(({ topic }) => topic === from)?.topic ?? topics[0]?.topic
	);
	const finished = $derived(new Set(home.finishedLessons));

	/** A new topic says nothing: that is where every topic starts. */
	const STATES: Record<Exclude<TopicState, 'new'>, { label: string; class: string }> = {
		learning: { label: 'Learning', class: 'bg-secondary text-foreground' },
		good: { label: 'Good', class: 'bg-brand-soft text-brand-strong' },
		mastered: { label: 'Mastered', class: 'bg-board text-chalk' }
	};

	function lessonsOf({ lessons }: TopicRow): string {
		const done = lessons.filter(({ id }) => finished.has(id)).length;
		if (done) return `${done} of ${lessons.length} done`;
		return `${lessons.length} lesson${lessons.length === 1 ? '' : 's'}`;
	}

	const row =
		'-mx-2 flex min-h-11 touch-manipulation items-center gap-2.5 rounded-xl px-2 text-sm transition-colors duration-150 hover:bg-muted pointer-fine:min-h-9';
	const icon = 'mx-0.5 size-4 flex-none text-muted-foreground';
</script>

<!-- eslint-disable svelte/no-navigation-without-resolve -- every href here is built with resolve() -->
<div
	role="group"
	aria-label={label}
	class="-mb-2 flex flex-col divide-y divide-border @max-[12rem]:hyphens-auto"
>
	{#each topics as topic (topic.topic)}
		<details open={topic.topic === start} class="group py-1">
			<summary
				class="-mx-2 flex min-h-11 cursor-pointer touch-manipulation list-none items-center gap-2.5 rounded-xl px-2 py-1 transition-colors duration-150 hover:bg-muted [&::-webkit-details-marker]:hidden"
			>
				<ChevronRight
					class="mx-0.5 size-4 flex-none text-muted-foreground transition-transform duration-150 group-open:rotate-90"
					aria-hidden="true"
				/>
				<!-- When there is no room, the state goes under the name, not under the arrow. -->
				<span class="flex min-w-0 flex-1 flex-wrap items-center gap-x-2.5 gap-y-0.5">
					<span class="min-w-0 flex-auto text-[0.9375rem] leading-snug font-medium">
						{topic.name}
					</span>
					{#if topic.state !== 'new'}
						{@const state = STATES[topic.state]}
						<span class={cn('rounded-full px-2.5 py-0.5 text-xs font-medium', state.class)}>
							{state.label}
						</span>
					{/if}
					{#if topic.lessons.length}
						<span class="text-xs text-muted-foreground tabular">{lessonsOf(topic)}</span>
					{/if}
				</span>
			</summary>
			<ul
				class="grid gap-x-8 pt-0.5 pb-1.5 @[12rem]:pl-7 @2xl:grid-cols-[repeat(2,minmax(0,20rem))]"
				aria-label={topic.name}
			>
				{#each topic.lessons as lesson (lesson.id)}
					{@const done = finished.has(lesson.id)}
					<li>
						<a href={playHref(`lesson=${lesson.id}`)} class={row}>
							{#if done}
								<ChalkMark kind="right" class="size-5" />
							{:else}
								<BookOpen class={icon} aria-hidden="true" />
							{/if}
							<span class="min-w-0">
								{lesson.title}{#if done}<span class="sr-only">, done</span>{/if}
							</span>
						</a>
					</li>
				{/each}
				{#if topic.quick}
					{@const { size, left } = topic.quick}
					{@const started = left < size}
					<li>
						<a href={playHref(`quick=${home.level}/${topic.subject}/${topic.topic}`)} class={row}>
							<Zap class={icon} aria-hidden="true" />
							<span class="min-w-0">
								{started ? 'Continue Quick' : 'Quick'}
								{size}
								<span class="ml-1 text-muted-foreground tabular">
									{#if started}
										{left} left
									{:else if topic.answered}
										{topic.correct} of your last {topic.answered} right
									{:else}
										{size} new question{size === 1 ? '' : 's'}
									{/if}
								</span>
							</span>
						</a>
					</li>
				{:else if home.usage.left}
					<li>
						<a href={topicPracticeHref(home.level, topic.subject, topic.topic)} class={row}>
							<Zap class={icon} aria-hidden="true" />
							<span class="min-w-0">
								Practice
								<span class="ml-1 text-muted-foreground">no new questions for a Quick 5</span>
							</span>
						</a>
					</li>
				{/if}
			</ul>
		</details>
	{/each}
</div>
