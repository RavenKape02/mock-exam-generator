// Who to credit for the questions in the bank: the line under each question in Answer review, and
// the list in the terms of use (#sources). The owner approved this wording (2026-12-15). It never
// names a real test (AGENTS.md). A new book in the API's manifest (loader/manifest.py) needs a
// line here; api/tests/test_source_credits.py checks both rules.

import type { ExamLevel } from '#lib/types.js';

export interface SourceCredit {
	level: ExamLevel;
	/** The API's source slug. Left out when one line covers every source of the level. */
	slug?: string;
	credit: string;
}

export const SOURCES: readonly SourceCredit[] = [
	// The bank does not record which site each college question came from, so all share one line.
	{
		level: 'college',
		credit:
			'Free college entrance reviewers published online at filipiknow.net, scribd.com and one other review site'
	},
	{
		level: 'high_school',
		slug: 'pisay1',
		credit: "Entrance exam reviewer, Volume 1, from its publisher's foundation"
	},
	{
		level: 'high_school',
		slug: 'pisay2',
		credit: "Entrance exam reviewer, Volume 2, from its publisher's foundation"
	},
	{
		level: 'high_school',
		slug: 'pisay4',
		credit: "Entrance exam reviewer, Volume 4, from its publisher's foundation"
	},
	{
		level: 'high_school',
		slug: 'pisay5',
		credit: "Entrance exam reviewer, Volume 5, from its publisher's foundation"
	},
	{
		level: 'high_school',
		slug: 'mbb',
		credit: 'Science High Advance (Exclusive Reviewer), published by The Maroon Bluebook'
	}
];

/**
 * The credit for a question's source, or null for a question that is not from a reviewer. A source
 * with no line yet still gets an honest, general one; the slug itself is never shown.
 */
export function creditFor(slug: string | null, level: ExamLevel): string | null {
	if (!slug) return null;
	const found = SOURCES.find((s) => s.level === level && (!s.slug || s.slug === slug));
	return found?.credit ?? 'A published reviewer';
}
