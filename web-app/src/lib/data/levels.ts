// Entrance-exam levels. The API names them by slug; these are the labels the screens show.

import type { ExamLevel } from '#lib/types.js';

export interface LevelInfo {
	slug: ExamLevel;
	name: string;
	/** Short name for tight spaces (badges, table cells) */
	short: string;
}

export const LEVELS: Record<ExamLevel, LevelInfo> = {
	college: { slug: 'college', name: 'College entrance', short: 'College' },
	high_school: { slug: 'high_school', name: 'High school entrance', short: 'High school' }
};

/** Display order, the same as the API's catalog. */
export const LEVEL_ORDER: readonly ExamLevel[] = ['college', 'high_school'];

export function levelName(level: ExamLevel): string {
	return LEVELS[level].name;
}
