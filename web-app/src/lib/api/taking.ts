// Taking an exam: the paper (never with keys or explanations, except for practice answers already
// checked), the progress saved on it, and checking a practice answer.

import type { ExamRecord, Passage, PaperQuestion, SubjectSlug } from '#lib/types.js';
import { api } from './client.js';
import type { ReportReason } from './reports.js';

export interface PaperItem {
	/** Position in the whole exam, from 0 */
	index: number;
	/** Number in the whole exam, from 1 (index + 1) */
	n: number;
	subject: SubjectSlug;
	question: PaperQuestion;
	/** Your open report on this question (from this exam or an earlier one), else null */
	report: PaperReport | null;
}

/**
 * An open report as the exam paper shows it: only what the student wrote and when. It never
 * says what happened to the report, so an admin's note can't reach a paper still being answered.
 */
export interface PaperReport {
	reason: ReportReason;
	note: string | null;
	reportedAt: string;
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
	/** How many progress saves the exam has had; sent back as `baseRev` */
	progressRev: number;
	/**
	 * The writer `tab` of the last save the server applied; null before any save. With
	 * `progressRev` it tells whether a copy kept on the device is newer (see exam-backup.ts).
	 */
	progressTab: string | null;
	/**
	 * The practice answers already locked with Check, with their keys and explanations; always
	 * empty for a mock. They win over the saved progress and the copy on this device.
	 */
	checks: CheckResult[];
}

/** One checked practice answer. A later key fix re-grades it, so `key` and `correct` can change. */
export interface CheckResult {
	/** Position in the whole exam, from 0 */
	index: number;
	/** The label locked in; a second Check returns the first one */
	chosen: string;
	key: string;
	correct: boolean;
	explanation: string | null;
}

/**
 * Who sent a save, so the server can order them. `tab` is a random id per opened exam page,
 * `seq` counts up with each save it sends, and `baseRev` is the `progressRev` it loaded. A save
 * from a page that fell behind another tab or device is refused with `progress_stale`.
 */
export interface Writer {
	tab: string;
	seq: number;
	baseRev: number;
}

export function getPaper(id: string, signal?: AbortSignal): Promise<Paper> {
	return api<Paper>(`exams/${encodeURIComponent(id)}/paper`, { signal });
}

// A request that stalls (a flaky mobile connection) fails after this long, so the page can retry
// instead of waiting on it forever. Submitting grades the whole exam, so it gets longer.
const SAVE_TIMEOUT_MS = 15_000;
const SUBMIT_TIMEOUT_MS = 30_000;

/**
 * Save where the student is. With `keepalive` the request outlives the page, for saving when
 * the tab is hidden or closed (fetch, since a beacon cannot send the session token); without
 * it, the save fails after 15 s. With no session it throws `unauthenticated` and stays on the page.
 */
export function saveProgress(
	id: string,
	progress: Progress & Writer,
	options: { keepalive?: boolean } = {}
): Promise<void> {
	return api<void>(`exams/${encodeURIComponent(id)}/progress`, {
		method: 'PUT',
		body: progress,
		keepalive: options.keepalive,
		timeout: options.keepalive ? 0 : SAVE_TIMEOUT_MS,
		onSignedOut: 'throw'
	});
}

/**
 * Lock a practice answer and see whether it is right. Checking again returns the first result,
 * whatever is sent. Refused with 409 `not_practice` for a mock, `exam_done` / `exam_abandoned`
 * once the exam is closed, and 422 `validation` for a label the question doesn't have. With no
 * session it throws `unauthenticated` and stays on the page.
 */
export function checkAnswer(id: string, index: number, chosen: string): Promise<CheckResult> {
	return api<CheckResult>(`exams/${encodeURIComponent(id)}/items/${index}/check`, {
		method: 'POST',
		body: { chosen },
		timeout: SAVE_TIMEOUT_MS,
		onSignedOut: 'throw'
	});
}

export interface Submission {
	/** Option label by question id; a blank is left out */
	answers: Record<string, string>;
	/**
	 * The ids of the questions flagged at the finish; an empty list means none. Left out, the
	 * server keeps the flags of the last progress save.
	 */
	flags?: string[];
	/** Time left on the clock; null while the timer is off */
	msLeft: number | null;
	/** `time-up` when the page submits by itself because the clock ran out */
	reason: 'submit' | 'time-up';
	/** As in `Writer`: a submit from a page that fell behind is refused with `progress_stale` */
	tab?: string;
	baseRev?: number;
}

/**
 * Grade the exam. Repeating it is harmless: the server returns the same record, so a submit that
 * timed out (after 30 s) can simply be tried again. With no session it throws `unauthenticated`
 * and stays on the page.
 */
export function submitExam(id: string, submission: Submission): Promise<ExamRecord> {
	return api<ExamRecord>(`exams/${encodeURIComponent(id)}/submit`, {
		method: 'POST',
		body: submission,
		timeout: SUBMIT_TIMEOUT_MS,
		onSignedOut: 'throw'
	});
}
