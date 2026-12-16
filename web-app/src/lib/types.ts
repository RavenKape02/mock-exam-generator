/** An entrance-exam level, as the API names it. Labels live in data/levels.ts. */
export type ExamLevel = 'college' | 'high_school';
export type ExamType = 'full' | 'subject';
export type SubjectSlug = 'math' | 'science' | 'reading' | 'language' | 'english' | 'abstract';
/** Questions per subject a student can pick. */
export type QuestionCount = 10 | 20 | 30 | 40 | 50 | 60;
/** A mock exam (the default) or a practice session, which is untimed and checks answers as it goes. */
export type ExamMode = 'mock' | 'practice';
/** Where a practice session's questions come from: new questions, or the student's mistakes. */
export type PracticeSource = 'fresh' | 'mistakes';

export interface Subject {
	slug: SubjectSlug;
	name: string;
	/** Short name for tight spaces (tabs, tables, chart legends) */
	short: string;
	/** CSS colour variable for dots, bars and chart lines. */
	color: string;
}

export interface Topic {
	slug: string;
	name: string;
}

export interface Option {
	/** 'A' to 'E'; a question has 2 to 5 options. */
	label: string;
	text: string;
}

/** A smaller copy of a figure, for phones. */
export interface FigureVariant {
	url: string;
	width: number;
	height: number;
}

/** A question's figure, served straight from the public figures domain (Cloudflare R2). */
export interface FigureRef {
	url: string;
	/** Stored pixel size, so the image reserves its space before it loads. */
	width: number;
	height: number;
	alt: string | null;
	/** Smaller copies, smallest first, without the main image; empty when there are none. */
	variants: FigureVariant[];
}

/** The language a question's stem and options are written in (explanations are English). */
export type QuestionLanguage = 'en' | 'fil';

/** A question as the exam paper sends it: never with its key or explanation. */
export interface PaperQuestion {
	id: string;
	topic: string;
	passageId: string | null;
	stem: string;
	/** `fil` makes screen readers read the stem and options with Filipino sounds. */
	language: QuestionLanguage;
	figure: FigureRef | null;
	options: Option[];
	/** Id of the question this one builds on; the two are always served together. */
	dependsOn: string | null;
}

/** A question with its answer, as review and the admin screens get it. */
export interface Question extends PaperQuestion {
	key: string;
	/** null when nobody has written one yet ("No explanation yet") */
	explanation: string | null;
}

/** A question in Answer review, with where it came from. */
export interface ReviewQuestion extends Question {
	/**
	 * Slug of the reviewer it came from, or null for a question that is not from one. Never show
	 * it: some slugs name a real test. `creditFor` (lib/data/sources.ts) gives the words to show.
	 */
	source: string | null;
}

export interface Passage {
	id: string;
	title: string | null;
	text: string;
}

export interface SubjectScore {
	slug: SubjectSlug;
	correct: number;
	total: number;
}

export interface TopicScore {
	subject: SubjectSlug;
	topic: string;
	correct: number;
	total: number;
}

export interface ExamRecord {
	id: string;
	level: ExamLevel;
	type: ExamType;
	/** Set when type is 'subject'. */
	subject?: SubjectSlug;
	/** For practice, the total (10, 20 or 30): a practice has one subject. */
	perSubject: QuestionCount;
	mode: ExamMode;
	/** Practice only */
	source?: PracticeSource;
	/** The slug of the one topic a fresh practice keeps to */
	topic?: string;
	/** The exam a mistakes practice retries */
	fromExam?: string;
	/** Questions actually served; can be fewer than planned when a topic runs short. */
	questionCount: number;
	timed: boolean;
	/** Started timed and the time limit held to the end: never turned off, never held past zero */
	timedThroughout: boolean;
	/** Time allowed: the sum of the sections' minutes, whether or not the timer is on */
	minutes: number;
	/** Time the timed exam took. Null unless the exam is done, a mock and timed throughout */
	msUsed: number | null;
	/** An answer key in this exam was corrected after it was done, and its score re-graded */
	regraded: boolean;
	status: 'done' | 'in-progress';
	/** ISO timestamps */
	createdAt: string;
	submittedAt: string | null;
	/** ISO day in Manila time (YYYY-MM-DD) */
	date: string;
	/** Empty while the exam is in progress */
	subjects: SubjectScore[];
	topics: TopicScore[];
	/** Questions with an answer: saved so far while in progress, graded once done */
	answered?: number;
	/** In-progress exams only; null when untimed */
	msLeft?: number | null;
}

/** The daily question limit: questions used today, the limit, what is left and when it resets. */
export interface Usage {
	usedToday: number;
	dailyLimit: number;
	left: number;
	/** ISO timestamp of the next Manila midnight */
	resetsAt: string;
}

export type QuestionSource = 'bank' | 'pool';
export type QuestionKind = 'new' | 'variant';

export interface AdminQuestion {
	id: string;
	source: QuestionSource;
	level: ExamLevel;
	subject: SubjectSlug;
	topic: string;
	stem: string;
	figure: FigureRef | null;
	passageId: string | null;
	options: Option[];
	key: string;
	explanation: string | null;
	/** Pool only */
	kind?: QuestionKind;
	llm2Answer?: string;
	outcome?: 'agreed' | 'replaced';
	runId?: string;
}

export interface RunTopicRow {
	subject: SubjectSlug;
	topic: string;
	generated: number;
	agreed: number;
	replaced: number;
}

export interface Run {
	id: string;
	level: ExamLevel;
	date: string;
	generated: number;
	disagreements: number;
	fallbacks: number;
	rows: RunTopicRow[];
	disagreementIds: string[];
}
