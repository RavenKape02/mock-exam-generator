// Checks the Learn tab's rules: how a lesson or a set of bank questions becomes player steps, how
// each step is graded, what today's plan shows, what the lesson validator finds, and how answers
// are kept and sent. Run by bun, which reads TypeScript as it is:
//
//   bun scripts/check-learn.mjs

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import {
	bankRun,
	expandLesson,
	footerFor,
	gradeStep,
	isGraded,
	isReady,
	plainText,
	revealCount,
	reviewToday,
	startShown,
	waitingFor
} from '../src/lib/learn/play.ts';
import { LESSONS as PLANNED } from '../src/lib/learn/lessons/index.ts';
import { planToday, quickOf, streakAfterFinish } from '../src/lib/learn/plan.ts';
import { clearPlace, readPlace, writePlace } from '../src/lib/state/learn-place.ts';
import { createOutbox } from '../src/lib/state/learn-queue.ts';
import { endLearn, settleLearn, wakeOutbox } from '../src/lib/state/learn-session.ts';
import { learnKey, readJson, removeKey, writeJson } from '../src/lib/state/learn-storage.ts';
import { sweepLearnStorage } from '../src/lib/state/learn-sweep.ts';
import { blindLesson, checkLesson, compareAnswers } from './check-lessons.mjs';

/** @typedef {import('../src/lib/learn/types.ts').Lesson} Lesson */
/** @typedef {import('../src/lib/learn/types.ts').Step} Step */
/** @typedef {import('../src/lib/learn/types.ts').PlayStep} PlayStep */
/** @typedef {import('../src/lib/learn/types.ts').LearnQuestion} LearnQuestion */
/** @typedef {import('../src/lib/api/learn.ts').LearnHome} LearnHome */

let count = 0;
/** One named check; the first failure stops the script with its name. */
async function check(/** @type {string} */ name, /** @type {() => unknown} */ run) {
	try {
		await run();
		count++;
	} catch (error) {
		console.error(`check-learn: ${name}`);
		throw error;
	}
}

// ---- A lesson with every step type ----

/** @type {Lesson} */
const lesson = {
	id: 'college/math/algebra/1-like-terms',
	texts: { story: { title: 'The market', paragraphs: [['One.', 'Two.'], ['Three.']] } },
	steps: [
		{ type: 'card', id: 's1', title: 'Read', body: ['Like terms have the same letters.'] },
		{
			type: 'solve',
			id: 's2',
			title: 'Watch',
			problem: '2x + 3x',
			lines: [
				{ text: '(2 + 3)x', note: 'Group them' },
				{ text: '5x', note: 'Add' }
			]
		},
		{
			type: 'solve',
			id: 's3',
			title: 'Finish it',
			problem: '2x = 6',
			lines: [
				{ text: '2x/2 = 6/2', note: 'Divide both sides by 2' },
				{
					text: 'x = 3',
					note: 'Work it out',
					ask: { options: ['x = 3', 'x = 4'], answer: 0, why: '6 divided by 2 is 3.' }
				}
			]
		},
		{
			type: 'solve',
			id: 's4',
			title: 'Two steps',
			problem: '2x + 1 = 7',
			lines: [
				{ text: '2x + 1 - 1 = 7 - 1', note: 'Take away 1' },
				{
					text: '2x = 6',
					note: 'Work it out',
					ask: { options: ['2x = 8', '2x = 6'], answer: 1, why: '7 minus 1 is 6.' }
				},
				{ text: '2x/2 = 6/2', note: 'Divide both sides by 2' },
				{
					text: 'x = 3',
					note: 'Work it out',
					ask: { options: ['x = 2', 'x = 4', 'x = 3'], answer: 2, why: '6 divided by 2 is 3.' }
				}
			]
		},
		{
			type: 'question',
			id: 's5',
			title: 'Try it',
			text: 'story',
			options: ['4x', '5x'],
			answer: 1,
			why: '2 + 3 is 5.'
		},
		{
			type: 'mistake',
			id: 's6',
			title: 'Find it',
			lines: ['a', 'b', 'c'],
			answer: 1,
			fix: 'B',
			why: 'Because.'
		},
		{ type: 'flashcard', id: 's7', title: 'Recall', front: 'x', back: 'y' },
		{
			type: 'sentence',
			id: 's8',
			title: 'Prove it',
			text: 'story',
			answer: 2,
			why: 'It says so.'
		},
		{
			type: 'pattern',
			id: 's9',
			title: 'What is next?',
			frames: [{ alt: 'one', text: '1' }, { alt: 'two', text: '2' }, null],
			columns: 3,
			notes: ['Start', 'One more', 'And again'],
			options: [
				{ alt: 'three', text: '3' },
				{ alt: 'four', text: '4' }
			],
			answer: 0,
			why: 'One more each time.'
		},
		{
			type: 'pattern',
			id: 's10',
			title: 'Odd one out',
			frames: [],
			columns: 2,
			options: [
				{ alt: 'a', text: 'a' },
				{ alt: 'b', text: 'b' }
			],
			answer: 1,
			why: 'It is turned.'
		},
		{
			type: 'slider',
			id: 's11',
			title: 'Make it steep',
			scene: 'line',
			label: 'Slope',
			min: 0,
			max: 4,
			step: 0.1,
			start: 0,
			accept: { min: 2, max: 3 },
			why: 'Steeper.'
		},
		{
			type: 'sort',
			id: 's12',
			title: 'Sort',
			groups: ['Has x', 'No x'],
			items: [
				{ text: '3x', group: 0 },
				{ text: '3', group: 1 },
				{ text: '4', group: 1 },
				{ text: 'x', group: 0 }
			],
			why: 'Look for the letter.'
		}
	]
};
const steps = expandLesson(lesson);
const step = (/** @type {string} */ id) => {
	const found = steps.find((s) => s.id === id);
	assert.ok(found, `no step ${id}`);
	return found;
};
/** The step as one solve screen */
const solve = (/** @type {string} */ id) => {
	const s = step(id);
	assert.equal(s.type, 'solve');
	return /** @type {import('../src/lib/learn/types.ts').SolvePlay} */ (s);
};

await check('steps keep the order of the file, and two asks make two screens', () => {
	assert.deepEqual(
		steps.map((s) => s.id),
		['s1', 's2', 's3', 's4', 's4.2', 's5', 's6', 's7', 's8', 's9', 's10', 's11', 's12']
	);
});

await check('a solve step with no ask is one screen to watch', () => {
	const watch = solve('s2');
	assert.equal(watch.ask, null);
	assert.equal(watch.from, 0);
	assert.equal(watch.lines.length, 2);
	assert.equal(isGraded(watch), false);
	assert.equal(startShown(watch), 1);
	assert.equal(revealCount(watch), 2);
});

await check('a solve step with one ask is one screen', () => {
	const one = solve('s3');
	assert.equal(one.ask, 1);
	assert.equal(one.from, 0);
	assert.equal(revealCount(one), 1);
});

await check('the second screen shows the first answer and what was already seen', () => {
	const first = solve('s4');
	const second = solve('s4.2');
	assert.equal(first.ask, 1);
	assert.equal(first.lines.length, 2);
	assert.equal(second.ask, 3);
	assert.equal(second.from, 2);
	assert.equal(second.lines.length, 4);
	assert.equal(second.lines[1].text, '2x = 6');
	assert.equal(second.lines[1].ask, undefined);
	assert.equal(startShown(second), 2);
	assert.equal(revealCount(second), 3);
});

await check('everything is shown once revealCount lines are', () => {
	for (const s of steps) assert.ok(startShown(s) <= revealCount(s), s.id);
	assert.equal(revealCount(step('s9')), 3);
	assert.equal(revealCount(step('s10')), 1);
	assert.equal(revealCount(step('s5')), 1);
});

await check('an ask on the first line has nothing to reveal', () => {
	const [first] = expandLesson({
		id: lesson.id,
		steps: [
			{
				type: 'solve',
				id: 'a',
				title: 'A',
				problem: 'p',
				lines: [{ text: '1', note: 'n', ask: { options: ['1', '2'], answer: 0, why: 'w' } }]
			}
		]
	});
	assert.equal(revealCount(first), 1);
	assert.equal(footerFor(first, undefined, startShown(first), false).action, 'check');
});

