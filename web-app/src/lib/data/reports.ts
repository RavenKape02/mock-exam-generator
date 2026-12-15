// How report reasons and statuses read on screen. Students get full sentences; the admin
// queue gets short labels.
import type { ReportReason, ReportStatus } from '#lib/api/reports.js';

export const REPORT_REASONS: ReportReason[] = [
	'answer_key_wrong',
	'question_error',
	'unclear',
	'figure_problem',
	'other'
];

/** The choices in the student's report dialog. */
export const REASON_SENTENCES: Record<ReportReason, string> = {
	answer_key_wrong: 'The answer key is wrong',
	question_error: 'The question has a mistake or typo',
	unclear: 'The question is unclear',
	figure_problem: 'The figure is missing or wrong',
	other: 'Something else'
};

/** A report's status as the student reads it ("Your reports" in Settings). */
export const STUDENT_STATUS: Record<ReportStatus, string> = {
	open: 'Waiting for a check',
	resolved: 'Fixed',
	dismissed: 'No change'
};

/** Short labels for the admin pages. */
export const REASON_LABELS: Record<ReportReason, string> = {
	answer_key_wrong: 'Answer key wrong',
	question_error: 'Mistake or typo',
	unclear: 'Unclear',
	figure_problem: 'Figure problem',
	other: 'Other'
};

export const STATUS_LABELS: Record<ReportStatus, string> = {
	open: 'Open',
	resolved: 'Resolved',
	dismissed: 'Dismissed'
};
