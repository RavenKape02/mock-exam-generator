// The student's exam date, as Learn and Settings both ask for it. Days are Manila days, like
// everywhere else in the app, whatever the phone's own time zone is.

import { isoDay } from '#lib/components/student/format.js';

const DAY_MS = 86_400_000;
/** The server's own limit: two years ahead. */
const MAX_DAYS = 730;

/** What the field says when a date is out of range. The server's words are the same. */
export const EXAM_DATE_HELP = 'Pick a date from today to two years from now.';

/** Classes of a date field. With large text on a phone its words stop growing, or the year is cut off. */
export const DATE_FIELD = 'h-11 text-[length:min(1rem,6vw)]';

/** The first and the last day a date field may take (YYYY-MM-DD). */
export function examDateRange(): { min: string; max: string } {
	const now = Date.now();
	const day = (ms: number) => isoDay(new Date(ms).toISOString());
	return { min: day(now), max: day(now + MAX_DAYS * DAY_MS) };
}

/** Days from today to a day in range: 0 is today. */
export function daysUntil(day: string): number {
	return Math.round((Date.parse(day) - Date.parse(examDateRange().min)) / DAY_MS);
}
