// Saved questions: questions a student keeps from the review of their own submitted exams.
// Wire format: api/src/oplan_api/schemas/saved.py.

import type { ExamLevel, SubjectSlug } from '#lib/types.js';
import { api } from './client.js';

export interface SavedMark {
	/** When the question was first saved (an earlier save, if it was saved already) */
	savedAt: string;
}

/** One saved question, with the exam item it was first saved from. */
export interface SavedQuestion {
	examId: string;
	/** The item's position in that exam, from 0 (the review item's `index`) */
	index: number;
	/** The number the student saw in that exam, from 1 */
	n: number;
	subject: SubjectSlug;
	/** The topic's slug */
	topic: string;
	/** The question on one line, cut near 160 characters (may end in "…"; may hold `$…$` LaTeX) */
	stem: string;
	/** The question has a figure, which the review shows */
	hasFigure: boolean;
	savedAt: string;
}

export interface SavedPage {
	items: SavedQuestion[];
	/** null on the last page */
	nextCursor: string | null;
}

export interface SavedQuery {
	level: ExamLevel;
	/** Must be one of the level's subjects (422 otherwise) */
	subject?: SubjectSlug;
	/** 1 to 100, default 20 */
	limit?: number;
	cursor?: string;
}

/**
 * Save question `index` (0-based) of your own submitted exam. Saving a question that is already
 * saved, from this exam or another, keeps the first save. 404 when the exam is not yours or has no
 * such item, 409 `exam_not_done` / `exam_abandoned` when it was not submitted.
 */
export function saveItem(examId: string, index: number): Promise<SavedMark> {
	return api<SavedMark>(`exams/${encodeURIComponent(examId)}/items/${index}/saved`, {
		method: 'PUT'
	});
}

/**
 * Remove question `index`'s question from your saved questions, whichever exam it was saved
 * from. Removing one that is not saved does nothing. Same errors as `saveItem`.
 */
export function unsaveItem(examId: string, index: number): Promise<void> {
	return api<void>(`exams/${encodeURIComponent(examId)}/items/${index}/saved`, {
		method: 'DELETE'
	});
}

/** Your saved questions of a level (and subject), newest first, a page at a time. */
export function listSaved(query: SavedQuery, signal?: AbortSignal): Promise<SavedPage> {
	return api<SavedPage>('saved', { query: { ...query }, signal });
}
