// Question reports: a student flags a question of their own submitted exam as wrong or unclear,
// and admins resolve or dismiss the reports. Wire format: api/src/oplan_api/schemas/reports.py
// and schemas/admin/reports.py.

import type { ExamLevel, SubjectSlug } from '#lib/types.js';
import { api } from './client.js';

export type ReportReason =
	'answer_key_wrong' | 'question_error' | 'unclear' | 'figure_problem' | 'other';
export type ReportStatus = 'open' | 'resolved' | 'dismissed';

/** At most this many characters in a student's note (counted after trimming). */
export const NOTE_MAX = 500;
/** At most this many characters in an admin's resolution note. */
export const RESOLUTION_NOTE_MAX = 1000;

/**
 * A student's latest report on a question (an open one first): what they said, when they first
 * said it, and what happened to it.
 */
export interface MyReport {
	reason: ReportReason;
	note: string | null;
	reportedAt: string;
	/** `open` until an admin resolves (fixed) or dismisses (kept as it is) the report */
	status: ReportStatus;
	/**
	 * Resolved because the question was fixed. A report resolved before resolving meant that (it
	 * may have been right as it was) is `resolved` with this false: say it was checked, not fixed.
	 */
	fixed: boolean;
	/** When it was resolved or dismissed; null while open */
	closedAt: string | null;
	/**
	 * The admin's note to the student. Null unless it was written for them and the report's own
	 * exam is submitted.
	 */
	resolutionNote: string | null;
}

export interface ReportInput {
	reason: ReportReason;
	/** Trimmed on the server; blank is saved as none */
	note?: string | null;
}

/**
 * Report question `index` (0-based, the item's `index`) of your own exam, submitted or still in
 * progress. Reporting the same question again changes the open report's reason and note.
 * 404 when the exam is not yours or has no such item, 409 `exam_abandoned` for a discarded
 * exam, 429 when reports come too fast. 422 `validation` for a bad reason or a note over 500
 * characters (with `details.errors`), or, with no details, for `answer_key_wrong` on an exam in
 * progress before that question's key was shown (a mock, or a practice answer not checked yet).
 * `onSignedOut: 'throw'` keeps an exam page from leaving for the log-in page.
 */
export function reportItem(
	examId: string,
	index: number,
	report: ReportInput,
	options: { onSignedOut?: 'login' | 'throw' } = {}
): Promise<MyReport> {
	return api<MyReport>(`exams/${encodeURIComponent(examId)}/items/${index}/report`, {
		method: 'POST',
		body: report,
		onSignedOut: options.onSignedOut
	});
}

/** One of your reports in "Your reports" (Settings), with the exam question it came from. */
export interface MyReportRow extends MyReport {
	id: number;
	/** The exam you reported it from */
	examId: string;
	/**
	 * That exam now: a report can be sent while it is being taken, and it may be discarded later.
	 * Only a done exam has a review to link to.
	 */
	examStatus: 'in-progress' | 'done' | 'abandoned';
	/** The question's position in that exam, from 0 */
	index: number;
	/** The question's number in that exam, from 1 */
	n: number;
	subject: SubjectSlug;
	/** The start of the question, on one line */
	stem: string;
}

/** Your reports, newest first: the latest 50, whatever their status. */
export function listMyReports(signal?: AbortSignal): Promise<{ items: MyReportRow[] }> {
	return api<{ items: MyReportRow[] }>('me/reports', { signal });
}

/** One report as the admin pages see it. The student who sent it is not included. */
export interface AdminReport {
	id: number;
	questionId: string;
	level: ExamLevel;
	subject: SubjectSlug;
	/** Topic slug */
	topic: string;
	/** Topic display name */
	topicName: string;
	/** The start of the question, on one line */
	stem: string;
	reason: ReportReason;
	note: string | null;
	status: ReportStatus;
	/** Open reports on the same question, from every student (this one included if open) */
	openCount: number;
	createdAt: string;
	resolvedAt: string | null;
	/** The admin's Clerk id */
	resolvedBy: string | null;
	resolutionNote: string | null;
}

export interface AdminReportPage {
	/** Newest first */
	items: AdminReport[];
	/** Every match, not just this page */
	total: number;
	/** null on the last page */
	nextCursor: string | null;
}

export interface AdminReportQuery {
	/** Default `open` */
	status?: ReportStatus;
	level?: ExamLevel;
	reason?: ReportReason;
	/** 1 to 100, default 50 */
	limit?: number;
	cursor?: string | null;
}

/** The report queue, newest first, a page at a time. */
export function listReports(
	query: AdminReportQuery,
	signal?: AbortSignal
): Promise<AdminReportPage> {
	return api<AdminReportPage>('admin/reports', { query: { ...query }, signal });
}

/** Every report on one question, newest first, whatever its status. 404 for no such question. */
export function getQuestionReports(
	questionId: string,
	signal?: AbortSignal
): Promise<{ items: AdminReport[] }> {
	return api<{ items: AdminReport[] }>(
		`admin/questions/${encodeURIComponent(questionId)}/reports`,
		{ signal }
	);
}

/**
 * Close an open report: `resolve` when the question was fixed (edit it separately; the student is
 * told it was fixed), `dismiss` when nothing was wrong. 409 `report_closed` if it was already
 * closed.
 */
export function closeReport(
	id: number,
	action: 'resolve' | 'dismiss',
	note?: string
): Promise<AdminReport> {
	return api<AdminReport>(`admin/reports/${id}/${action}`, {
		method: 'POST',
		body: note?.trim() ? { note: note.trim() } : undefined
	});
}
