// The dashboard and the progress page: scores over a student's finished exams of one level.

import type { ExamLevel, ExamRecord, TopicScore, Usage } from '#lib/types.js';
import { api } from './client.js';

/** A topic's share answered right, weakest first. */
export interface WeakTopic extends TopicScore {
	/** The topic's display name */
	name: string;
	percent: number;
}

/** One finished exam's overall score. */
export interface ScorePoint {
	id: string;
	/** Manila day, YYYY-MM-DD */
	date: string;
	percent: number;
}

export interface Dashboard {
	/** The exam in progress, whatever its level (there is at most one) */
	inProgress: ExamRecord | null;
	latestDone: ExamRecord | null;
	/** Latest finished exams, newest first (up to 4) */
	recent: ExamRecord[];
	/** Latest full exams, oldest first */
	fullTrend: ScorePoint[];
	/** Weakest topics of `latestDone` */
	weakTopics: WeakTopic[];
	usage: Usage;
}

export function getDashboard(level: ExamLevel, signal?: AbortSignal): Promise<Dashboard> {
	return api<Dashboard>('dashboard', { query: { level }, signal });
}
