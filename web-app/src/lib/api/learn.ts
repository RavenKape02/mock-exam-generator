// The Learn tab: today's numbers, Daily review, Quick 5, and sending answers.
// Wire format: api/src/oplan_api/schemas/learn.py and learn_home.py.
//
// Unlike an exam, these questions come with their answers, so Check needs no round trip. Pages
// save answers through lib/state/learn-outbox.ts, never by calling `syncLearn` themselves.

import type { LearnQuestion } from '#lib/learn/types.js';
import type { ExamLevel, Passage, SubjectSlug, Usage } from '#lib/types.js';
import { api } from './client.js';

/** How well a topic is going, from its last 10 answers. */
export type TopicState = 'new' | 'learning' | 'good' | 'mastered';

export interface LearnTopic {
	subject: SubjectSlug;
	/** The topic's slug */
	topic: string;
	state: TopicState;
	/** Answers the state is based on, 0 to 10 */
	answered: number;
	correct: number;
	/** 0 is the weakest topic of the level */
	rank: number;
	/** Questions Quick 5 can still give */
	newLeft: number;
	/** The topic's half-done Quick 5 from today: it goes on uncharged, also with nothing new left */
	openSet: QuickSize | null;
}

/** How many questions a Quick 5 has, up to 5, and how many are still to answer */
export interface QuickSize {
	size: number;
	left: number;
}

/** Everything the Learn tab shows for one level. */
export interface LearnHome {
	level: ExamLevel;
	/** The same at both levels */
	streak: { days: number; todayDone: boolean };
	/** `left` is what today's review still holds, after the daily cap */
	review: { left: number; doneToday: number };
	mock: {
		due: boolean;
		doneToday: boolean;
		/** Manila day (YYYY-MM-DD) of the last submitted mock exam */
		lastOn: string | null;
		/** The exam in progress at this level, when it is a mock */
		openExamId: string | null;
	};
	/** The latest lesson or Quick 5 finished today. `lessonId` is null for a Quick 5 */
	topicDone: {
		kind: 'lesson' | 'quick5';
		subject: SubjectSlug;
		topic: string;
		lessonId: string | null;
		/** How many questions the Quick 5 had; null for a lesson */
		size: number | null;
	} | null;
	/** Manila day (YYYY-MM-DD) */
	examDate: string | null;
	/** null with no exam date, or once it has passed */
	daysLeft: number | null;
	/** Every active topic of the level, in catalog order */
	topics: LearnTopic[];
	finishedLessons: string[];
	usage: Usage;
}

export interface LearnReview {
	questions: LearnQuestion[];
	/** By passage id */
	passages: Record<string, Passage>;
}

export interface QuickSet extends LearnReview {
	/** Can be an older, unfinished set's id: always use this one, not the id that was sent */
	id: string;
	subject: SubjectSlug;
	topic: string;
	/** Questions answered before, and whether each was right. They are not in `questions` */
	answered: Record<string, boolean>;
	usage: Usage;
}

/** One answer to save. `id` is made on the device, so sending it twice changes nothing. */
export type LearnAnswer = {
	id: string;
	/** ISO time on this device's clock; the server only uses how long ago it was */
	at: string;
} & (
	| { kind: 'review'; questionId: string; chosen: string }
	| { kind: 'quick5'; setId: string; questionId: string; chosen: string }
	| { kind: 'lesson'; lessonId: string; stepId: string; correct: boolean }
);

/** A finished run. For a Quick 5, `id` is the set's id. */
export type LearnFinish = { id: string; at: string } & (
	{ kind: 'review'; level: ExamLevel } | { kind: 'quick5' } | { kind: 'lesson'; lessonId: string }
);

export interface SyncResult {
	saved: string[];
	/** Refused for good: sending them again gives the same answer */
	rejected: { id: string; code: string }[];
}

export function getLearnHome(level: ExamLevel, signal?: AbortSignal): Promise<LearnHome> {
	return api<LearnHome>('learn', { query: { level }, signal });
}

/** Today's review questions; empty when nothing is due. */
export function getReview(level: ExamLevel, signal?: AbortSignal): Promise<LearnReview> {
	return api<LearnReview>('learn/review', { query: { level }, signal });
}

/**
 * Start a Quick 5, or get back the one with this `id`, uncharged. 409 `no_new_questions` when the
 * topic has none left, 409 `daily_limit` when today's limit has no room.
 */
export function startQuick5(body: {
	id: string;
	level: ExamLevel;
	subject: SubjectSlug;
	topic: string;
}): Promise<QuickSet> {
	return api<QuickSet>('learn/quick-5', { method: 'POST', body });
}

/**
 * Send answers and finishes. `sentAt` is added here on every call: the server works out each
 * answer's age from it, so a stored batch must never carry an old one.
 */
export function syncLearn(
	batch: { answers: LearnAnswer[]; finishes: LearnFinish[] },
	{ keepalive }: { keepalive?: boolean } = {}
): Promise<SyncResult> {
	return api<SyncResult>('learn/sync', {
		method: 'POST',
		body: { sentAt: new Date().toISOString(), ...batch },
		keepalive,
		// Also with keepalive: the page may come back, and a stalled request would hold up the rest.
		timeout: 20_000,
		// It runs in the background: an ended session must not pull the student off their lesson.
		onSignedOut: 'throw'
	});
}
