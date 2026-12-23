<script lang="ts">
	// One subject's topics, the one to work on first at the top, each with its level, its lessons and a
	// Quick 5.
	import ArrowRight from '@lucide/svelte/icons/arrow-right';
	import BookOpen from '@lucide/svelte/icons/book-open';
	import type { LearnHome, LearnTopic, TopicState } from '#lib/api/learn.js';
	import Segmented from '#lib/components/common/Segmented.svelte';
	import ChalkMark from '#lib/components/learn/ChalkMark.svelte';
	import Panel from '#lib/components/student/Panel.svelte';
	import { pill } from '#lib/components/student/styles.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import { topicPracticeHref } from '#lib/data/exams.js';
	import { SUBJECTS } from '#lib/data/subjects.js';
	import { topicName } from '#lib/data/topics.js';
	import { lessonsFor } from '#lib/learn/lessons/index.js';
	import { AVAILABLE } from '#lib/learn/lessons/load.js';
	import { quickOf } from '#lib/learn/plan.js';
	import type { SubjectSlug } from '#lib/types.js';
	import { cn } from '#lib/utils.js';
	import { playHref } from './links.js';

	interface Props {
		home: LearnHome;
		subject: SubjectSlug;
		onsubject: (subject: SubjectSlug) => void;
		class?: string;
	}

	let { home, subject, onsubject, class: className }: Props = $props();

	const id = $props.id();

	const STATES: Record<TopicState, { label: string; class: string }> = {
		new: { label: 'New', class: 'bg-secondary text-muted-foreground' },
		learning: { label: 'Learning', class: 'bg-secondary text-foreground' },
		good: { label: 'Good', class: 'bg-brand-soft text-brand-strong' },
		mastered: { label: 'Mastered', class: 'bg-board text-chalk' }
	};

	/** The level's subjects, in its own order */
	const subjects = $derived([...new Set(home.topics.map((t) => t.subject))]);
	const finished = $derived(new Set(home.finishedLessons));
	const topics = $derived(
		home.topics
			.filter((t) => t.subject === subject)
			.sort((a, b) => a.rank - b.rank)
			.map((t) => ({
				...t,
				name: topicName(home.level, t.subject, t.topic),
				lessons: lessonsFor(AVAILABLE, home.level, t.subject, t.topic),
				quick: quickOf(t, home.usage)
			}))
	);

	function share({ correct, answered }: LearnTopic): string {
		if (!answered) return 'No answers yet';
		return answered === 1
			? `${correct} of 1 right so far`
			: `${correct} of your last ${answered} right`;
	}
</script>

<!-- eslint-disable svelte/no-navigation-without-resolve -- every href here is built with resolve() -->
<Panel title="Topics to work on first" titleId="{id}-title" class={className}>
	{#if subjects.length}
		<!-- With large text the subjects scroll sideways in their own row, not the page. -->
		<div class="-m-1 overflow-x-auto p-1">
			<Segmented
				label="Subject"
				bind:value={() => subject, onsubject}
				stretch
				class="max-w-lg min-w-max"
				options={subjects.map((slug) => ({ value: slug, label: SUBJECTS[slug].short }))}
			/>
		</div>
	{/if}
	{#if !home.usage.left}
		<p class="mt-4 max-w-[60ch] text-sm leading-relaxed text-muted-foreground">
			You have used today's questions. Lessons and reviews still work.
		</p>
	{/if}
	<ul class="mt-1.5 -mb-3 grid gap-x-10 @3xl:grid-cols-2" aria-labelledby="{id}-title">
		{#each topics as topic (topic.topic)}
			{@const state = STATES[topic.state]}
			<!-- The line above each row; the first row sits under the subjects, which need none. -->
			<li
				class="flex flex-col gap-1.5 border-t border-border py-4 first:border-t-0 @3xl:nth-2:border-t-0"
			>
				<!-- With large text the button goes under the name. -->
				<div class="flex flex-wrap items-start justify-between gap-3">
					<div class="min-w-0 flex-1 basis-32">
						<h3 class="leading-snug font-medium text-balance">{topic.name}</h3>
						<p
							class="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-muted-foreground tabular"
						>
							<span class={cn('rounded-full px-2.5 py-0.5 text-xs font-medium', state.class)}>
								{state.label}
							</span>
							{share(topic)}
						</p>
					</div>
					{#if topic.quick}
						{@const { size, left } = topic.quick}
						<Button
							href={playHref(`quick=${home.level}/${topic.subject}/${topic.topic}`)}
							variant="secondary"
							class={cn(pill, 'px-4')}
						>
							{#if left < size}
								Continue<span class="sr-only"> Quick {size}: {topic.name}</span>
							{:else}
								Quick {size}<span class="sr-only">: {topic.name}</span>
							{/if}
						</Button>
					{/if}
				</div>
				{#if topic.lessons.length}
					<ul class="flex flex-col" aria-label="Lessons in {topic.name}">
						{#each topic.lessons as lesson (lesson.id)}
							{@const done = finished.has(lesson.id)}
							<li>
								<a
									href={playHref(`lesson=${lesson.id}`)}
									class="-mx-2 flex min-h-11 touch-manipulation items-center gap-2.5 rounded-xl px-2 text-sm font-medium transition-colors duration-150 hover:bg-muted"
								>
									{#if done}
										<ChalkMark kind="right" class="size-5" />
									{:else}
										<BookOpen
											class="mx-0.5 size-4 flex-none text-muted-foreground"
											aria-hidden="true"
										/>
									{/if}
									<span class="min-w-0">
										{lesson.title}{#if done}<span class="sr-only">, done</span>{/if}
									</span>
								</a>
							</li>
						{/each}
					</ul>
				{/if}
				{#if !topic.newLeft && !topic.openSet && home.usage.left}
					<p class="flex flex-wrap items-center gap-x-3 text-sm text-muted-foreground">
						No new questions right now
						<a
							href={topicPracticeHref(home.level, topic.subject, topic.topic)}
							class="inline-flex min-h-11 items-center gap-1 font-medium text-foreground underline-offset-4 hover:underline"
						>
							Practice instead<span class="sr-only">: {topic.name}</span>
							<ArrowRight class="size-4" aria-hidden="true" />
						</a>
					</p>
				{/if}
			</li>
		{/each}
	</ul>
</Panel>
