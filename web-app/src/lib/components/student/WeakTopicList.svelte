<script lang="ts">
	// Weak topics as links: each row opens New exam set up to practice that one topic.
	// Used by the Results focus panel and the Progress "Weakest topics" panel. Put it inside a
	// Panel (an @container): the trailing "Practice" word shows from 20rem of card width up.
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import { topicPracticeHref } from '#lib/data/exams.js';
	import { SUBJECTS } from '#lib/data/subjects.js';
	import type { ExamLevel, SubjectSlug } from '#lib/types.js';

	interface Topic {
		subject: SubjectSlug;
		/** The topic's slug */
		topic: string;
		/** The topic's display name */
		name: string;
		correct: number;
		total: number;
		percent: number;
	}

	interface Props {
		topics: Topic[];
		/** The level these topics belong to, for the link */
		level: ExamLevel;
		/** The line under the name; "{c} of {t} right in {Subject}" by default */
		detail?: (t: Topic) => string;
	}

	let {
		topics,
		level,
		detail = (t) => `${t.correct} of ${t.total} right in ${SUBJECTS[t.subject].name}`
	}: Props = $props();
</script>

<!-- eslint-disable svelte/no-navigation-without-resolve -- topicPracticeHref() builds the link with resolve() -->
<ol class="flex flex-col gap-2">
	{#each topics as t (t.subject + t.topic)}
		<li>
			<a
				href={topicPracticeHref(level, t.subject, t.topic)}
				class="group flex min-h-[52px] items-center gap-3 rounded-[14px] bg-muted px-3 py-2.5 transition-colors duration-150 hover:bg-secondary focus-visible:bg-secondary"
			>
				<span
					class="size-2 flex-none rounded-full"
					style:background={SUBJECTS[t.subject].color}
					aria-hidden="true"
				></span>
				<span class="flex min-w-0 flex-1 flex-col">
					<span class="truncate text-sm font-medium"
						><span class="sr-only">Practice </span>{t.name}</span
					>
					<span class="text-xs text-muted-foreground tabular">{detail(t)}</span>
				</span>
				<span class="text-sm font-semibold tabular">{t.percent}%</span>
				<span
					class="-mr-1 flex flex-none items-center gap-0.5 text-muted-foreground transition-colors duration-150 group-hover:text-foreground group-focus-visible:text-foreground print:hidden"
					aria-hidden="true"
				>
					<span class="hidden text-xs @xs:inline">Practice</span>
					<ChevronRight class="size-4" />
				</span>
			</a>
		</li>
	{/each}
</ol>
