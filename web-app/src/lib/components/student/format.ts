// Small formatting helpers shared by the student screens (S1, S2, S4, S5, S7).
import { SUBJECTS } from '#lib/data/subjects.js';
import type { ExamRecord, SubjectSlug } from '#lib/types.js';

// Dates show in Manila time, the study's time zone (the daily limit resets at Manila midnight).
// A plain ISO day ("2026-10-29") parses as UTC midnight, which is the same day in Manila.
const shortFmt = new Intl.DateTimeFormat('en-US', {
	month: 'short',
	day: 'numeric',
	timeZone: 'Asia/Manila'
});
const longFmt = new Intl.DateTimeFormat('en-US', {
	month: 'long',
	day: 'numeric',
	year: 'numeric',
	timeZone: 'Asia/Manila'
});
const numberFmt = new Intl.NumberFormat('en-US');

/** "Oct 29", from an ISO day or timestamp */
export const shortDate = (iso: string) => shortFmt.format(new Date(iso));
/** "October 29, 2026" */
export const longDate = (iso: string) => longFmt.format(new Date(iso));
/** "2026-12-15": the day in Manila (UTC+8 all year) of an ISO timestamp, for file names */
export const isoDay = (iso: string) =>
	new Date(Date.parse(iso) + 8 * 3_600_000).toISOString().slice(0, 10);
/** "1,200" */
export const num = (n: number) => numberFmt.format(n);

export const percent = (correct: number, total: number) =>
	total ? Math.round((correct / total) * 100) : 0;

/** Short subject names for tight spaces (tables, chart legends); defined once on SUBJECTS. */
export const SHORT_SUBJECT = Object.fromEntries(
	Object.values(SUBJECTS).map((s) => [s.slug, s.short])
) as Record<SubjectSlug, string>;

/** Questions in the whole exam. */
export function examQuestionCount(e: ExamRecord): number {
	return e.questionCount;
}

/** "Full exam" or the subject name; "All subjects" for a practice across every subject. */
export function examTypeLabel(e: ExamRecord): string {
	if (e.type === 'full') return e.mode === 'practice' ? 'All subjects' : 'Full exam';
	return SUBJECTS[e.subject!].name;
}

/**
 * How the exam's time went, for a finished exam: "Untimed", "Time limit turned off",
 * "Used all 60 min" or "Used 52 of 60 min". The timer-off label also covers a clock the server
 * saw held past zero, so "Used" only ever reports a time limit that held to the end.
 * Returns null for practice: it has no timer, so there is nothing to say about time.
 */
export function timeUsed(e: ExamRecord): string | null {
	if (e.mode === 'practice') return null;
	if (!e.timed) return 'Untimed';
	if (!e.timedThroughout) return 'Time limit turned off';
	// Only an exam still in progress gets here without a time used.
	if (e.msUsed === null) return 'Timed';
	const m = e.minutes;
	if (e.msUsed >= m * 60_000) return `Used all ${m} min`;
	return `Used ${Math.max(1, Math.round(e.msUsed / 60_000))} of ${m} min`;
}

/**
 * "Dec 12 · 60 per subject · Used 52 of 60 min": the one-liner under an exam title. A practice
 * reads "Dec 12 · 20 questions", counting the questions it actually has.
 */
export function examMeta(e: ExamRecord): string {
	const per =
		e.mode === 'practice'
			? `${e.questionCount} questions`
			: e.type === 'full'
				? `${e.perSubject} per subject`
				: `${e.perSubject} questions`;
	return [shortDate(e.date), per, timeUsed(e)].filter(Boolean).join(' · ');
}