await check('a line with its own hint uses it on its screen, and only there', () => {
	const copy = structuredClone(lesson);
	const two = copy.steps[3];
	assert.ok(two.type === 'solve' && two.lines[3].ask);
	two.hint = 'Undo the plus first.';
	two.lines[3].ask.hint = 'Now undo the times.';
	const [first, second] = expandLesson(copy).filter((s) => s.id.startsWith('s4'));
	assert.equal('hint' in first && first.hint, 'Undo the plus first.');
	assert.equal('hint' in second && second.hint, 'Now undo the times.');
	assert.equal('hint' in solve('s4'), false);
});

await check('a step gets its text, and the lesson file is left alone', () => {
	const question = step('s5');
	assert.ok(question.type === 'question');
	assert.equal(question.passage?.title, 'The market');
	const sentence = step('s8');
	assert.ok(sentence.type === 'sentence');
	assert.equal(sentence.passage.paragraphs.length, 2);
	assert.ok(!('passage' in lesson.steps[4]));
	assert.throws(() => expandLesson({ ...lesson, texts: {} }));
});

// ---- The button at the bottom ----

/** [step, a full answer] for every graded type, right then wrong */
/** @type {[string, import('../src/lib/learn/types.ts').StepValue, import('../src/lib/learn/types.ts').StepValue, string | undefined][]} */
const answers = [
	['s3', 0, 1, 'The answer is A.'],
	['s4', 1, 0, 'The answer is B.'],
	['s4.2', 2, 0, 'The answer is C.'],
	['s5', 1, 0, 'The answer is B.'],
	['s6', 1, 2, 'The mistake is in line 2.'],
	['s8', 2, 0, 'The answer is sentence 3.'],
	['s9', 0, 1, 'The answer is A.'],
	['s10', 1, 0, 'The answer is B.'],
	['s11', 2.5, 1.9, undefined],
	['s12', [0, 1, 1, 0], [0, 1, 0, 0], undefined]
];

await check('the button of a step with nothing to check', () => {
	assert.deepEqual(footerFor(step('s1'), undefined, 1, false), {
		label: 'Continue',
		action: 'next',
		ready: true
	});
	assert.equal(footerFor(step('s7'), undefined, 1, false).action, 'none');
	assert.deepEqual(footerFor(step('s2'), undefined, 1, false), {
		label: 'Show the next step',
		action: 'reveal',
		ready: true
	});
	assert.equal(footerFor(step('s2'), undefined, 2, false).action, 'next');
});

await check('the button of a graded step, before and after Check', () => {
	for (const [id, right] of answers) {
		const s = step(id);
		assert.ok(isGraded(s), id);
		const all = revealCount(s);
		assert.deepEqual(
			footerFor(s, undefined, all, false),
			{ label: 'Check', action: 'check', ready: false },
			id
		);
		assert.equal(footerFor(s, right, all, false).ready, true, id);
		assert.deepEqual(
			footerFor(s, right, all, true),
			{ label: 'Continue', action: 'next', ready: true },
			id
		);
	}
	assert.equal(footerFor(step('s9'), undefined, 1, false).label, 'Show the next one');
	assert.equal(footerFor(step('s9'), 0, 2, false).action, 'reveal');
	assert.equal(footerFor(step('s4.2'), undefined, 2, false).action, 'reveal');
});

await check('a half-filled answer is not ready', () => {
	assert.equal(isReady(step('s12'), [0, null, 1, 0]), false);
	assert.equal(isReady(step('s12'), [0, 1]), false);
	assert.equal(isReady(step('s5'), 2), false);
	assert.equal(isReady(step('s5'), -1), false);
	assert.equal(isReady(step('s11'), undefined), false);
	assert.equal(isReady(step('s11'), 0), true);
});

// ---- Grading ----

await check('right and wrong for every graded step', () => {
	for (const [id, right, wrong, answer] of answers) {
		const good = gradeStep(step(id), right);
		assert.equal(good.right, true, id);
		assert.equal(good.answer, undefined, id);
		assert.ok(plainText(good.why), id);
		const bad = gradeStep(step(id), wrong);
		assert.equal(bad.right, false, id);
		assert.equal(bad.answer, answer, id);
	}
});

await check('a slider counts both ends of what it accepts', () => {
	const slider = step('s11');
	assert.ok(slider.type === 'slider');
	for (const [value, right] of /** @type {[number, boolean][]} */ ([
		[2, true],
		[3, true],
		[0.1 * 20, true],
		[1.9, false],
		[3.1, false]
	])) {
		assert.equal(gradeStep(slider, value).right, right, String(value));
	}
	const from = { ...slider, accept: { min: 2 } };
	assert.equal(gradeStep(from, 4).right, true);
	assert.equal(gradeStep(from, 1.9).right, false);
	const values = { ...slider, accept: { values: [0.3, 4] } };
	assert.equal(gradeStep(values, 0.1 + 0.2).right, true);
	assert.equal(gradeStep(values, 0.4).right, false);
});

await check('text parts join with no space added', () => {
	assert.equal(plainText(['Use ', { fil: 'nang' }, '.']), 'Use nang.');
	assert.equal(plainText({ fil: 'ng' }), 'ng');
});

// ---- Bank questions ----

/** @returns {LearnQuestion} */
const question = (/** @type {string} */ id, /** @type {Partial<LearnQuestion>} */ more = {}) => ({
	id,
	subject: 'math',
	topic: 'algebra',
	passageId: null,
	stem: `Question ${id}`,
	figure: null,
	options: [
		{ label: 'A', text: '1' },
		{ label: 'B', text: '2' }
	],
	dependsOn: null,
	language: 'en',
	key: 'B',
	explanation: null,
	source: null,
	before: [],
	...more
});
const passage = (/** @type {string} */ id) => ({ id, title: null, text: id });
const three = [question('q1'), question('q2'), question('q3')];

await check('bank questions become numbered steps', () => {
	const run = bankRun({ questions: three, passages: {}, level: 'college', waiting: [] });
	assert.deepEqual(
		run.steps.map((s) => [s.type, s.id, s.title, s.level]),
		[1, 2, 3].map((n) => ['bank', `q${n}`, `Question ${n} of 3`, 'college'])
	);
	assert.deepEqual(run.before, { asked: 0, right: 0 });
});

await check('waiting answers are left out, graded, and counted in the numbers', () => {
	const run = bankRun({
		questions: three,
		passages: {},
		level: 'college',
		waiting: [
			{ questionId: 'q1', chosen: 'B' },
			{ questionId: 'q3', chosen: 'A' },
			{ questionId: 'q3', chosen: 'B' }, // only the first answer counts
			{ questionId: 'gone', chosen: 'B' }
		]
	});
	assert.deepEqual(
		run.steps.map((s) => s.title),
		['Question 3 of 3']
	);
	assert.deepEqual(run.before, { asked: 2, right: 1 });
});

await check('questions a Quick 5 already has answers for count too', () => {
	const run = bankRun({
		questions: [question('q3')],
		passages: {},
		level: 'college',
		answered: { q1: true, q2: false },
		waiting: [{ questionId: 'q1', chosen: 'A' }]
	});
	assert.equal(run.steps[0].title, 'Question 3 of 3');
	assert.deepEqual(run.before, { asked: 2, right: 1 });
});

await check('all answered leaves no steps; nothing at all leaves nothing', () => {
	const waiting = three.map((q) => ({ questionId: q.id, chosen: 'B' }));
	const done = bankRun({ questions: three, passages: {}, level: 'college', waiting });
	assert.equal(done.steps.length, 0);
	assert.deepEqual(done.before, { asked: 3, right: 3 });
	const none = bankRun({ questions: [], passages: {}, level: 'college', waiting: [] });
	assert.deepEqual(none, { steps: [], before: { asked: 0, right: 0 } });
});

