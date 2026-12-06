// The researcher's admin screens. Every call is checked on the server: only the Clerk ids in
// ADMIN_CLERK_IDS get past 403.

import type { ExamLevel, SubjectSlug } from '#lib/types.js';
import { api } from './client.js';

/** Questions per subject, per level; every subject of every level is listed, 0 when empty. */
export type LevelCounts = Record<ExamLevel, Partial<Record<SubjectSlug, number>>>;

export type RunStatus = 'running' | 'done' | 'failed';

/** One batch run's headline numbers. */
export interface RunSummary {
	id: string;
	level: ExamLevel;
	status: RunStatus;
	/** Manila day the run started, YYYY-MM-DD */
	date: string;
	startedAt: string;
	finishedAt: string | null;
	countsForExperiment: boolean;
	llm1Model: string;
	llm2Model: string;
	generated: number;
	/** Generated questions LLM 2 disagreed with */
	disagreements: number;
	/** Bank questions that replaced them */
	fallbacks: number;
	/** Figure questions taken straight from the bank (not counted as replacements) */
	bankFills: number;
}

/** Admin accounts are left out of all four. */
export interface StudentStats {
	/** Student accounts that are not RQ3 test accounts */
	signUps: number;
	testAccounts: number;
	/** Exams started in the last seven days, test accounts included */
	examsThisWeek: number;
	/** Accounts seen since Manila midnight, test accounts included */
	activeToday: number;
}

export interface Overview {
	/** Active bank questions */
	bankCounts: LevelCounts;
	/** The ready pool: active generated questions plus bank fallbacks */
	poolCounts: LevelCounts;
	studentStats: StudentStats;
	runsPlanned: number;
	/** Finished runs that count for the experiment */
	runsDone: number;
	latestRun: RunSummary | null;
}

export function getOverview(signal?: AbortSignal): Promise<Overview> {
	return api<Overview>('admin/overview', { signal });
}
