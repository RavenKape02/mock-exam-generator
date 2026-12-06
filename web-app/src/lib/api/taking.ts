// Taking an exam: the paper (never with keys or explanations) and the progress saved on it.

import type { ExamRecord, Passage, PaperQuestion, SubjectSlug } from '#lib/types.js';
import { api } from './client.js';

export interface PaperItem {
	/** Position in the whole exam, from 0 */
	index: number;
	/** Number inside its subject, from 1 */
	n: number;
	subject: SubjectSlug;
	question: PaperQuestion;
}

export interface PaperSection {
	slug: SubjectSlug;
	minutes: number;
	items: PaperItem[];
}

/** Where the student is. The paper sends it back as saved; the page saves it as it changes. */
export interface Progress {
	/** Option label by question id; a blank is left out */
	answers: Record<string, string>;
	/** Flagged question ids */
	flags: string[];
	/** Index of the question on screen */
	current: number;
	/** Subjects whose intro the student has passed */
	startedSubjects: SubjectSlug[];
	timerOn: boolean;
	/** Time left on the exam clock; null before the first save */
	msLeft: number | null;
}

export interface Paper {
	record: ExamRecord;
	sections: PaperSection[];
	/** Passages by id, sent once and referenced by each question's `passageId` */
	passages: Record<string, Passage>;
	progress: Progress;
}

export function getPaper(id: string, signal?: AbortSignal): Promise<Paper> {
	return api<Paper>(`exams/${encodeURIComponent(id)}/paper`, { signal });
}

/**
 * Save where the student is. With `keepalive` the request outlives the page, for saving when
 * the tab is hidden or closed (fetch, since a beacon cannot send the session token).
 */
export function saveProgress(
	id: string,
	progress: Progress,
	options: { keepalive?: boolean } = {}
): Promise<void> {
	return api<void>(`exams/${encodeURIComponent(id)}/progress`, {
		method: 'PUT',
		body: progress,
		keepalive: options.keepalive
	});
}

export interface Submission {
	/** Option label by question id; a blank is left out */
	answers: Record<string, string>;
	/** Time left on the clock; null while the timer is off */
	msLeft: number | null;
	/** `time-up` when the page submits by itself because the clock ran out */
	reason: 'submit' | 'time-up';
}

/** Grade the exam. Repeating it is harmless: the server returns the same record. */
export function submitExam(id: string, submission: Submission): Promise<ExamRecord> {
	return api<ExamRecord>(`exams/${encodeURIComponent(id)}/submit`, {
		method: 'POST',
		body: submission
	});
}
