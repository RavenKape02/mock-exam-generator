// Today's plan on the Learn tab: up to three tasks, worked out from GET /api/learn.
// Pure, and only type imports from #lib, so scripts/check-learn.mjs can run it with bun.

import type { LearnHome, LearnTopic, QuickSize } from '#lib/api/learn.js';
import type { SubjectSlug, Usage } from '#lib/types.js';
import { lessonsFor } from './lessons/index.js';
import type { LessonId, LessonInfo } from './types.js';

export type PlanTask =
	/** `count` is what is left, or once done, how many were reviewed today */
	| { kind: 'review'; count: number; done: boolean }
	| { kind: 'lesson'; lesson: LessonInfo; subject: SubjectSlug; topic: string; done: boolean }
	| (QuickSize & { kind: 'quick5'; subject: SubjectSlug; topic: string; done: boolean })
	| { kind: 'mock'; openExamId: string | null; done: boolean };

const QUICK_SIZE = 5;

/** The Quick 5 a topic gives now: the half-done one from today, else a new one, if it has any. */
export function quickOf(
	{ openSet, newLeft }: Pick<LearnTopic, 'openSet' | 'newLeft'>,
	usage: Usage
): QuickSize | null {
	if (openSet) return openSet;
	const size = Math.min(QUICK_SIZE, newLeft, usage.left);
	return size > 0 ? { size, left: size } : null;
}

function reviewTask({ review }: LearnHome): PlanTask | null {
	if (review.left > 0) return { kind: 'review', count: review.left, done: false };
	if (review.doneToday > 0) return { kind: 'review', count: review.doneToday, done: true };
	return null;
}

/**
 * The weakest topic with something to do: its next lesson, else a Quick 5. Once one was finished
 * today it stays on the plan as done, so the task does not turn into a new one.
 */
function topicTask(home: LearnHome, lessons: readonly LessonInfo[]): PlanTask | null {
	const { topicDone, usage } = home;
	if (topicDone) {
		const { subject, topic, lessonId } = topicDone;
		if (lessonId === null) {
			const size = topicDone.size ?? QUICK_SIZE;
			return { kind: 'quick5', size, left: 0, subject, topic, done: true };
		}
		// A lesson can leave the app after someone finished it.
		const lesson = lessons.find((l) => l.id === lessonId) ?? {
			id: lessonId as LessonId,
			title: 'Lesson'
		};
		return { kind: 'lesson', lesson, subject, topic, done: true };
	}
	const finished = new Set(home.finishedLessons);
	for (const weak of home.topics.toSorted((a, b) => a.rank - b.rank)) {
		const { subject, topic } = weak;
		const lesson = lessonsFor(lessons, home.level, subject, topic).find((l) => !finished.has(l.id));
		if (lesson) return { kind: 'lesson', lesson, subject, topic, done: false };
		const quick = quickOf(weak, usage);
		if (quick) return { kind: 'quick5', ...quick, subject, topic, done: false };
	}
	return null;
}

function mockTask({ mock }: LearnHome): PlanTask | null {
	if (mock.doneToday) return { kind: 'mock', openExamId: null, done: true };
	// An open mock is worth finishing even when the next one is not due yet.
	if (!mock.due && !mock.openExamId) return null;
	return { kind: 'mock', openExamId: mock.openExamId, done: false };
}

/** Today's tasks, in the order to do them. */
export function planToday(home: LearnHome, lessons: readonly LessonInfo[]): PlanTask[] {
	return [reviewTask(home), topicTask(home, lessons), mockTask(home)].filter((t) => t !== null);
}

/** The streak to show on the finish screen, before the server has the finish. */
export function streakAfterFinish(streak: { days: number; todayDone: boolean }): number {
	return streak.todayDone ? streak.days : streak.days + 1;
}
