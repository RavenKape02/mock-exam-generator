// How report reasons and statuses read on screen. Students get full sentences; the admin
// queue gets short labels.
import type { MyReport, ReportReason, ReportStatus } from '#lib/api/reports.js';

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

/**
 * What happened to a report, as the student reads it: still waiting, fixed, kept as it is, or
 * (resolved before resolving meant "fixed") only checked. Never claim a fix the admin didn't make.
 */
export type StudentOutcome = 'open' | 'fixed' | 'checked' | 'kept';

export function studentOutcome(report: Pick<MyReport, 'status' | 'fixed'>): StudentOutcome {
	if (report.status === 'open') return 'open';
	if (report.status === 'dismissed') return 'kept';
	return report.fixed ? 'fixed' : 'checked';
}

/** A report's outcome as a short label ("Your reports" in Settings). */
export const STUDENT_STATUS: Record<StudentOutcome, string> = {
	open: 'Waiting for a check',
	fixed: 'Fixed',
	checked: 'Checked',
	kept: 'No change'
};

/** A closed report's outcome as a sentence, under its question on the review. */
export const OUTCOME_SENTENCES: Record<Exclude<StudentOutcome, 'open'>, string> = {
	fixed: 'We fixed this question after your report.',
	checked: 'We checked this question after your report.',
	kept: 'We checked this question and kept it as it is.'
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
