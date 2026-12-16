// The researcher's admin screens. Every call is checked on the server: only the Clerk ids in
// ADMIN_CLERK_IDS get past 403.

import type {
	ExamLevel,
	ExamRecord,
	Passage,
	Question,
	QuestionKind,
	QuestionSource,
	SubjectSlug
} from '#lib/types.js';
import { api } from './client.js';
import type { ExamPage } from './exams.js';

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
	/** Active bank questions that have an explanation, in the same shape as `bankCounts` */
	explainedCounts: LevelCounts;
	studentStats: StudentStats;
	runsPlanned: number;
	/** Finished runs that count for the experiment */
	runsDone: number;
	latestRun: RunSummary | null;
	/** Students' question reports nobody has resolved or dismissed yet */
	openReports: number;
}

export function getOverview(signal?: AbortSignal): Promise<Overview> {
	return api<Overview>('admin/overview', { signal });
}

/** "students": accounts that are neither admins nor test accounts. "test": test accounts only. */
export type StudyAccounts = 'students' | 'test';

/** Totals for one Manila week (Monday to Sunday). Mock and practice exams both count. */
export interface StudyWeek {
	/** The week's Monday, YYYY-MM-DD */
	weekStart: string;
	/** Accounts in the group created that week */
	signUps: number;
	/** Exams created that week, discarded ones included */
	examsStarted: number;
	/** Exams submitted that week */
	examsDone: number;
	/** Distinct accounts that started an exam that week */
	activeStudents: number;
}

/** `students` have at least one done exam (either mode); `repeaters` at least two. */
export interface RepeatRate {
	students: number;
	repeaters: number;
	/** null when no student has finished an exam */
	percent: number | null;
}

/** First to latest full mock exam at one level (practice is left out). */
export interface ScoreChange {
	level: ExamLevel;
	/** Accounts with at least two done full mock exams at the level */
	students: number;
	/** Mean change in percentage points, one decimal; null below five students */
	averageChange: number | null;
	improved: number;
}

/** Study numbers for one group of accounts. Admins are never counted. */
export interface Study {
	accounts: StudyAccounts;
	/** The last 12 Manila weeks, oldest first, the current week last */
	weeks: StudyWeek[];
	repeat: RepeatRate;
	/** One entry per level, in level order */
	scoreChange: ScoreChange[];
}

export function getStudy(accounts: StudyAccounts, signal?: AbortSignal): Promise<Study> {
	return api<Study>('admin/study', { query: { accounts }, signal });
}

export type QuestionStatus = 'active' | 'inactive' | 'flagged' | 'removed';
export const QUESTION_STATUSES: readonly QuestionStatus[] = [
	'active',
	'inactive',
	'flagged',
	'removed'
];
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
	/** true: has an explanation; false: still missing one */
	explanation?: boolean;
	/** Words in the stem, or part of the id */
	q?: string;
	/** 1 to 100, default 50 */
	limit?: number;
	cursor?: string | null;
	/** A question id to start after (the edit page's queue). Not together with `cursor`. */
	after?: string;
}

/** Bank or pool questions matching the filters, ordered by id, a page at a time. */
export function listQuestions(
	query: AdminQuestionQuery,
	signal?: AbortSignal
): Promise<AdminQuestionPage> {
	return api<AdminQuestionPage>('admin/questions', { query: { ...query }, signal });
}

/** What the batch check saw for a generated question. */
export interface LlmCheck {
	llm1Key: string;
	/** The original labels in the order LLM 2 saw them (shuffled) */
	llm2OptionOrder: string[];
	/** The shuffled label LLM 2 picked */
	llm2Choice: string | null;
	/** That pick mapped back to the original option */
	llm2Answer: string | null;
	agreed: boolean;
	attempt: number;
	variantOf: string | null;
	labelledAt: string | null;
}

/** One admin action on a question, with its state before and after. */
export interface AuditEntry {
	id: number;
	actorId: string;
	action: string;
	before: Record<string, unknown> | null;
	after: Record<string, unknown> | null;
	createdAt: string;
}

/**
 * How students answered a question in submitted exams (mock and practice; admins left out).
 * `right` compares each pick with today's key. `regraded` counts answers whose key was
 * corrected after they were marked. `options` lists every option in order, plus any label
 * picked from an option an edit has since removed.
 */
export interface AnswerStats {
	total: number;
	blank: number;
	right: number;
	/** null when total is 0 */
	percentRight: number | null;
	options: { label: string; count: number }[];
	regraded: number;
}

export interface AdminQuestionDetail extends AdminQuestion {
	passage: Passage | null;
	usedInExams: number;
	/** Pool questions only */
	check: LlmCheck | null;
	auditLog: AuditEntry[];
	answerStats: AnswerStats;
}

/** A full edit of a question's content. `key` must be one of the option labels. */
export interface QuestionEdit {
	topic: string;
	stem: string;
	/** 2 to 5 options, labels distinct letters A to E */
	options: { label: string; text: string }[];
	key: string;
	/** null (or blank) for none: students then see "No explanation yet" */
	explanation: string | null;
}

/** One question, removed and flagged ones included. */
export function getQuestion(id: string, signal?: AbortSignal): Promise<AdminQuestionDetail> {
	return api<AdminQuestionDetail>(`admin/questions/${encodeURIComponent(id)}`, { signal });
}

