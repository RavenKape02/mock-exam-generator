// Checks the Learn tab's rules: how a lesson or a set of bank questions becomes player steps, how
// each step is graded, and what today's plan shows. Run by bun, which reads TypeScript as it is:
//
//   bun scripts/check-learn.mjs

import assert from 'node:assert/strict';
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
	startShown,
	waitingFor
} from '../src/lib/learn/play.ts';
import { planToday, streakAfterFinish } from '../src/lib/learn/plan.ts';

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
			frames: [{ alt: 'one' }, { alt: 'two' }, null],
			columns: 3,
			notes: ['Start', 'One more', 'And again'],
			options: [{ alt: 'three' }, { alt: 'four' }],
			answer: 0,
			why: 'One more each time.'
		},
		{
			type: 'pattern',
			id: 's10',
			title: 'Odd one out',
			frames: [],
			columns: 2,
			options: [{ alt: 'a' }, { alt: 'b' }],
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
				{ text: '4', group: 1 }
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
	['s8', 2, 0, 'The proof is sentence 3.'],
	['s9', 0, 1, 'The answer is A.'],
	['s10', 1, 0, 'The answer is B.'],
	['s11', 2.5, 1.9, undefined],
	['s12', [0, 1, 1], [0, 1, 0], undefined]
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
	assert.equal(isReady(step('s12'), [0, null, 1]), false);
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
		{ kind: 'quick5', count: 5, subject: 'math', topic: 'algebra', done: false }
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
		{ kind: 'quick5', count: 3, subject: 'science', topic: 'biology', done: false }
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
	assert.equal(two[0].count, 2);
});

await check('the finished topic task stays, marked done', () => {
	/** @type {LearnHome['topicDone']} */
	const byLesson = {
		kind: 'lesson',
		subject: 'science',
		topic: 'biology',
		lessonId: 'college/science/biology/1-cells'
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
				topicDone: { kind: 'quick5', subject: 'math', topic: 'algebra', lessonId: null }
			}),
			LESSONS
		),
		[{ kind: 'quick5', count: 5, subject: 'math', topic: 'algebra', done: true }]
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

console.log(`check-learn: ${count} checks pass`);

// Checks of single step types, when they are there.
for (const file of ['check-sort.mjs', 'check-scenes.mjs']) {
	const url = new URL(file, import.meta.url);
	if (existsSync(url)) await import(url.href);
}
