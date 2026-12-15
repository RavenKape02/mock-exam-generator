// Small helpers on an exam record from the API: its score, its title and its weakest topics.

import { levelName } from './levels.js';
import { SUBJECTS } from './subjects.js';
import { topicName } from './topics.js';
import type { ExamRecord } from '#lib/types.js';

export function examScore(e: ExamRecord) {
	const correct = e.subjects.reduce((n, s) => n + s.correct, 0);
	const total = e.subjects.reduce((n, s) => n + s.total, 0);
	return { correct, total, percent: total ? Math.round((correct / total) * 100) : 0 };
}

/** "College entrance full mock exam" or "College entrance Mathematics" */
export function examTitle(e: ExamRecord): string {
	const level = levelName(e.level);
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
