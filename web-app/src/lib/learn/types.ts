// What a lesson file holds and what the player takes. Types only, so a lesson, the player and the
// check scripts can all import it for nothing.
import type {
	ExamLevel,
	FigureRef,
	Option,
	Passage,
	QuestionLanguage,
	SubjectSlug
} from '#lib/types.js';

/** Words in Filipino: read aloud with Filipino sounds (lang="fil"). */
export interface Fil {
	fil: string;
}
/** Text in the RichText markup. A list joins its parts with no space added. */
export type Txt = string | Fil | (string | Fil)[];

export type LessonId = `${ExamLevel}/${SubjectSlug}/${string}/${string}`;

export interface LessonInfo {
	id: LessonId;
	title: string;
}
export interface Lesson {
	id: LessonId;
	texts?: Record<string, LessonText>;
	steps: Step[];
}

export interface LessonText {
	title?: Txt;
	/** Paragraphs of sentences */
	paragraphs: Txt[][];
}

interface Base {
	/** Unique in the lesson and never reused: ^[a-z0-9-]{1,28}$ */
	id: string;
	/** The heading: what to do. Plain English. */
	title: string;
	/** One small clue. Never the answer. */
	hint?: Txt;
}
interface Graded extends Base {
	/** Shown after Check: 1 to 3 short sentences */
	why: Txt;
}

/** One part of a drawing on a 100 x 100 box, y down. `soft` is the quieter chalk. */
export type DrawPart =
	| { line: [number, number][]; closed?: boolean; dashed?: boolean; soft?: boolean }
	/** `filled` is for a dot, such as a point on a graph */
	| {
			circle: [x: number, y: number, r: number];
			dashed?: boolean;
			soft?: boolean;
			filled?: true;
	  }
	/** An angle mark or part of a circle, clockwise from `from` to `to`, in degrees; 0 points right */
	| { arc: [x: number, y: number, r: number, from: number, to: number]; soft?: boolean }
	/** The small square of a right angle, its corner at x, y, turned by `turn` degrees */
	| { right: [x: number, y: number, turn: number] }
	| { label: string; at: [number, number]; soft?: boolean };
/** A still picture above the words. `alt` says what it shows and never the answer. */
export type Picture =
	| { alt: string; scene: SceneId; value: number; params?: SceneParams }
	| { alt: string; draw: DrawPart[] };
interface Pictured {
	picture?: Picture;
}

export interface CardStep extends Base, Pictured {
	type: 'card';
	body: Txt[];
	board?: Txt[];
}
export interface SolveLine {
	text: Txt;
	/** What was done, e.g. "Divide both sides by 2" */
	note: Txt;
	/** Left out for the student. `options[answer]` must equal `text`. `hint` is shown instead of the step's. */
	ask?: { options: Txt[]; answer: number; why: Txt; hint?: Txt };
}
export interface SolveStep extends Base, Pictured {
	type: 'solve';
	problem: Txt;
	lines: SolveLine[];
}
export interface QuestionStep extends Graded, Pictured {
	type: 'question';
	board?: Txt[];
	/** A key of the lesson's `texts` */
	text?: string;
	options: Txt[];
	answer: number;
}
export interface MistakeStep extends Graded, Pictured {
	type: 'mistake';
	problem?: Txt;
	lines: Txt[];
	answer: number;
	fix: Txt;
}
export interface FlashcardStep extends Base {
	type: 'flashcard';
	front: Txt;
	back: Txt;
	note?: Txt;
}
export interface SentenceStep extends Graded {
	type: 'sentence';
	/** A key of the lesson's `texts` */
	text: string;
	/** Index counted across all paragraphs, from 0 */
	answer: number;
}

export interface PatternShape {
	kind:
		| 'circle'
		| 'square'
		| 'triangle'
		| 'diamond'
		| 'pentagon'
		| 'hexagon'
		| 'star'
		| 'arrow'
		| 'flag'
		| 'ell'
		| 'bar'
		| 'dot';
	/** Centre and size on a 100 x 100 cell */
	x: number;
	y: number;
	size: number;
	turn?: number;
	flip?: boolean;
	shade?: 'none' | 'half' | 'full';
}
/** Exactly one of shapes, text or net. `alt` describes the picture and never the rule. */
export interface PatternCell {
	alt: string;
	shapes?: PatternShape[];
	text?: string;
	/** A cube net: squares at whole [column, row] places, with an optional mark */
	net?: { at: [number, number]; mark?: string }[];
}
export interface PatternStep extends Graded {
	type: 'pattern';
	/** The series or matrix; null is the missing cell. Empty for "odd one out". */
	frames: (PatternCell | null)[];
	/** Cells per row: frames.length for a row, 2 or 3 for a matrix */
	columns: number;
	/** Walk through it: frame n appears with notes[n] on each "Show the next one" */
	notes?: Txt[];
	options: PatternCell[];
	answer: number;
}