await check('only answers of this review or this set are waiting for it', () => {
	const at = '2026-12-23T10:00:00.000Z';
	/** @type {import('../src/lib/api/learn.ts').LearnAnswer[]} */
	const waiting = [
		{ kind: 'review', id: '1', questionId: 'q1', chosen: 'A', at },
		{ kind: 'quick5', id: '2', setId: 'set-1', questionId: 'q2', chosen: 'A', at },
		{ kind: 'quick5', id: '3', setId: 'set-2', questionId: 'q3', chosen: 'A', at },
		{ kind: 'lesson', id: '4', lessonId: lesson.id, stepId: 's5', correct: true, at }
	];
	const ids = (/** @type {{ questionId: string }[]} */ list) => list.map((a) => a.questionId);
	assert.deepEqual(ids(waitingFor(waiting, { kind: 'review' })), ['q1']);
	assert.deepEqual(ids(waitingFor(waiting, { kind: 'quick5', setId: 'set-1' })), ['q2']);
});

await check('an answer from an earlier day does not stand for today’s', () => {
	const at = { early: '2026-12-22T15:00:00.000Z', today: '2026-12-23T02:00:00.000Z' };
	/** @returns {import('../src/lib/api/learn.ts').LearnAnswer} */
	const review = (/** @type {string} */ q, /** @type {string} */ chosen, when = at.early) => ({
		kind: 'review',
		id: `${q}-${when}`,
		questionId: q,
		chosen,
		at: when
	});
	const { questions, given } = reviewToday(
		three,
		[review('q1', 'A'), review('q2', 'B'), review('q3', 'A'), review('q3', 'B', at.today)],
		(when) => when === at.today
	);
	// q1 was wrong yesterday, so it is due again; q2 was right; q3 was wrong, and answered today.
	assert.deepEqual(
		questions.map((q) => q.id),
		['q1', 'q3']
	);
	assert.deepEqual(
		given.map((a) => a.id),
		[`q3-${at.today}`]
	);
});

await check('a step carries its passages once, its parents’ first', () => {
	const run = bankRun({
		questions: [
			question('q1', {
				passageId: 'p2',
				before: [question('q0', { passageId: 'p1' }), question('q00', { passageId: 'p2' })]
			})
		],
		passages: { p1: passage('p1'), p2: passage('p2') },
		level: 'college',
		waiting: []
	});
	assert.deepEqual(
		run.steps[0].passages.map((p) => p.id),
		['p1', 'p2']
	);
});

await check('a bank step is graded by its letter', () => {
	const { steps: bank } = bankRun({
		questions: [question('q1'), question('q2', { explanation: 'Line one.\n\nLine two.' })],
		passages: {},
		level: 'college',
		waiting: []
	});
	assert.equal(footerFor(bank[0], undefined, 1, false).ready, false);
	assert.equal(isReady(bank[0], 'E'), false);
	assert.equal(footerFor(bank[0], 'A', 1, false).ready, true);
	assert.deepEqual(gradeStep(bank[0], 'B'), { right: true, why: 'No explanation yet.' });
	assert.deepEqual(gradeStep(bank[1], 'A'), {
		right: false,
		why: 'Line one.\n\nLine two.',
		answer: 'The answer is B.'
	});
});

// ---- Today's plan ----

const LESSONS = /** @type {import('../src/lib/learn/types.ts').LessonInfo[]} */ ([
	{ id: 'college/math/algebra/1-like-terms', title: 'Like terms' },
	{ id: 'college/math/algebra/2-linear-equations', title: 'Equations' },
	{ id: 'college/science/biology/1-cells', title: 'Cells' }
]);
const topic = (/** @type {any} */ more) => ({
	subject: 'math',
	topic: 'algebra',
	state: 'new',
	answered: 0,
	correct: 0,
	rank: 0,
	newLeft: 40,
	openSet: null,
	...more
});
/** @returns {LearnHome} */
const home = (/** @type {Partial<LearnHome>} */ more = {}) => ({
	level: 'college',
	streak: { days: 0, todayDone: false },
	review: { left: 0, doneToday: 0 },
	mock: { due: true, doneToday: false, lastOn: null, openExamId: null },
	topicDone: null,
	examDate: null,
	daysLeft: null,
	topics: [
		topic({ subject: 'science', topic: 'biology', rank: 1, newLeft: 3 }),
		topic({ rank: 0 })
	],
	finishedLessons: [],
	usage: { usedToday: 0, dailyLimit: 1200, left: 1200, resetsAt: '2026-12-23T16:00:00Z' },
	...more
});
const noMock = { due: false, doneToday: false, lastOn: '2026-12-22', openExamId: null };
const algebraDone = LESSONS.slice(0, 2).map((l) => l.id);

await check('a new student gets a lesson and a mock exam', () => {
	assert.deepEqual(planToday(home(), LESSONS), [
		{ kind: 'lesson', lesson: LESSONS[0], subject: 'math', topic: 'algebra', done: false },
		{ kind: 'mock', openExamId: null, done: false }
	]);
});

await check('daily review comes first, waiting or done', () => {
	const waiting = planToday(home({ review: { left: 12, doneToday: 3 } }), LESSONS);
	assert.deepEqual(waiting[0], { kind: 'review', count: 12, done: false });
	assert.equal(waiting.length, 3);
	const done = planToday(home({ review: { left: 0, doneToday: 5 } }), LESSONS);
	assert.deepEqual(done[0], { kind: 'review', count: 5, done: true });
});

await check('the weakest topic gives its next lesson, then Quick 5', () => {
	const next = planToday(home({ mock: noMock, finishedLessons: [algebraDone[0]] }), LESSONS);
	assert.ok(next[0].kind === 'lesson');
	assert.equal(next[0].lesson.id, algebraDone[1]);
	assert.deepEqual(planToday(home({ mock: noMock, finishedLessons: algebraDone }), LESSONS), [
		{ kind: 'quick5', size: 5, left: 5, subject: 'math', topic: 'algebra', done: false }
	]);
});

await check('with no new questions the next topic is used', () => {
	const topics = [
		topic({ newLeft: 0 }),
		topic({ subject: 'science', topic: 'biology', rank: 1, newLeft: 3 })
	];
	const lessonNext = planToday(
		home({ mock: noMock, topics, finishedLessons: algebraDone }),
		LESSONS
	);
	assert.ok(lessonNext[0].kind === 'lesson');
	assert.equal(lessonNext[0].topic, 'biology');
	const everyLesson = LESSONS.map((l) => l.id);
	const quick = planToday(home({ mock: noMock, topics, finishedLessons: everyLesson }), LESSONS);
	assert.deepEqual(quick, [
		{ kind: 'quick5', size: 3, left: 3, subject: 'science', topic: 'biology', done: false }
	]);
});

await check('with no limit left Quick 5 is never offered', () => {
	const usage = { usedToday: 1200, dailyLimit: 1200, left: 0, resetsAt: '' };
	const plan = planToday(home({ mock: noMock, usage, finishedLessons: algebraDone }), LESSONS);
	assert.ok(plan[0].kind === 'lesson'); // the next topic's lesson still works
	const all = planToday(home({ mock: noMock, usage }), []);
	assert.deepEqual(all, []);
	const two = planToday(home({ mock: noMock, usage: { ...usage, left: 2 } }), []);
	assert.ok(two[0].kind === 'quick5');
	assert.equal(two[0].size, 2);
});

await check('a half-done Quick 5 is offered with nothing new or no limit left', () => {
	const openSet = { size: 5, left: 3 };
	const usage = { usedToday: 1200, dailyLimit: 1200, left: 0, resetsAt: '' };
	for (const more of [
		{ topics: [topic({ newLeft: 0, openSet })] },
		{ topics: [topic({ openSet })], usage }
	]) {
		assert.deepEqual(planToday(home({ mock: noMock, ...more }), []), [
			{ kind: 'quick5', size: 5, left: 3, subject: 'math', topic: 'algebra', done: false }
		]);
	}
	const { usage: today } = home();
	assert.deepEqual(quickOf({ newLeft: 40, openSet: null }, today), { size: 5, left: 5 });
	assert.equal(quickOf({ newLeft: 0, openSet: null }, today), null);
	assert.equal(quickOf({ newLeft: 40, openSet: null }, usage), null);
});

