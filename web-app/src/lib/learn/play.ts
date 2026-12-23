// The lesson player's rules, with nothing on screen: how a lesson or a set of bank questions
// becomes a list of steps, what each step's button does, and how an answer is graded.
//
// Pure, and only type imports from #lib, so scripts/check-learn.mjs can run it with bun.

import type { LearnAnswer } from '#lib/api/learn.js';
import type { ExamLevel, Passage } from '#lib/types.js';
import type {
	BankStep,
	Grade,
	LearnQuestion,
	Lesson,
	LessonText,
	PlayStep,
	SolvePlay,
	SolveStep,
	StepValue,
	Txt
} from './types.js';

export const LETTERS = ['A', 'B', 'C', 'D', 'E'];

/** The text as one string, markup and all; `speechText` (exam.ts) turns that into plain words. */
export function plainText(text: Txt): string {
	const parts = Array.isArray(text) ? text : [text];
	return parts.map((part) => (typeof part === 'string' ? part : part.fil)).join('');
}

// ---- From content to steps ----

/** One screen for each line the student has to find, or one to watch when there is none. */
function solveScreens(step: SolveStep): SolvePlay[] {
	const asks = step.lines.flatMap((line, i) => (line.ask ? [i] : []));
	if (!asks.length) return [{ ...step, ask: null, from: 0 }];
	return asks.map((ask, n) => ({
		...step,
		...(step.lines[ask].ask?.hint && { hint: step.lines[ask].ask.hint }),
		id: n ? `${step.id}.${n + 1}` : step.id,
		// Lines before this one are given, also the one asked on the screen before.
		lines: step.lines
			.slice(0, ask + 1)
			.map((line, i) => (i === ask ? line : { text: line.text, note: line.note })),
		ask,
		from: n ? asks[n - 1] + 1 : 0
	}));
}

/** A lesson as the player's steps, in the order of the file. */
export function expandLesson(lesson: Lesson): PlayStep[] {
	const textOf = (key: string): LessonText => {
		const text = lesson.texts?.[key];
		if (!text) throw new Error(`${lesson.id} has no text "${key}"`);
		return text;
	};
	return lesson.steps.flatMap((step): PlayStep[] => {
		if (step.type === 'solve') return solveScreens(step);
		if (step.type === 'sentence') return [{ ...step, passage: textOf(step.text) }];
		if (step.type === 'question' && step.text) return [{ ...step, passage: textOf(step.text) }];
		return [step];
	});
}

/** The answers still on this device that belong to a review, or to one Quick 5. */
export function waitingFor(
	answers: readonly LearnAnswer[],
	run: { kind: 'review' } | { kind: 'quick5'; setId: string }
): { questionId: string; chosen: string }[] {
	return answers.flatMap((a) => {
		const same =
			run.kind === 'review' ? a.kind === 'review' : a.kind === 'quick5' && a.setId === run.setId;
		return same && a.kind !== 'lesson' ? [{ questionId: a.questionId, chosen: a.chosen }] : [];
	});
}

/**
 * What a Daily review asks when some answers have not reached the server. Those given today are
 * today's (`given`). One from an earlier day is not: answered right then, its question is not due
 * today; answered wrong, it is due again and is asked.
 */
export function reviewToday(
	questions: readonly LearnQuestion[],
	answers: readonly LearnAnswer[],
	isToday: (at: string) => boolean
): { questions: LearnQuestion[]; given: LearnAnswer[] } {
	const reviews = answers.filter((a) => a.kind === 'review');
	const earlier = reviews.filter((a) => !isToday(a.at));
	return {
		questions: questions.filter((question) => {
			const last = earlier.filter((a) => a.questionId === question.id).pop();
			return last?.chosen !== question.key;
		}),
		given: reviews.filter((a) => isToday(a.at))
	};
}

/** The passages a question and its parents need, each once, the first parent's first. */
function passagesOf(question: LearnQuestion, passages: Record<string, Passage>): Passage[] {
	const ids = new Set([...question.before, question].map((q) => q.passageId));
	return [...ids].flatMap((id) => (id && passages[id] ? [passages[id]] : []));
}

/**
 * Bank questions as steps. Questions with a waiting answer are left out, and those answers are
 * graded here for `before`, so nothing is asked twice while the signal is gone. `waiting` holds
 * only this run's answers (`waitingFor`).
 */
export function bankRun({
	questions,
	passages,
	level,
	answered = {},
	waiting
}: {
	questions: LearnQuestion[];
	passages: Record<string, Passage>;
	level: ExamLevel;
	answered?: Record<string, boolean>;
	waiting: { questionId: string; chosen: string }[];
}): { steps: BankStep[]; before: { asked: number; right: number } } {
	const results = Object.values(answered);
	const left: LearnQuestion[] = [];
	for (const question of questions) {
		// The first answer is the one the server keeps.
		const answer = waiting.find((a) => a.questionId === question.id);
		if (answer) results.push(answer.chosen === question.key);
		else left.push(question);
	}
	const asked = results.length;
	return {
		steps: left.map((question, i) => ({
			type: 'bank',
			id: question.id,
			title: `Question ${asked + i + 1} of ${asked + left.length}`,
			level,
			question,
			passages: passagesOf(question, passages)
		})),
		before: { asked, right: results.filter(Boolean).length }
	};
}

