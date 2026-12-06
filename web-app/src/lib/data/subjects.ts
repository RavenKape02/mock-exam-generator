// Subjects and their display colours. The API's catalog names each level's subjects; these are the
// fallback names and the colours, which the catalog does not carry.

import type { ExamLevel, Subject, SubjectSlug } from '#lib/types.js';

export const SUBJECTS: Record<SubjectSlug, Subject> = {
	math: { slug: 'math', name: 'Mathematics', short: 'Math', color: 'var(--subject-math)' },
	science: { slug: 'science', name: 'Science', short: 'Science', color: 'var(--subject-science)' },
	reading: {
		slug: 'reading',
		name: 'Reading Comprehension',
		short: 'Reading',
		color: 'var(--subject-reading)'
	},
	language: {
		slug: 'language',
		name: 'Language Proficiency',
		short: 'Language',
		color: 'var(--subject-language)'
	},
	english: { slug: 'english', name: 'English', short: 'English', color: 'var(--subject-reading)' },
	abstract: {
		slug: 'abstract',
		name: 'Abstract Reasoning',
		short: 'Abstract',
		color: 'var(--subject-language)'
	}
};

/** Each level's subjects, in exam order. */
export const LEVEL_SUBJECTS: Record<ExamLevel, SubjectSlug[]> = {
	college: ['math', 'science', 'reading', 'language'],
	high_school: ['science', 'math', 'english', 'abstract']
};

/** The questions-per-subject choices a student can set as their default. */
export const QUESTION_COUNTS = [10, 20, 30, 40, 50, 60] as const;