export type SceneId =
	| 'line'
	| 'parabola'
	| 'fraction-bar'
	| 'percent-grid'
	| 'angle'
	| 'area'
	| 'unit-circle'
	| 'mean-bars'
	| 'trip'
	| 'force'
	| 'orbit'
	| 'particles'
	| 'turn'
	| 'level'
	| 'balance';
export type SceneParams = Record<string, number | string>;
export interface SliderStep extends Graded {
	type: 'slider';
	scene: SceneId;
	params?: SceneParams;
	label: string;
	min: number;
	max: number;
	step: number;
	start: number;
	/** Both ends count as right */
	accept: { min?: number; max?: number } | { values: number[] };
}
export interface SortItem {
	text?: Txt;
	cell?: PatternCell;
	group: number;
}
export interface SortStep extends Graded {
	type: 'sort';
	groups: Txt[];
	items: SortItem[];
}

export type Step =
	| CardStep
	| SolveStep
	| QuestionStep
	| MistakeStep
	| FlashcardStep
	| SentenceStep
	| PatternStep
	| SliderStep
	| SortStep;
export type StepType = Step['type'];

/* ---- What the player takes ---- */
export interface BankQuestion {
	id: string;
	subject: SubjectSlug;
	topic: string;
	passageId: string | null;
	stem: string;
	figure: FigureRef | null;
	options: Option[];
	dependsOn: string | null;
	language: QuestionLanguage;
	key: string;
	explanation: string | null;
	source: string | null;
}
export interface LearnQuestion extends BankQuestion {
	before: Omit<BankQuestion, 'subject'>[];
}
export interface BankStep {
	type: 'bank';
	id: string;
	title: string;
	level: ExamLevel;
	question: LearnQuestion;
	passages: Passage[];
}
/** One screen of a solve step: lines before `ask` are given, `ask` is the line to find (null: watch only).
 *  `from` is how many of them the student already saw on the screen before (0 on the first). */
export interface SolvePlay extends Omit<SolveStep, 'lines'> {
	lines: SolveLine[];
	ask: number | null;
	from: number;
}
export type PlayStep =
	| CardStep
	| SolvePlay
	| (QuestionStep & { passage?: LessonText })
	| MistakeStep
	| FlashcardStep
	| (SentenceStep & { passage: LessonText })
	| PatternStep
	| SliderStep
	| SortStep
	| BankStep;
export type PlayType = PlayStep['type'];

/** question, solve, mistake, sentence, pattern: index. bank: letter. slider: number. sort: group per item, null = not placed. */
export type StepValue = number | string | (number | null)[];
export interface Grade {
	right: boolean;
	why: Txt;
	/** On a wrong answer: "The answer is B." */
	answer?: string;
}

export type RunKind = 'review' | 'quick5' | 'lesson';
export interface PlayRun {
	kind: RunKind;
	title: string;
	steps: PlayStep[];
	lessonId?: LessonId;
	setId?: string;
	/** Already answered before this visit (Quick 5, review). `steps` may then be empty: only the finish screen */
	before?: { asked: number; right: number };
	place?: LessonPlace;
}
/** Where a half-done lesson is. `order` holds play step ids ("Again" cards repeat). `shown` is not kept: steps already passed show everything. */
export interface LessonPlace {
	v: 1;
	savedAt: number;
	order: string[];
	at: number;
	done: Record<number, { value: StepValue; right: boolean }>;
}

/** What every step component takes. A step draws only its body: the player owns the rest. */
export interface StepProps<S extends PlayStep = PlayStep> {
	step: S;
	/** `$bindable`: the student's answer so far */
	value: StepValue | undefined;
	/** How many lines or frames are visible */
	shown: number;
	/** Set after Check: lock inputs and draw marks on the SAME nodes */
	grade: Grade | null;
	/** The player's <h2>, for aria-labelledby */
	headingId: string;
	/** Flashcard only */
	onself?: (gotIt: boolean) => void;
}