/** Save an edit and log it. Sending the question unchanged changes nothing. */
export function updateQuestion(id: string, edit: QuestionEdit): Promise<AdminQuestion> {
	return api<AdminQuestion>(`admin/questions/${encodeURIComponent(id)}`, {
		method: 'PATCH',
		body: edit
	});
}

/** Stop serving a question. Past exams and reviews keep it; `restoreQuestion` undoes it. */
export function removeQuestion(id: string, reason?: string): Promise<void> {
	return api<void>(`admin/questions/${encodeURIComponent(id)}`, {
		method: 'DELETE',
		body: reason ? { reason } : undefined
	});
}

/** Undo a removal: the question gets back the status it had. 409 if it is not removed. */
export function restoreQuestion(id: string): Promise<AdminQuestion> {
	return api<AdminQuestion>(`admin/questions/${encodeURIComponent(id)}/restore`, {
		method: 'POST'
	});
}

/** One topic of a run: questions generated, and how many LLM 2 agreed with or not. */
export interface RunTopicRow {
	subject: SubjectSlug;
	/** Topic slug */
	topic: string;
	/** Topic display name */
	name: string;
	generated: number;
	agreed: number;
	replaced: number;
}

export interface Run extends RunSummary {
	rows: RunTopicRow[];
	/** Ids of the questions LLM 2 disagreed with */
	disagreementIds: string[];
}

export interface RunList {
	/** Newest first */
	runs: Run[];
	runsPlanned: number;
	/** Finished runs that count for the experiment */
	runsDone: number;
}

/** A run with its flagged questions in full. */
export interface RunDetail extends Run {
	disagreementQuestions: AdminQuestion[];
}

export function listRuns(signal?: AbortSignal): Promise<RunList> {
	return api<RunList>('admin/runs', { signal });
}

export function getRun(id: string, signal?: AbortSignal): Promise<RunDetail> {
	return api<RunDetail>(`admin/runs/${encodeURIComponent(id)}`, { signal });
}

/** One account: Clerk ids only, never names or emails. */
export interface AdminUserRow {
	clerkId: string;
	createdAt: string;
	lastActiveAt: string;
	/** A study (RQ3 test) account the researcher gave out */
	isTestAccount: boolean;
	/** The id is in ADMIN_CLERK_IDS */
	isAdmin: boolean;
	/** Submitted exams, mock and practice */
	examCount: number;
}

export interface AdminUserPage {
	/** Newest sign-ups first */
	items: AdminUserRow[];
	/** Every match, not just this page */
	total: number;
	/** null on the last page */
	nextCursor: string | null;
}

export interface AdminUserQuery {
	/** true: study accounts only; false: only the others */
	test?: boolean;
	/** Part of a Clerk id, any case (up to 64 characters) */
	q?: string;
	/** 1 to 100, default 50 */
	limit?: number;
	cursor?: string | null;
}

/** Accounts, newest first, a page at a time. Admin accounts are listed too, marked `isAdmin`. */
export function listUsers(query: AdminUserQuery, signal?: AbortSignal): Promise<AdminUserPage> {
	return api<AdminUserPage>('admin/users', { query: { ...query }, signal });
}

/** One account as the list shows it. 404 when there is none. */
export function getUser(id: string, signal?: AbortSignal): Promise<AdminUserRow> {
	return api<AdminUserRow>(`admin/users/${encodeURIComponent(id)}`, { signal });
}

/**
 * One account's exams, newest first, 20 at a time, as the student's history shows them:
 * in-progress and done, both modes. Abandoned exams are never listed. 404 for no such account.
 */
export function listUserExams(
	id: string,
	cursor?: string | null,
	signal?: AbortSignal
): Promise<ExamPage> {
	return api<ExamPage>(`admin/users/${encodeURIComponent(id)}/exams`, {
		query: { cursor },
		signal
	});
}

/** Mark or unmark a study (RQ3 test) account, and log it. Returns the updated row. */
export function setTestAccount(id: string, value: boolean): Promise<AdminUserRow> {
	return api<AdminUserRow>(`admin/users/${encodeURIComponent(id)}`, {
		method: 'PATCH',
		body: { isTestAccount: value }
	});
}

/** One numbered question of an exam. */
export interface AdminExamItem {
	n: number;
	questionId: string;
	subject: SubjectSlug;
	/** The topic slug saved when the exam was built */
	topic: string;
	/** The student had seen it in an earlier exam */
	isRepeat: boolean;
	/** The stem on one line, up to about 160 characters (clean it with `snippetText`) */
	snippet: string;
}

/** Any account's exam. `record` is null for a discarded (abandoned) exam, which has no record. */
export interface AdminExam {
	record: ExamRecord | null;
	status: 'in-progress' | 'done' | 'abandoned';
	userId: string;
	items: AdminExamItem[];
}

/** Any account's exam with its numbered questions. 404 for an unknown or malformed id. */
export function getAdminExam(id: string, signal?: AbortSignal): Promise<AdminExam> {
	return api<AdminExam>(`admin/exams/${encodeURIComponent(id)}`, { signal });
}
