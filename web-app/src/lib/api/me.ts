// The signed-in user as GET /api/me describes them. No name or email: Clerk keeps those.

import type { RunKind } from '#lib/learn/types.js';
import type {
	ExamLevel,
	ExamMode,
	ExamRecord,
	ExamType,
	PracticeSource,
	QuestionCount,
	SubjectSlug,
	Usage
} from '#lib/types.js';
import { api } from './client.js';
import type { MyReport } from './reports.js';

export type Role = 'student' | 'admin';

export interface UserSettings {
	defaultCount: QuestionCount;
	timerOnByDefault: boolean;
	/** The exam day the study plan counts down to (YYYY-MM-DD, Manila), or null when not set */
	examDate: string | null;
	/** A short vibration on Check in Learn, on phones that can */
	buzz: boolean;
}

export interface Me {
	/** Shows or hides admin links. The server still checks admin access on every admin call. */
	role: Role;
	/** A study account: the API refuses to delete it, so Settings gives an email address instead. */
	isTestAccount: boolean;
	settings: UserSettings;
	usage: Usage;
	/** Finished exams only */
	examCount: number;
}

// ---- Download my data. Wire format: api/src/oplan_api/schemas/my_data.py ----

/** One answer of a submitted exam. The right answer and the question text are left out. */
export interface ExportAnswer {
	/** The number the student saw in the exam, from 1 */
	n: number;
	subject: SubjectSlug;
	/** The topic's slug */
	topic: string;
	questionId: string;
	/** null when it was left blank */
	chosen: string | null;
	correct: boolean;
	flagged: boolean;
}

/** An exam the student discarded: never graded, so it has no record or answers. */
export interface ExportDiscardedExam {
	id: string;
	level: ExamLevel;
	type: ExamType;
	subject: SubjectSlug | null;
	mode: ExamMode;
	/** Practice only, else null */
	source: PracticeSource | null;
	/** The slug of the one topic a practice kept to, or null */
	topic: string | null;
	/** The exam a practice retried mistakes from, or null */
	fromExam: string | null;
	perSubject: number;
	questionCount: number;
	/** Whether the timer was on when it started */
	timed: boolean;
	createdAt: string;
	discardedAt: string;
}

/** A question in Daily review. */
export interface ExportReview {
	questionId: string;
	/** Right answers in a row on review days, 0 to 3; 3 means done */
	stage: number;
	/** Manila day it comes back, or null once done */
	dueOn: string | null;
	lastAnswerAt: string;
}

export interface ExportQuickSet {
	id: string;
	subject: SubjectSlug;
	/** The topic's slug */
	topic: string;
	questionIds: string[];
	createdAt: string;
}

/** One answer in Learn: a question from the bank, or a step of a lesson. */
export interface ExportLearnAnswer {
	kind: RunKind;
	subject: SubjectSlug;
	topic: string;
	/** null for a lesson step */
	questionId: string | null;
	/** Lesson steps only, else null */
	lessonId: string | null;
	stepId: string | null;
	/** null for a lesson step, and while the question is in the open exam */
	chosen: string | null;
	correct: boolean;
	answeredAt: string;
}

export interface ExportLearnFinish {
	kind: RunKind;
	level: ExamLevel;
	/** null for a Daily review, which mixes topics */
	subject: SubjectSlug | null;
	topic: string | null;
	/** Lessons only, else null */
	lessonId: string | null;
	finishedAt: string;
}

/** What the server stores about the signed-in user, for them to keep. Lists are newest first. */
export interface MyData {
	exportedAt: string;
	/** A sentence or two on what the file holds and what it leaves out */
	about: string;
	account: {
		createdAt: string;
		lastActiveAt: string;
		isTestAccount: boolean;
		settings: UserSettings;
	};
	/** `answers` is empty until the exam is submitted */
	exams: { record: ExamRecord; answers: ExportAnswer[] }[];
	discardedExams: ExportDiscardedExam[];
	/** Questions started per day (Philippine time) */
	usage: { day: string; questions: number }[];
	seenQuestions: {
		questionId: string;
		firstSeenAt: string;
		lastSeenAt: string;
		timesSeen: number;
	}[];
	savedQuestions: { questionId: string; examId: string; savedAt: string }[];
	reports: (MyReport & { questionId: string; examId: string })[];
	reviews: ExportReview[];
	quickSets: ExportQuickSet[];
	learnAnswers: ExportLearnAnswer[];
	learnFinishes: ExportLearnFinish[];
}

export function getMe(signal?: AbortSignal): Promise<Me> {
	return api<Me>('me', { signal });
}

/** Change one or more settings; the answer is the settings as saved. */
export function updateSettings(changes: Partial<UserSettings>): Promise<UserSettings> {
	return api<UserSettings>('me/settings', { method: 'PATCH', body: changes });
}

/** A long history on a slow phone takes longer than the usual time limit allows. */
const EXPORT_TIMEOUT_MS = 60_000;

/** Everything in "Download my data". The page turns it into a file. */
export function exportMyData(): Promise<MyData> {
	return api<MyData>('me/export', { timeout: EXPORT_TIMEOUT_MS });
}

/**
 * Delete the account here and at Clerk. Nothing is deleted if Clerk fails (502 `clerk_failed`),
 * so the student can try again. A study account is always refused (403 `study_account`).
 */
export function deleteAccount(): Promise<void> {
	return api<void>('me', { method: 'DELETE', body: { confirm: 'DELETE' } });
}