await check('the finished topic task stays, marked done', () => {
	/** @type {LearnHome['topicDone']} */
	const byLesson = {
		kind: 'lesson',
		subject: 'science',
		topic: 'biology',
		lessonId: 'college/science/biology/1-cells',
		size: null
	};
	assert.deepEqual(planToday(home({ mock: noMock, topicDone: byLesson }), LESSONS), [
		{ kind: 'lesson', lesson: LESSONS[2], subject: 'science', topic: 'biology', done: true }
	]);
	const removed = planToday(home({ mock: noMock, topicDone: byLesson }), []);
	assert.ok(removed[0].kind === 'lesson' && removed[0].done);
	assert.deepEqual(
		planToday(
			home({
				mock: noMock,
				topicDone: {
					kind: 'quick5',
					subject: 'math',
					topic: 'algebra',
					lessonId: null,
					size: 3
				}
			}),
			LESSONS
		),
		[{ kind: 'quick5', size: 3, left: 0, subject: 'math', topic: 'algebra', done: true }]
	);
});

await check('the mock exam: not due, due, open and done', () => {
	const mock = (/** @type {LearnHome['mock']} */ m) =>
		planToday(home({ mock: m }), LESSONS).filter((t) => t.kind === 'mock');
	assert.deepEqual(mock(noMock), []);
	assert.deepEqual(mock({ ...noMock, due: true }), [
		{ kind: 'mock', openExamId: null, done: false }
	]);
	assert.deepEqual(mock({ ...noMock, openExamId: 'e1' }), [
		{ kind: 'mock', openExamId: 'e1', done: false }
	]);
	assert.deepEqual(mock({ ...noMock, doneToday: true }), [
		{ kind: 'mock', openExamId: null, done: true }
	]);
});

await check('the streak after a finish', () => {
	assert.equal(streakAfterFinish({ days: 6, todayDone: false }), 7);
	assert.equal(streakAfterFinish({ days: 6, todayDone: true }), 6);
});

// ---- The lesson validator ----

/** The lesson after one change, checked as the file of `id`. */
const checked = (/** @type {(l: any) => void} */ change, id = lesson.id) => {
	const copy = structuredClone(lesson);
	change(copy);
	return checkLesson(id, copy);
};
const stepOf = (/** @type {any} */ l, /** @type {string} */ id) =>
	l.steps.find((/** @type {any} */ s) => s.id === id);

await check('the list has 150 lessons, each with its own id in the server’s format', () => {
	const format = /^(college|high_school)\/[a-z]+\/[a-z0-9-]{1,64}\/[0-9]-[a-z0-9-]{1,48}$/;
	assert.equal(PLANNED.length, 150);
	assert.equal(new Set(PLANNED.map((l) => l.id)).size, 150);
	for (const { id, title } of PLANNED) assert.ok(format.test(id) && title, id);
});

await check('the validator passes a good lesson', () => {
	assert.deepEqual(checked(() => {}).problems, []);
	// Absolute values are not a table.
	const bars = checked((l) => {
		stepOf(l, 's5').options = ['|-5|', '|5|'];
		l.steps[0].body = ['|x + 2| = |3|\n|x + 2| = 3'];
	});
	assert.deepEqual(bars.problems, []);
	// The rest of this circle would leave the box.
	const arc = checked((l) => {
		l.steps[0].picture = { alt: 'a', draw: [{ arc: [90, 50, 20, 120, -120] }] };
	});
	assert.deepEqual(arc.problems, []);
	// The point can stand between two grid lines and on the edge of the paper.
	for (const point of ['4,4', '-2,6', '0.5,-1.5']) {
		const { problems } = checked((l) => (stepOf(l, 's11').params = { point }));
		assert.deepEqual(problems, [], point);
	}
});

await check('the validator finds each mistake', () => {
	/** @type {[string, (l: any) => void][]} */
	const mistakes = [
		['its id is', (l) => (l.id = 'college/math/algebra/3-slope')],
		['steps (8 to 12)', (l) => l.steps.splice(6, 5)],
		['two steps have the id', (l) => (l.steps[0].id = 's2')],
		['bad id', (l) => (l.steps[0].id = 'S 1')],
		['has no title', (l) => (l.steps[0].title = ' ')],
		['has no why', (l) => (stepOf(l, 's5').why = '')],
		['has no why', (l) => delete stepOf(l, 's5').why],
		['answer 2 is not one of its options', (l) => (stepOf(l, 's5').answer = 2)],
		['answer 3 is not one of its lines', (l) => (stepOf(l, 's6').answer = 3)],
		['is past the last sentence', (l) => (stepOf(l, 's8').answer = 3)],
		["is not the line's text", (l) => (stepOf(l, 's3').lines[1].text = 'x = 9')],
		['has lines after its last ask', (l) => stepOf(l, 's3').lines.push({ text: 'a', note: 'b' })],
		['two equal options', (l) => (stepOf(l, 's5').options = ['5x', ['5', 'x']])],
		['two equal options (by alt)', (l) => (stepOf(l, 's9').options[1].alt = 'three')],
		['empty one among its options', (l) => (stepOf(l, 's5').options = ['', '5x'])],
		['empty one among its lines', (l) => (stepOf(l, 's6').lines[2] = ' ')],
		['has 1 options', (l) => (stepOf(l, 's5').options = ['4x'])],
		['has 6 options', (l) => (stepOf(l, 's5').options = ['1', '2', '3', '4', '5', '6'])],
		['has 3 items', (l) => stepOf(l, 's12').items.pop()],
		['has 1 groups', (l) => (stepOf(l, 's12').groups = ['Has x'])],
		['group 2 is empty', (l) => stepOf(l, 's12').groups.push('Other')],
		['is in no group', (l) => (stepOf(l, 's12').items[0].group = 5)],
		['is already right', (l) => (stepOf(l, 's11').start = 2)],
		['no stop is right', (l) => (stepOf(l, 's11').accept = { values: [2.05] })],
		['is not a stop', (l) => (stepOf(l, 's11').start = 0.05)],
		['unknown scene', (l) => (stepOf(l, 's11').scene = 'rocket')],
		['has no parameter "slope"', (l) => (stepOf(l, 's11').params = { slope: 1 })],
		['point cannot be "4;4"', (l) => (stepOf(l, 's11').params = { point: '4;4' })],
		['point cannot be "4,4.2"', (l) => (stepOf(l, 's11').params = { point: '4,4.2' })],
		['point cannot be "2,6.5"', (l) => (stepOf(l, 's11').params = { point: '2,6.5' })],
		['line 1: has an empty hint', (l) => (stepOf(l, 's3').lines[1].ask.hint = ' ')],
		[
			'leaves the 100 squares',
			(l) => Object.assign(stepOf(l, 's11'), { scene: 'percent-grid', params: {}, max: 150 })
		],
		[
			'pushes with less than 0',
			(l) => Object.assign(stepOf(l, 's11'), { scene: 'force', params: { mass: 2 }, min: -5 })
		],
		['needs "mass"', (l) => (stepOf(l, 's11').scene = 'force')],
		['uses \\log', (l) => (l.steps[0].body = ['$\\log x$'])],
		['uses \\sqrt[ ]', (l) => (l.steps[0].body = ['$\\sqrt[3]{8}$'])],
		['has a $ without its pair', (l) => (l.steps[0].body = ['It costs $5.'])],
		['names "UPCAT"', (l) => (l.steps[0].body = ['Like the UPCAT.'])],
		['names "UP"', (l) => (stepOf(l, 's9').options[0].alt = 'the UP seal')],
		['more than one mistake', (l) => (l.steps[4] = { ...stepOf(l, 's6'), id: 'm' })],
		['shows a mistake before', (l) => l.steps.push(...l.steps.splice(3, 1))],
		['has no text "tale"', (l) => (stepOf(l, 's8').text = 'tale')],
		['no step uses the text "extra"', (l) => (l.texts.extra = l.texts.story)],
		['has a table', (l) => (l.steps[0].body = ['| a | b |\n| - | - |'])],
		// One backslash instead of two
		['"\\frac"', (l) => (l.steps[0].body = ['$\frac{1}{2}$'])],
		['"\\times"', (l) => (stepOf(l, 's5').options = ['$3 \times 4$', '7'])],
		['"\\neq"', (l) => (l.steps[0].body = ['$x \neq 3$'])],
		['line break between two $', (l) => (l.steps[0].body = ['$x =\n3$'])],
		['shows "^+"', (l) => (l.steps[0].body = ['H^+ is an ion'])],
		['has a blank line', (l) => (l.steps[0].body = ['One.\n\nTwo.'])],
		['exactly one of shapes', (l) => delete stepOf(l, 's9').frames[0].text],
		[
			'option 0 needs exactly one of shapes',
			(l) => (stepOf(l, 's10').options[0] = { alt: 'a', shapes: [] })
		],
		['frame 1 needs exactly one', (l) => (stepOf(l, 's9').frames[1] = { alt: 'two', text: ' ' })],
		['item 1 needs either', (l) => (stepOf(l, 's12').items[1].text = '')],
		['a group with no name', (l) => (stepOf(l, 's12').groups[0] = '')],
		['notes for 3 frames', (l) => stepOf(l, 's9').notes.pop()],
		['do not fill rows of 2', (l) => (stepOf(l, 's9').columns = 2)],
		['has no alt', (l) => (l.steps[0].picture = { alt: '', draw: [{ circle: [50, 50, 9] }] })],
		['has no parts', (l) => (l.steps[0].picture = { alt: 'a', draw: [] })],
		[
			'outside 0 to 100',
			(l) => (l.steps[0].picture = { alt: 'a', draw: [{ line: [[0, 0], [101, 5]] }] }) // prettier-ignore
		],
		[
			'outside 0 to 100',
			(l) => (l.steps[0].picture = { alt: 'a', draw: [{ circle: [5, 50, 9] }] })
		],
		// Its ends are inside, but it bulges out on the right, and at the bottom
		[
			'outside 0 to 100',
			(l) => (l.steps[0].picture = { alt: 'a', draw: [{ arc: [90, 50, 20, 300, 420] }] })
		],
		[
			'outside 0 to 100',
			(l) => (l.steps[0].picture = { alt: 'a', draw: [{ arc: [50, 90, 30, 0, 180] }] })
		],
		[
			'picture: scene angle needs "shape"',
			(l) => (l.steps[0].picture = { alt: 'a', scene: 'angle', value: 40 })
		]
	];
	for (const [expected, change] of mistakes) {
		const { problems } = checked(change);
		assert.ok(
			problems.some((p) => p.includes(expected)),
			`expected "${expected}", found ${JSON.stringify(problems)}`
		);
	}
});

