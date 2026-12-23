// Which run the address asks for: /app/learn/play?lesson=…, ?quick=… or ?review=….

import { catalogLevel } from '#lib/api/catalog.svelte.js';
import { AVAILABLE } from '#lib/learn/lessons/load.js';
import type { LessonInfo } from '#lib/learn/types.js';
import type { ExamLevel, SubjectSlug } from '#lib/types.js';

export type RunRequest =
	| { kind: 'lesson'; level: ExamLevel; lesson: LessonInfo }
	| { kind: 'quick5'; level: ExamLevel; subject: SubjectSlug; topic: string; name: string }
	| { kind: 'review'; level: ExamLevel };

/** What the address asks for, without the Quick 5's set id: a new one is a new run. */
export function runKey(params: Pick<URLSearchParams, 'getAll'>): string {
	return ['lesson', 'quick', 'review']
		.flatMap((name) => params.getAll(name).map((value) => `${name}=${value}`))
		.join('&');
}

/** null when there is no such lesson, topic or level, or the level is not open yet. */
export function readRequest(key: string): RunRequest | null {
	const [, kind, value] = /^(lesson|quick|review)=([^&]+)$/.exec(key) ?? [];
	if (!kind) return null;
	const [levelSlug, subjectSlug, topicSlug, ...rest] = value.split('/');
	const level = catalogLevel(levelSlug as ExamLevel);
	if (!level?.isOpen) return null;

	if (kind === 'review') return subjectSlug === undefined ? { kind, level: level.slug } : null;
	if (kind === 'lesson') {
		const lesson = AVAILABLE.find(({ id }) => id === value);
		return lesson ? { kind, level: level.slug, lesson } : null;
	}
	const subject = level.subjects.find(({ slug }) => slug === subjectSlug);
	const topic = subject?.topics.find(({ slug }) => slug === topicSlug);
	if (!subject || !topic || rest.length) return null;
	return {
		kind: 'quick5',
		level: level.slug,
		subject: subject.slug,
		topic: topic.slug,
		name: topic.name
	};
}

/** `size`: how many questions a Quick 5 has, up to 5. Not known until it has loaded. */
export function titleOf(request: RunRequest, size?: number): string {
	if (request.kind === 'lesson') return request.lesson.title;
	return request.kind === 'review'
		? 'Daily review'
		: `Quick ${size ?? 'questions'}: ${request.name}`;
}