// ---- What a step shows ----

/** How many lines or frames the step shows before its options appear, at least 1. */
export function revealCount(step: PlayStep): number {
	if (step.type === 'solve') return Math.max(1, step.ask ?? step.lines.length);
	if (step.type === 'pattern' && step.notes) return Math.max(1, step.frames.length);
	return 1;
}

/** How many of them are there when the step opens: those seen on the screen before stay. */
export function startShown(step: PlayStep): number {
	return step.type === 'solve' ? Math.max(1, step.from) : 1;
}

/** The step has a Check button and counts in the score. */
export function isGraded(step: PlayStep): boolean {
	if (step.type === 'solve') return step.ask !== null;
	return step.type !== 'card' && step.type !== 'flashcard';
}

/** How many choices an answer that is an index picks from; null for the other step types. */
function choiceCount(step: PlayStep): number | null {
	switch (step.type) {
		case 'question':
		case 'pattern':
			return step.options.length;
		case 'solve':
			return step.ask === null ? null : (step.lines[step.ask].ask?.options.length ?? 0);
		case 'mistake':
			return step.lines.length;
		case 'sentence':
			return step.passage.paragraphs.reduce((n, sentences) => n + sentences.length, 0);
		default:
			return null;
	}
}

/** The answer is complete, so Check can be pressed. */
export function isReady(step: PlayStep, value: StepValue | undefined): boolean {
	const choices = choiceCount(step);
	if (choices !== null) {
		return typeof value === 'number' && Number.isInteger(value) && value >= 0 && value < choices;
	}
	if (step.type === 'slider') return typeof value === 'number' && Number.isFinite(value);
	if (step.type === 'bank') return step.question.options.some((o) => o.label === value);
	if (step.type === 'sort') {
		return (
			Array.isArray(value) &&
			value.length === step.items.length &&
			value.every((group) => group !== null)
		);
	}
	return !isGraded(step);
}

/** The player's bottom button. `none`: the step brings its own (a flashcard). */
export function footerFor(
	step: PlayStep,
	value: StepValue | undefined,
	shown: number,
	graded: boolean
): { label: string; action: 'reveal' | 'check' | 'next' | 'none'; ready: boolean } {
	if (step.type === 'flashcard') return { label: '', action: 'none', ready: false };
	if (!graded && shown < revealCount(step)) {
		const label = step.type === 'solve' ? 'Show the next step' : 'Show the next one';
		return { label, action: 'reveal', ready: true };
	}
	if (!graded && isGraded(step)) {
		return { label: 'Check', action: 'check', ready: isReady(step, value) };
	}
	return { label: 'Continue', action: 'next', ready: true };
}

// ---- Grading ----

/** Slider steps such as 0.1 do not add up exactly (0.1 + 0.2 is not 0.3). */
const TOLERANCE = 1e-9;

function grade(right: boolean, why: Txt, answer?: string): Grade {
	return right || !answer ? { right, why } : { right, why, answer };
}

const letterAnswer = (letter: string) => `The answer is ${letter}.`;

/** Right or wrong, and why. Call it only for a graded step with a complete answer. */
export function gradeStep(step: PlayStep, value: StepValue): Grade {
	switch (step.type) {
		case 'question':
		case 'pattern':
			return grade(value === step.answer, step.why, letterAnswer(LETTERS[step.answer]));
		case 'solve': {
			const ask = step.ask === null ? undefined : step.lines[step.ask].ask;
			if (!ask) break;
			return grade(value === ask.answer, ask.why, letterAnswer(LETTERS[ask.answer]));
		}
		case 'mistake':
			return grade(value === step.answer, step.why, `The mistake is in line ${step.answer + 1}.`);
		case 'sentence':
			return grade(value === step.answer, step.why, `The answer is sentence ${step.answer + 1}.`);
		case 'bank': {
			const { key, explanation } = step.question;
			return grade(value === key, explanation ?? 'No explanation yet.', letterAnswer(key));
		}
		case 'slider': {
			const { accept } = step;
			if (typeof value !== 'number') return grade(false, step.why);
			if ('values' in accept) {
				return grade(
					accept.values.some((v) => Math.abs(v - value) <= TOLERANCE),
					step.why
				);
			}
			const { min = -Infinity, max = Infinity } = accept;
			return grade(value >= min - TOLERANCE && value <= max + TOLERANCE, step.why);
		}
		case 'sort':
			return grade(
				Array.isArray(value) && step.items.every((item, i) => item.group === value[i]),
				step.why
			);
	}
	return { right: true, why: '' };
}