await check('a solve step has a hint when each of its asks has one', () => {
	const hinted = (/** @type {(l: any) => void} */ change) =>
		!checked(change).warnings.some((w) => w.startsWith('s4: has no hint'));
	const asks = (/** @type {any} */ l) => [1, 3].map((i) => stepOf(l, 's4').lines[i].ask);
	assert.ok(!hinted(() => {}));
	assert.ok(!hinted((l) => (asks(l)[0].hint = 'A clue')));
	assert.ok(hinted((l) => asks(l).forEach((ask) => (ask.hint = 'A clue'))));
	assert.ok(hinted((l) => (stepOf(l, 's4').hint = 'A clue')));
	const { warnings } = checked((l) => {
		stepOf(l, 's3').hint = 'A clue';
		stepOf(l, 's3').lines[1].ask.hint = 'Another clue';
	});
	assert.ok(warnings.includes('s3: its own hint never shows, because each ask has one'));
});

await check('a title that is too long for one line is worth a look', () => {
	const long = (/** @type {number} */ length) =>
		checked((l) => (l.steps[0].title = 'a'.repeat(length))).warnings.filter((w) =>
			w.includes('title')
		);
	assert.deepEqual(long(30), []);
	assert.deepEqual(long(31), ['s1: its title has 31 characters (30 fit on one line)']);
});

await check('right letters that can be guessed are worth a look', () => {
	// The lettered steps are s3 A, s4 B, s4.2 C, s5 B, s9 A and s10 B. A mistake step is between s5 and s9.
	const letters = (/** @type {(l: any) => void} */ change) =>
		checked(change).warnings.filter((w) => / is right /.test(w));
	const answer = (/** @type {any} */ l, /** @type {string} */ id, /** @type {number} */ to) => {
		const step = stepOf(l, id);
		if (step.type !== 'solve') return (step.answer = to);
		const line = step.lines.at(-1);
		line.ask.answer = to;
		line.text = line.ask.options[to];
	};
	assert.deepEqual(
		letters(() => {}),
		[]
	);
	// s4, s4.2 and s5
	assert.deepEqual(
		letters((l) => answer(l, 's4', 1)),
		['s5: B is right for the 3rd time in a row', 'B is right in 4 of 6 lettered steps']
	);
	// Half of them is fine, and so is a step without letters between two of them.
	assert.deepEqual(
		letters((l) => answer(l, 's9', 1)),
		['B is right in 4 of 6 lettered steps']
	);
	assert.deepEqual(
		letters((l) => {
			answer(l, 's9', 1);
			answer(l, 's5', 0);
		}),
		[]
	);
});

await check('a mistyped lesson name fails instead of checking nothing', () => {
	const run = (/** @type {string} */ prefix) =>
		spawnSync(process.execPath, ['check-lessons.mjs', prefix], {
			cwd: import.meta.dirname,
			encoding: 'utf8'
		});
	const typo = run('college/maths');
	assert.equal(typo.status, 1);
	assert.match(typo.stderr, /No lesson starts with college\/maths/);
	assert.doesNotMatch(run('college/math').stderr, /No lesson starts/);
});

await check('a Filipino lesson must mark its Filipino words', () => {
	const id = 'college/language/filipino-grammar/1-ng-at-nang';
	const none = checked((l) => (l.id = id), id);
	assert.deepEqual(none.problems, ['marks nothing as Filipino ({ fil })']);
	const some = checked((l) => {
		l.id = id;
		stepOf(l, 's5').options = [{ fil: 'ng' }, { fil: 'nang' }];
	}, id);
	assert.deepEqual(some.problems, []);
	assert.ok(some.warnings.some((w) => w.startsWith('s6: has no Filipino')));
	assert.ok(!some.warnings.some((w) => w.startsWith('s5: has no Filipino')));
});

await check('the blind copy holds no answers, and comparing finds the differences', () => {
	const text = JSON.stringify(blindLesson(lesson).steps);
	for (const key of ['answer', 'why', 'fix', 'note', 'accept', 'group']) {
		assert.ok(!text.includes(`"${key}":`), key);
	}
	assert.ok(!text.includes('"text":"2x = 6"'));
	assert.ok(text.includes('"answerAs":"s4.2"'));
	const right = Object.fromEntries(answers.map(([id, value]) => [id, value]));
	assert.deepEqual(compareAnswers(lesson, right), []);
	assert.deepEqual(compareAnswers(lesson, { ...right, s5: 'B' }), []);
	const differences = compareAnswers(lesson, { ...right, s5: 0, s12: [0, 0, 0, 0], s99: 1 });
	assert.deepEqual(
		differences.map((d) => d.split(':')[0]),
		['s5', 's12', 's99']
	);
});

// ---- The outbox ----

/** localStorage for bun, which has none. `blocked` throws on any use, `full` only on writes. */
const storage = {
	/** @type {Map<string, string>} */
	map: new Map(),
	blocked: false,
	full: false,
	reset() {
		this.map.clear();
		this.blocked = this.full = false;
	},
	use() {
		if (this.blocked) throw new Error('blocked');
	},
	getItem(/** @type {string} */ key) {
		this.use();
		return this.map.get(key) ?? null;
	},
	setItem(/** @type {string} */ key, /** @type {string} */ value) {
		this.use();
		if (this.full) throw new Error('full');
		this.map.set(key, value);
	},
	removeItem(/** @type {string} */ key) {
		this.use();
		this.map.delete(key);
	}
};
// As in a browser, its own properties are what it stores.
const asInBrowser = new Proxy(storage, {
	ownKeys: () => (storage.use(), [...storage.map.keys()]),
	getOwnPropertyDescriptor: () => ({ enumerable: true, configurable: true, value: '' })
});
Object.defineProperty(globalThis, 'localStorage', { value: asInBrowser, configurable: true });

