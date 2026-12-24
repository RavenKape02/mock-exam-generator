<script lang="ts">
	// Every topic of one subject. The subjects are tabs in the card's first line.
	import type { LearnHome } from '#lib/api/learn.js';
	import Segmented from '#lib/components/common/Segmented.svelte';
	import Panel from '#lib/components/student/Panel.svelte';
	import { SUBJECTS } from '#lib/data/subjects.js';
	import { topicName } from '#lib/data/topics.js';
	import { lessonsFor } from '#lib/learn/lessons/index.js';
	import { AVAILABLE } from '#lib/learn/lessons/load.js';
	import { quickOf } from '#lib/learn/plan.js';
	import type { SubjectSlug } from '#lib/types.js';
	import TopicList, { type TopicRow } from './TopicList.svelte';

	interface Props {
		home: LearnHome;
		subject: SubjectSlug;
		/** The topic the student comes back from */
		from: string | null;
		onsubject: (subject: SubjectSlug) => void;
	}

	let { home, subject, from, onsubject }: Props = $props();

	/** The level's subjects, in its own order */
	const subjects = $derived([...new Set(home.topics.map((t) => t.subject))]);
	const topics = $derived<TopicRow[]>(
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
</script>

<Panel>
	<div class="mb-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
		<h2 class="text-sm font-semibold tracking-[-0.01em]">Topics</h2>
		<!-- With large text the subjects scroll sideways in their own row, not the page. -->
		<div class="-m-1 max-w-[calc(100%+0.5rem)] overflow-x-auto p-1">
			<Segmented
				label="Subject"
				bind:value={() => subject, onsubject}
				options={subjects.map((slug) => ({ value: slug, label: SUBJECTS[slug].short }))}
			/>
		</div>
	</div>
	{#if !home.usage.left}
		<p class="mb-1.5 max-w-[60ch] text-sm leading-relaxed text-muted-foreground">
			You have used today's questions. Lessons and reviews still work.
		</p>
	{/if}
	{#key `${home.level}/${subject}`}
		<TopicList {home} {topics} {from} label="{SUBJECTS[subject].name} topics" />
	{/key}
</Panel>
