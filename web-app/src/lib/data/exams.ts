// Small helpers on an exam record from the API: its score, its title, its weakest topics and its
// mistakes, and the New exam links that practice them.

import { resolve } from '$app/paths';
import { levelName } from './levels.js';
import { SUBJECTS } from './subjects.js';
import { topicName } from './topics.js';
import type { ExamLevel, ExamRecord, SubjectSlug } from '#lib/types.js';

export function examScore(e: ExamRecord) {
	const correct = e.subjects.reduce((n, s) => n + s.correct, 0);
	const total = e.subjects.reduce((n, s) => n + s.total, 0);
	return { correct, total, percent: total ? Math.round((correct / total) * 100) : 0 };
}

/**
 * "College entrance full mock exam" or "College entrance Mathematics". A practice reads
 * "College entrance practice: Mathematics", or names its topic ("…practice: Fractions"), or its
 * mistakes ("…practice: Mathematics mistakes", "…practice: mistakes" for every subject).
 */
export function examTitle(e: ExamRecord): string {
	const level = levelName(e.level);
	if (e.mode === 'practice') {
		const subject = e.subject ? SUBJECTS[e.subject].name : null;
		if (e.source === 'mistakes')
			return subject ? `${level} practice: ${subject} mistakes` : `${level} practice: mistakes`;
		if (e.topic && e.subject) return `${level} practice: ${topicName(e.level, e.subject, e.topic)}`;
		return subject ? `${level} practice: ${subject}` : `${level} practice`;
	}
	return e.type === 'full' ? `${level} full mock exam` : `${level} ${SUBJECTS[e.subject!].name}`;
}

/** The exam's weakest topics, lowest share correct first. Topics answered all right are not weak. */
export function weakTopics(e: ExamRecord, limit = 4) {
	return e.topics
		.filter((t) => t.total > 0 && t.correct < t.total)
		.sort((a, b) => a.correct / a.total - b.correct / b.total)
		.slice(0, limit)
		.map((t) => ({
			...t,
			name: topicName(e.level, t.subject, t.topic),
			percent: Math.round((t.correct / t.total) * 100)
		}));
}

/**
 * New exam, filled in as a practice of new questions on one topic. The page drops a level,
 * subject or topic it does not know, so an old link still opens a working form.
 */
export function topicPracticeHref(level: ExamLevel, subject: SubjectSlug, topic: string): string {
	const query = new URLSearchParams({ mode: 'practice', level, subject, topic });
	return `${resolve('app/exams/new')}?${query}`;
}

/** An exam's mistakes: the questions graded wrong or left blank. */
export function examMistakes(e: ExamRecord): number {
	return e.subjects.reduce((n, s) => n + s.total - s.correct, 0);
}

/**
 * New exam, filled in as a practice of the student's mistakes in one level: from one finished
 * exam with `fromExam`, else from all their exams of the level.
 */
export function mistakesPracticeHref(level: ExamLevel, fromExam?: string): string {
	const query = new URLSearchParams({ mode: 'practice', source: 'mistakes', level });
	if (fromExam) query.set('fromExam', fromExam);
	return `${resolve('app/exams/new')}?${query}`;
}