/** @typedef {import('../src/lib/state/learn-queue.ts').Batch} Batch */
/** @typedef {import('../src/lib/api/learn.ts').SyncResult} SyncResult */

const time = (/** @type {number} */ second) =>
	new Date(Date.UTC(2026, 11, 23, 10, 0, second)).toISOString();
/** @returns {import('../src/lib/api/learn.ts').LearnAnswer} */
const answerOf = (/** @type {string} */ id, second = 0) => ({
	kind: 'review',
	id,
	questionId: `q-${id}`,
	chosen: 'A',
	at: time(second)
});
/** @returns {import('../src/lib/api/learn.ts').LearnFinish} */
const finishOf = (/** @type {string} */ id, second = 0) => ({
	kind: 'review',
	id,
	level: 'college',
	at: time(second)
});
const idsOf = (/** @type {Batch} */ batch) =>
	[...batch.answers, ...batch.finishes].map((item) => item.id);
/** @returns {SyncResult} */
const allSaved = (/** @type {Batch} */ batch) => ({ saved: idsOf(batch), rejected: [] });
const apiError = (/** @type {number} */ status, code = 'x') =>
	Object.assign(new Error(code), { status, code });
/** Let every promise that can settle do so. */
const settled = () => new Promise((resolve) => setImmediate(resolve));

/** One browser tab: an outbox on the shared storage, with a clock and a server to play with. */
function tab() {
	/** @type {{ user: string, ids: string[], batch: Batch, keepalive: boolean }[]} */
	const requests = [];
	/** @type {{ run: () => void, at: number }[]} */
	let timers = [];
	let now = 0;
	const t = {
		requests,
		/** @type {(batch: Batch) => SyncResult | Promise<SyncResult>} */
		server: allSaved,
		sentIds: () => requests.map((r) => r.ids),
		async pass(/** @type {number} */ ms) {
			now += ms;
			const due = timers.filter((timer) => timer.at <= now);
			timers = timers.filter((timer) => timer.at > now);
			for (const timer of due) timer.run();
			await settled();
		},
		outbox: createOutbox({
			read: (user) => readJson(learnKey(user, 'outbox')),
			write(user, box) {
				if (idsOf(box).length) return writeJson(learnKey(user, 'outbox'), box);
				removeKey(learnKey(user, 'outbox'));
				return true;
			},
			async send(user, batch, { keepalive }) {
				requests.push({ user, ids: idsOf(batch), batch, keepalive });
				return t.server(batch);
			},
			later(run, ms) {
				const timer = { run, at: now + ms };
				timers.push(timer);
				return () => void (timers = timers.filter((other) => other !== timer));
			}
		})
	};
	return t;
}
const never = () => /** @type {Promise<SyncResult>} */ (new Promise(() => {}));
const storedFor = (/** @type {string} */ user) =>
	/** @type {Batch | null} */ (readJson(learnKey(user, 'outbox')));
const storeBox = (/** @type {string} */ user, /** @type {Batch} */ box) =>
	void writeJson(learnKey(user, 'outbox'), { v: 1, ...box });
/** A check that starts with empty storage. */
const checkBox = (/** @type {string} */ name, /** @type {() => unknown} */ run) =>
	check(name, () => {
		storage.reset();
		return run();
	});

await checkBox('answers are stored at once and sent together after a pause', async () => {
	const t = tab();
	t.outbox.openOutbox('ana');
	t.outbox.saveAnswer(answerOf('a'));
	await t.pass(1000);
	t.outbox.saveAnswer(answerOf('b', 1));
	assert.deepEqual(idsOf(/** @type {Batch} */ (storedFor('ana'))), ['a', 'b']);
	await t.pass(1000);
	assert.equal(t.requests.length, 0);
	await t.pass(500);
	assert.deepEqual(t.sentIds(), [['a', 'b']]);
	assert.equal(storedFor('ana'), null);
	assert.equal(t.outbox.isWaiting(), false);
});

await checkBox('a lost reply is sent again with the same ids', async () => {
	const t = tab();
	t.outbox.openOutbox('ana');
	t.server = () => Promise.reject(apiError(0, 'network'));
	t.outbox.saveFinish(finishOf('f'));
	await settled();
	assert.equal(t.outbox.isWaiting(), true);
	t.server = allSaved;
	await t.pass(9_999);
	assert.equal(t.requests.length, 1);
	await t.pass(1);
	assert.deepEqual(t.sentIds(), [['f'], ['f']]);
	assert.equal(t.outbox.isWaiting(), false);
});

await checkBox(
	'it waits longer after each failure, and a new answer does not hurry it',
	async () => {
		const t = tab();
		t.server = () => Promise.reject(apiError(503));
		t.outbox.openOutbox('ana');
		t.outbox.saveFinish(finishOf('f'));
		await settled();
		for (const [i, wait] of [10_000, 30_000, 60_000, 60_000].entries()) {
			t.outbox.saveAnswer(answerOf(`late-${i}`));
			await t.pass(wait - 1);
			assert.equal(t.requests.length, i + 1);
			await t.pass(1);
			assert.equal(t.requests.length, i + 2);
		}
	}
);

await checkBox('a rejected answer is dropped', async () => {
	const t = tab();
	t.server = () => ({ saved: ['a'], rejected: [{ id: 'b', code: 'not_on_list' }] });
	t.outbox.openOutbox('ana');
	t.outbox.saveAnswer(answerOf('a'));
	t.outbox.saveAnswer(answerOf('b'));
	assert.equal(await t.outbox.flush(), true);
	assert.equal(storedFor('ana'), null);
});

await checkBox('a reply that settles nothing is not sent again at once', async () => {
	const t = tab();
	t.server = () => ({ saved: [], rejected: [] });
	t.outbox.openOutbox('ana');
	t.outbox.saveAnswer(answerOf('a'));
	assert.equal(await t.outbox.flush(), false);
	assert.equal(t.requests.length, 1);
});

await checkBox('a finish waits for the answers before it, 50 at a time', async () => {
	const t = tab();
	storeBox('ana', {
		answers: Array.from({ length: 51 }, (_, i) => answerOf(`a${i}`, i)),
		finishes: [finishOf('early', 49), finishOf('last', 50)]
	});
	t.outbox.openOutbox('ana');
	await settled();
	assert.equal(t.requests.length, 2);
	assert.equal(t.requests[0].batch.answers.length, 50);
	assert.deepEqual(
		t.requests.map((r) => r.batch.finishes.map((f) => f.id)),
		[['early'], ['last']]
	);
});

await checkBox('a batch refused as a whole loses only its bad item', async () => {
	const t = tab();
	t.server = (batch) =>
		idsOf(batch).includes('bad') ? Promise.reject(apiError(422, 'validation')) : allSaved(batch);
	storeBox('ana', {
		answers: [answerOf('a'), answerOf('bad'), answerOf('c')],
		finishes: [finishOf('f')]
	});
	t.outbox.openOutbox('ana');
	assert.equal(await t.outbox.flush(), true);
	assert.deepEqual(t.sentIds(), [['a', 'bad', 'c', 'f'], ['a'], ['bad'], ['c'], ['f']]);
	assert.equal(storedFor('ana'), null);
});

for (const how of /** @type {const} */ (['blocked', 'full'])) {
	await checkBox(`with storage ${how} answers are kept in memory and sent`, async () => {
		const t = tab();
		storage[how] = true;
		t.server = () => Promise.reject(apiError(0));
		t.outbox.openOutbox('ana');
		t.outbox.saveAnswer(answerOf('a'));
		t.outbox.saveAnswer(answerOf('b'));
		assert.equal(await t.outbox.flush(), false);
		assert.deepEqual(
			t.outbox.waitingAnswers().map((a) => a.id),
			['a', 'b']
		);
		t.server = allSaved;
		assert.equal(await t.outbox.flush(), true);
		assert.equal(t.outbox.isWaiting(), false);
	});
}

await checkBox('storage that fills up half-way does not bring sent answers back', async () => {
	const t = tab();
	storeBox('ana', { answers: [answerOf('a')], finishes: [] });
	storage.full = true;
	t.outbox.openOutbox('ana');
	t.outbox.saveAnswer(answerOf('b'));
	assert.equal(await t.outbox.flush(), true);
	assert.equal(await t.outbox.flush(), true);
	assert.deepEqual(t.sentIds().flat().sort(), ['a', 'b']);
});

