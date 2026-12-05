// Topics by level and subject. They belong to a (level, subject) pair: the same subject slug
// can have different topics at each level. The API's catalog is the source once it has loaded;
// until then (or when the API is down) the college list below, from the college bank's
// TOPICS.md, stands in. Kept apart from the question data so pages that only show topic names
// don't download the sample questions.

import { catalogLevel } from '#lib/api/catalog.svelte.js';
import type { ExamLevel, SubjectSlug, Topic } from '#lib/types.js';

const COLLEGE_TOPICS: Partial<Record<SubjectSlug, Topic[]>> = {
	math: [
		{ slug: 'arithmetic', name: 'Arithmetic and Number Sense' },
		{ slug: 'algebra', name: 'Algebra' },
		{ slug: 'geometry', name: 'Geometry' },
		{ slug: 'statistics', name: 'Statistics and Probability' },
		{ slug: 'trigonometry', name: 'Trigonometry' }
	],
	science: [
		{ slug: 'earth-science', name: 'Earth Science' },
		{ slug: 'biology', name: 'Biology' },
		{ slug: 'chemistry', name: 'Chemistry' },
		{ slug: 'physics', name: 'Physics' },
		{ slug: 'astronomy', name: 'Astronomy' }
	],
	reading: [
		{ slug: 'main-idea', name: 'Main Idea and Title' },
		{ slug: 'details', name: 'Details and Evidence' },
		{ slug: 'word-meaning', name: 'Word Meaning from Context' },
		{ slug: 'inference', name: 'Inference and Conclusions' },
		{ slug: 'author-purpose', name: "Author's Purpose and Point of View" },
		{ slug: 'literary-devices', name: 'Literary Devices and Criticism' }
	],
	language: [
		{ slug: 'english-vocabulary', name: 'English Vocabulary' },
		{ slug: 'english-grammar', name: 'English Grammar and Usage' },
		{ slug: 'filipino-vocabulary', name: 'Filipino Vocabulary (Talasalitaan)' },
		{ slug: 'filipino-grammar', name: 'Filipino Grammar (Gramatika)' }
	]
};

const FALLBACK: Record<ExamLevel, Partial<Record<SubjectSlug, Topic[]>>> = {
	college: COLLEGE_TOPICS,
	high_school: {}
};

export function topicsFor(level: ExamLevel, subject: SubjectSlug): Topic[] {
	const loaded = catalogLevel(level)?.subjects.find((s) => s.slug === subject);
	return loaded?.topics ?? FALLBACK[level][subject] ?? [];
}

/** The topic's name, or its slug when the topic is unknown. */
export function topicName(level: ExamLevel, subject: SubjectSlug, slug: string): string {
	return topicsFor(level, subject).find((t) => t.slug === slug)?.name ?? slug;
}
