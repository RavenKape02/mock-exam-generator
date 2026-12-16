// The dashboard and the progress page: scores over a student's finished exams of one level.

import type { ExamLevel, ExamRecord, SubjectSlug, TopicScore, Usage } from '#lib/types.js';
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

/** One finished exam's score in one subject. */
export interface TrendPoint {
	examId: string;
	/** Manila day, YYYY-MM-DD */
	date: string;
	percent: number;
}

export interface ProgressReport {
	/** Every subject of the level in level order, each trend oldest first (one-subject exams too) */
	subjects: { slug: SubjectSlug; trend: TrendPoint[] }[];
	/** Totals per topic over every finished exam of the level */
	topics: TopicScore[];
	/** The four weakest topics */
	weakest: WeakTopic[];
	/**
	 * Questions whose latest answer in a finished exam of the level was wrong or blank, and that
	 * can be retried now
	 */
	mistakes: number;
	/** Your saved questions of the level */
	saved: number;
}

export function getProgress(level: ExamLevel, signal?: AbortSignal): Promise<ProgressReport> {
	return api<ProgressReport>('progress', { query: { level }, signal });
}