await checkBox('two tabs do not lose each other’s answers', async () => {
	const [one, two] = [tab(), tab()];
	one.outbox.openOutbox('ana');
	two.outbox.openOutbox('ana');
	one.outbox.saveAnswer(answerOf('one'));
	two.outbox.saveAnswer(answerOf('two'));
	assert.deepEqual(idsOf(/** @type {Batch} */ (storedFor('ana'))), ['one', 'two']);
	// An answer the other tab saves while this one is sending stays.
	one.server = (batch) => {
		two.outbox.saveAnswer(answerOf('three'));
		one.server = never;
		return allSaved(batch);
	};
	void one.outbox.flush();
	await settled();
	assert.deepEqual(idsOf(/** @type {Batch} */ (storedFor('ana'))), ['three']);
});

await checkBox('an answer another tab writes over is still sent', async () => {
	const [one, two] = [tab(), tab()];
	one.outbox.openOutbox('ana');
	two.outbox.openOutbox('ana');
	one.outbox.saveAnswer(answerOf('one'));
	// Both read the empty box at the same moment, and the second one to write wins.
	storage.reset();
	two.outbox.saveAnswer(answerOf('two'));
	assert.deepEqual(idsOf(/** @type {Batch} */ (storedFor('ana'))), ['two']);
	await one.pass(1500);
	await two.pass(1500);
	assert.deepEqual(one.sentIds().flat().sort(), ['one', 'two']);
	assert.equal(storedFor('ana'), null);
});

await checkBox('answers that only this page holds are reported once sending fails', async () => {
	const t = tab();
	/** @type {boolean[]} */
	const told = [];
	t.outbox.onAtRisk((risk) => told.push(risk));
	t.outbox.openOutbox('ana');
	t.server = () => Promise.reject(apiError(0));
	t.outbox.saveAnswer(answerOf('a'));
	await t.outbox.flush();
	assert.deepEqual(told, [false]); // stored, so nothing is lost
	storage.full = true;
	t.outbox.saveAnswer(answerOf('b'));
	assert.deepEqual(told, [false, true]);
	t.server = allSaved;
	assert.equal(await t.outbox.flush(), true);
	assert.deepEqual(told, [false, true, false]);
	// While sending works, a full device is no reason to worry the student.
	t.outbox.saveAnswer(answerOf('c'));
	assert.deepEqual(told, [false, true, false]);
	t.server = () => Promise.reject(apiError(0));
	await t.outbox.flush();
	t.outbox.closeOutbox();
	assert.deepEqual(told, [false, true, false, true, false]);
});

await checkBox('another user’s answers are never sent', async () => {
	const t = tab();
	t.server = () => Promise.reject(apiError(0));
	t.outbox.openOutbox('ana');
	t.outbox.saveAnswer(answerOf('a'));
	await t.outbox.flush();
	t.server = allSaved;
	t.outbox.openOutbox('ben');
	t.outbox.saveAnswer(answerOf('b'));
	assert.deepEqual(
		t.outbox.waitingAnswers().map((a) => a.id),
		['b']
	);
	await t.pass(60_000);
	assert.deepEqual(
		t.requests.slice(1).map((r) => [r.user, ...r.ids]),
		[['ben', 'b']]
	);
	assert.deepEqual(idsOf(/** @type {Batch} */ (storedFor('ana'))), ['a']);
});

await checkBox('opening it twice for one user sends once', async () => {
	const t = tab();
	storeBox('ana', { answers: [answerOf('a')], finishes: [] });
	t.outbox.openOutbox('ana');
	t.outbox.openOutbox('ana');
	await t.pass(60_000);
	assert.deepEqual(t.sentIds(), [['a']]);
});

await checkBox('the same id is not added twice, waiting or sent', async () => {
	const t = tab();
	t.outbox.openOutbox('ana');
	t.outbox.saveAnswer(answerOf('a'));
	t.outbox.saveAnswer(answerOf('a'));
	assert.equal(t.outbox.waitingAnswers().length, 1);
	await t.outbox.flush();
	t.outbox.saveAnswer(answerOf('a'));
	assert.equal(t.outbox.isWaiting(), false);
});

await checkBox('settle stops waiting on time while the send goes on', async () => {
	const t = tab();
	/** @type {() => void} */
	let reply = () => {};
	t.server = (batch) => new Promise((resolve) => (reply = () => resolve(allSaved(batch))));
	t.outbox.openOutbox('ana');
	assert.equal(await t.outbox.settle(), true); // nothing waits
	t.outbox.saveFinish(finishOf('f'));
	const first = t.outbox.settle();
	await t.pass(2000);
	assert.equal(await first, false);
	let sent = 0;
	const stop = t.outbox.onSent(() => sent++);
	const second = t.outbox.settle();
	reply();
	assert.equal(await second, true);
	assert.equal(t.requests.length, 1);
	assert.equal(sent, 1);
	stop();
	t.server = allSaved;
	t.outbox.saveFinish(finishOf('g'));
	await settled();
	assert.equal(sent, 1);
});

await checkBox('a page that is closing sends with keepalive, also what follows', async () => {
	const t = tab();
	t.outbox.openOutbox('ana');
	t.server = (batch) => {
		if (t.requests.length === 1) {
			t.outbox.saveAnswer(answerOf('b'));
			void t.outbox.flush({ keepalive: true });
		}
		return allSaved(batch);
	};
	t.outbox.saveFinish(finishOf('f'));
	await settled();
	assert.deepEqual(
		t.requests.map((r) => r.keepalive),
		[false, true]
	);
});

await checkBox('a deleted account clears the queue; any other 404 does not', async () => {
	const t = tab();
	t.server = () => Promise.reject(apiError(404, 'not_found'));
	t.outbox.openOutbox('ana');
	t.outbox.saveFinish(finishOf('f'));
	await settled();
	assert.equal(t.outbox.isWaiting(), true);
	t.server = () => Promise.reject(apiError(404, 'no_account'));
	await t.pass(10_000);
	assert.equal(storedFor('ana'), null);
	t.outbox.saveAnswer(answerOf('a'));
	await t.pass(60_000);
	assert.equal(t.requests.length, 2);
});

await checkBox('a lost log-in is reported, and so is its return', async () => {
	const t = tab();
	/** @type {boolean[]} */
	const told = [];
	t.outbox.onLoggedOut((out) => told.push(out));
	t.server = () => Promise.reject(apiError(401));
	t.outbox.openOutbox('ana');
	t.outbox.saveAnswer(answerOf('a'));
	await t.outbox.flush();
	await t.outbox.flush();
	t.server = allSaved;
	await t.outbox.flush();
	assert.deepEqual(told, [false, true, false]);
});

await checkBox('a lost log-in does not follow to the next user', async () => {
	const t = tab();
	/** @type {boolean[]} */
	const told = [];
	t.outbox.onLoggedOut((out) => told.push(out));
	t.server = () => Promise.reject(apiError(401));
	t.outbox.openOutbox('ana');
	t.outbox.saveFinish(finishOf('f'));
	await settled();
	t.outbox.openOutbox('ben');
	assert.deepEqual(told, [false, true, false]);

	// A reply that comes after the switch is about the user before.
	/** @type {() => void} */
	let refuse = () => {};
	t.server = () => new Promise((_, reject) => (refuse = () => reject(apiError(401))));
	t.outbox.saveFinish(finishOf('g'));
	t.outbox.openOutbox('cora');
	refuse();
	await settled();
	assert.deepEqual(told, [false, true, false]);

	t.server = () => Promise.reject(apiError(401));
	t.outbox.saveFinish(finishOf('h'));
	await settled();
	t.outbox.closeOutbox();
	assert.deepEqual(told, [false, true, false, true, false]);
});

await checkBox('unreadable storage counts as empty', () => {
	const t = tab();
	for (const bad of ['{', '[]', '{"v":2,"answers":[1]}', '{"v":1,"answers":[null,{"id":1}]}']) {
		storage.map.set(learnKey('ana', 'outbox'), bad);
		t.outbox.openOutbox('ana');
		assert.equal(t.outbox.isWaiting(), false, bad);
	}
});

