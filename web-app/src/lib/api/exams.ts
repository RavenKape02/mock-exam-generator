// A student's exams: planning and starting one, and listing or discarding them.

import type {
	ExamLevel,
	ExamRecord,
	ExamType,
	QuestionCount,
	SubjectSlug,
	Usage
} from '#lib/types.js';
import { clearBackup } from '#lib/state/exam-backup.js';
import { api } from './client.js';

export interface PlanTopic {
	slug: string;
	name: string;
	/** Questions this topic gets */
	count: number;
	/** Share answered wrong in past exams, 0 to 1; null with no answers yet */
	missed: number | null;
	/** Servable questions the student has never seen, not counting their exam in progress */
	unseen: number;
}

export interface PlanSubject {
	slug: SubjectSlug;
	topics: PlanTopic[];
	/** Questions this subject gets (fewer than asked when it runs short) */
	total: number;
	minutes: number;
	/** Servable questions the student has never seen, not counting their exam in progress */
	unseen: number;
	/** Picked questions the student has seen before */
	repeats: number;
	/** How many fewer than asked the subject could get */
	shortBy: number;
}

/** The split New exam previews: built the same way `POST /exams` builds the exam. */
export interface ExamPlan {
	subjects: PlanSubject[];
	total: number;
	minutes: number;
	usage: Usage;
	/** Sum of the subjects' repeats */
	repeats: number;
	/** Sum of the subjects' shortfalls */
	shortBy: number;
	/** Questions starting this exam takes from today's limit */
	charge: number;
}

export interface ExamChoice {
	level: ExamLevel;
	type: ExamType;
	/** One-subject exams only */
	subject?: SubjectSlug;
	perSubject: QuestionCount;
}

export function getPlan(choice: ExamChoice, signal?: AbortSignal): Promise<ExamPlan> {
	return api<ExamPlan>('exams/plan', { query: { ...choice }, signal });
}

export interface CreatedExam {
	id: string;
	/** Questions each subject came out short (usually 0) */
	shortBy: Partial<Record<SubjectSlug, number>>;
}

/**
 * Start an exam. The Turnstile token is single-use. Building it picks every question, so it gets
 * the 30 s the server's host allows rather than the usual 20 s.
 */
export function createExam(
	choice: ExamChoice & { timed: boolean; turnstileToken: string }
): Promise<CreatedExam> {
	return api<CreatedExam>('exams', { method: 'POST', body: choice, timeout: 30_000 });
}

export interface ExamPage {
	items: ExamRecord[];
	/** null on the last page */
	nextCursor: string | null;
}

export interface ExamQuery {
	status?: 'in-progress' | 'done';
	type?: ExamType;
	level?: ExamLevel;
	/** 1 to 100, default 20 */
	limit?: number;
	cursor?: string | null;
}

/** The student's exams, newest first. Abandoned exams are never listed. */
export function listExams(query: ExamQuery = {}, signal?: AbortSignal): Promise<ExamPage> {
	return api<ExamPage>('exams', { query: { ...query }, signal });
}

/**
 * Discard an in-progress exam. Its questions stay counted against today's limit. The copy of its
 * answers kept on this device goes too, whichever screen discarded it.
 */
export async function abandonExam(id: string): Promise<void> {
	await api<void>(`exams/${encodeURIComponent(id)}`, { method: 'DELETE' });
	clearBackup(id);
}
