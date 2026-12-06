// A graded exam: its results and, for the review page, its answers.

import type { ExamRecord } from '#lib/types.js';
import type { ScorePoint } from './insights.js';
import { api } from './client.js';

/** An exam's record plus the score of the last finished exam like it, to show the change. */
export interface ExamDetail extends ExamRecord {
	/** Same level, type and subject, finished before this one; null for the first */
	previous: ScorePoint | null;
}

/** One exam. Abandoned exams are not found (404), as in the exam list. */
export function getExam(id: string, signal?: AbortSignal): Promise<ExamDetail> {
	return api<ExamDetail>(`exams/${encodeURIComponent(id)}`, { signal });
}