// ---- Every page, and logging out ----

const loaderFor = (/** @type {ReturnType<typeof tab>} */ t) => {
	const load = async () => {
		load.count++;
		return t.outbox;
	};
	load.count = 0;
	return load;
};

await checkBox('a page opens the outbox only when something waits', async () => {
	const t = tab();
	const load = loaderFor(t);
	wakeOutbox('ana', load);
	assert.equal(load.count, 0);
	storeBox('ben', { answers: [answerOf('b')], finishes: [] });
	wakeOutbox('ana', load);
	assert.equal(load.count, 0);
	storeBox('ana', { answers: [answerOf('a')], finishes: [] });
	wakeOutbox('ana', load);
	wakeOutbox('ana', load);
	await settled();
	assert.deepEqual(t.sentIds(), [['a']]);
	storeBox('ana', { answers: [answerOf('c')], finishes: [] });
	wakeOutbox('ana', () => Promise.reject(new Error('offline')));
	await settled();
});

await checkBox('logging out sends what waits, then clears it', async () => {
	const t = tab();
	storeBox('ana', { answers: [answerOf('a')], finishes: [] });
	storage.map.set('oplan:exam:1', '{}');
	writePlace('ana', lesson.id, /** @type {any} */ ({ v: 1, savedAt: Date.now() }));
	assert.equal(await settleLearn('ana', loaderFor(t)), true);
	assert.deepEqual(t.sentIds(), [['a']]);
	await endLearn('ana', loaderFor(t));
	assert.deepEqual([...storage.map.keys()], ['oplan:exam:1']);
});

await checkBox('it says when answers would be lost, and keeps them until told', async () => {
	const t = tab();
	storeBox('ana', { answers: [answerOf('a')], finishes: [] });
	t.server = () => Promise.reject(apiError(500));
	assert.equal(await settleLearn('ana', loaderFor(t)), false);
	assert.deepEqual(idsOf(/** @type {Batch} */ (storedFor('ana'))), ['a']);
	// Also when the outbox itself can't be fetched
	const offline = () => Promise.reject(new Error('offline'));
	assert.equal(await settleLearn('ana', offline), false);
	await endLearn('ana', offline);
	assert.equal(storage.map.size, 0);
	assert.equal(await settleLearn('ana', offline), true);
	// and when only the page still holds them
	const full = tab();
	storage.full = true;
	full.server = () => Promise.reject(apiError(0));
	full.outbox.openOutbox('ana');
	full.outbox.saveAnswer(answerOf('b'));
	assert.equal(await settleLearn('ana', loaderFor(full)), false);
	storage.blocked = true;
	await endLearn('ana', loaderFor(full));
	assert.equal(full.outbox.isWaiting(), false);
});

await checkBox(
	'logging out never waits longer than 2 s for a send or a file that hangs',
	async () => {
		const realTimeout = globalThis.setTimeout;
		/** @type {number[]} */
		const waits = [];
		// Real time, a hundred times faster.
		globalThis.setTimeout = /** @type {any} */ (
			(/** @type {() => void} */ fn, /** @type {number} */ ms) => {
				waits.push(ms);
				return realTimeout(fn, ms / 100);
			}
		);
		try {
			const t = tab();
			storeBox('ana', { answers: [answerOf('a')], finishes: [] });
			/** @type {() => void} */
			let reply = () => {};
			t.server = (batch) => new Promise((resolve) => (reply = () => resolve(allSaved(batch))));
			assert.equal(await settleLearn('ana', loaderFor(t)), false);
			assert.equal(t.requests.length, 1);
			await endLearn('ana', loaderFor(t));
			assert.equal(storage.map.size, 0);
			reply(); // too late: it must not bring anything back
			await settled();
			assert.equal(storage.map.size, 0);

			storeBox('ana', { answers: [answerOf('a')], finishes: [] });
			/** @type {(outbox: any) => void} */
			let loaded = () => {};
			const other = tab();
			const hangs = () => new Promise((resolve) => (loaded = resolve));
			assert.equal(await settleLearn('ana', /** @type {any} */ (hangs)), false);
			loaded(other.outbox);
			await settled();
			assert.equal(other.requests.length, 0);
			assert.ok(Math.max(...waits) <= 2000);
		} finally {
			globalThis.setTimeout = realTimeout;
		}
	}
);

await checkBox('another student’s answers and places stay on a shared phone', async () => {
	const t = tab();
	storeBox('ana', { answers: [answerOf('a')], finishes: [] });
	storeBox('ben', { answers: [answerOf('b')], finishes: [] });
	await settleLearn('ben', loaderFor(t));
	await endLearn('ben', loaderFor(t));
	assert.deepEqual([...storage.map.keys()], [learnKey('ana', 'outbox')]);
});

await checkBox('what is over a week old goes, but never the student’s own answers', () => {
	const daysAgo = (/** @type {number} */ days) => Date.now() - days * 86_400_000;
	const answerAt = (/** @type {number} */ days) => ({
		...answerOf('x'),
		at: new Date(daysAgo(days)).toISOString()
	});
	const place = (/** @type {number} */ days) =>
		/** @type {any} */ ({ v: 1, savedAt: daysAgo(days) });
	storeBox('ana', { answers: [answerAt(9)], finishes: [] });
	writePlace('ana', lesson.id, place(8));
	storeBox('ben', { answers: [answerAt(9), answerAt(8)], finishes: [] });
	storeBox('cora', {
		answers: [answerAt(9)],
		finishes: [{ ...finishOf('f'), at: new Date(daysAgo(6)).toISOString() }]
	});
	storeBox('dan', { answers: [answerAt(9), answerAt(6)], finishes: [] });
	writePlace('dan', lesson.id, place(6));
	storage.map.set(learnKey('eve', 'outbox'), '{');
	storage.map.set('oplan-theme', 'dark');
	sweepLearnStorage('ana');
	assert.deepEqual(
		[...storage.map.keys()].sort(),
		[
			learnKey('ana', 'outbox'),
			learnKey('cora', 'outbox'),
			learnKey('dan', 'outbox'),
			learnKey('dan', `place:${lesson.id}`),
			'oplan-theme'
		].sort()
	);
	storage.blocked = true;
	sweepLearnStorage('ana');
});

// ---- The place in a lesson ----

await checkBox('a lesson opens where it was left, for a week', () => {
	const order = ['s1', 's2', 's3'];
	/** @type {import('../src/lib/learn/types.ts').LessonPlace} */
	const place = {
		v: 1,
		savedAt: Date.now(),
		order: ['s1', 's2', 's3', 's2'],
		at: 3,
		done: { 0: { value: 1, right: true }, 2: { value: [0, 1], right: false } }
	};
	const read = (/** @type {any} */ saved, steps = order) => {
		writePlace('ana', lesson.id, saved);
		return readPlace('ana', lesson.id, steps);
	};
	assert.deepEqual(read(place), place);
	assert.equal(readPlace('ben', lesson.id, order), null);
	assert.equal(read({ ...place, savedAt: Date.now() - 7 * 86_400_000 - 1000 }), null);
	assert.equal(storage.map.size, 0); // the old one is removed too
	assert.equal(read(place, ['s1', 's2']), null); // a step was taken out
	assert.equal(read(place, [...order, 's4']), null); // a step was added
	assert.equal(read({ ...place, at: 4 }), null);
	assert.equal(read({ ...place, done: { 0: { value: {}, right: true } } }), null);
	assert.equal(read({ ...place, done: { 9: { value: 1, right: true } } }), null);
	assert.equal(read('nonsense'), null);
	read(place);
	clearPlace('ana', lesson.id);
	assert.equal(readPlace('ana', lesson.id, order), null);
	storage.blocked = true;
	assert.equal(read(place), null);
});

console.log(`check-learn: ${count} checks pass`);

// Checks of single step types, when they are there.
for (const file of ['check-sort.mjs', 'check-scenes.mjs', 'check-formulas.mjs']) {
	const url = new URL(file, import.meta.url);
	if (existsSync(url)) await import(url.href);
}
