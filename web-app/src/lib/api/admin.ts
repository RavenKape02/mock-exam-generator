// The researcher's admin screens. Every call is checked on the server: only the Clerk ids in
// ADMIN_CLERK_IDS get past 403.

import type { ExamLevel, Question, QuestionKind, QuestionSource, SubjectSlug } from '#lib/types.js';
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

export type QuestionStatus = 'active' | 'inactive' | 'flagged' | 'removed';
export type Outcome = 'agreed' | 'replaced';
export type HumanLabel =
	'key_wrong_llm2_right' | 'key_wrong_llm2_wrong' | 'question_faulty' | 'false_alarm';

/** A question with everything the researcher needs. The pool-only fields are left out for bank rows. */
export interface AdminQuestion extends Question {
	source: QuestionSource;
	level: ExamLevel;
	subject: SubjectSlug;
	status: QuestionStatus;
	/** `fixed` once an admin changed the printed key */
	keySource: 'printed' | 'fixed';
	flags: string[];
	editedAt: string | null;
	kind?: QuestionKind | null;
	llm2Answer?: string | null;
	/** `agreed` when LLM 2 picked LLM 1's key, else `replaced` */
	outcome?: Outcome | null;
	runId?: string | null;
	/** The generation item to label */
	itemId?: number | null;
	humanLabel?: HumanLabel | null;
	humanAnswer?: string | null;
	humanNote?: string | null;
	/** The bank question that took its place */
	replacedBy?: string | null;
}

export interface AdminQuestionPage {
	items: AdminQuestion[];
	/** Every match, not just this page */
	total: number;
	/** null on the last page */
	nextCursor: string | null;
}

export interface AdminQuestionQuery {
	source: QuestionSource;
	level?: ExamLevel;
	subject?: SubjectSlug;
	topic?: string;
	kind?: QuestionKind;
	outcome?: Outcome;
	status?: QuestionStatus;
	figure?: boolean;
	passage?: boolean;
	/** Words in the stem, or part of the id */
	q?: string;
	/** 1 to 100, default 50 */
	limit?: number;
	cursor?: string | null;
}

/** Bank or pool questions matching the filters, ordered by id, a page at a time. */
export function listQuestions(
	query: AdminQuestionQuery,
	signal?: AbortSignal
): Promise<AdminQuestionPage> {
	return api<AdminQuestionPage>('admin/questions', { query: { ...query }, signal });
}
