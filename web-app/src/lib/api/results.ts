// A graded exam: its results and, for the review page, its answers.

import type { ExamRecord, Passage, ReviewQuestion, SubjectSlug } from '#lib/types.js';
import type { ScorePoint } from './insights.js';
import type { MyReport } from './reports.js';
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

/** One numbered question with its key, its explanation and the answer given. */
export interface ReviewItem {
	/** Position in the whole exam, from 0 */
	index: number;
	/** Number in the whole exam, from 1 (index + 1) */
	n: number;
	subject: SubjectSlug;
	question: ReviewQuestion;
	/** The label chosen; null when left blank */
	chosen: string | null;
	correct: boolean;
	/** The student had flagged this question when the exam was submitted */
	flagged: boolean;
	/** The question is in your saved questions (saved from this exam or another) */
	saved: boolean;
	/**
	 * The key this answer was first graded with, set when the key was corrected after the exam.
	 * `question.key` and `correct` then use the corrected key.
	 */
	originalKey: string | null;
	/** The question was edited after the exam (and its key not corrected): it may look different */
	editedAfter: boolean;
	/**
	 * Your latest report on this question (from this exam or another; an open one first), with
	 * what happened to it, or null
	 */
	report: MyReport | null;
}

export interface ReviewSection {
	slug: SubjectSlug;
	items: ReviewItem[];
}

export interface Review {
	record: ExamRecord;
	sections: ReviewSection[];
	/** Passages by id, sent once and referenced by each question's `passageId` */
	passages: Record<string, Passage>;
}

/**
 * Every question of a finished exam with its key and explanation. An exam still in progress
 * is 409 `exam_not_done`, a discarded one 409 `exam_abandoned`.
 */
export function getReview(id: string, signal?: AbortSignal): Promise<Review> {
	return api<Review>(`exams/${encodeURIComponent(id)}/review`, { signal });
}
