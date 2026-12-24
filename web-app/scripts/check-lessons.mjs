// Checks every lesson file: the mistakes a type check cannot see, such as an answer that points
// at the wrong option. Run by bun, which reads TypeScript as it is:
//
//   bun scripts/check-lessons.mjs                     every lesson that has a file
//   bun scripts/check-lessons.mjs college/math        only ids that start with this
//   bun scripts/check-lessons.mjs --all               also fails when a planned lesson has no file
//   bun scripts/check-lessons.mjs --blind <id>        prints a lesson without its answers
//   bun scripts/check-lessons.mjs --compare <id> <answers.json>
//                                                     compares someone's answers with the lesson's

import { readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { LESSONS } from '../src/lib/learn/lessons/index.ts';
import { LETTERS, expandLesson, gradeStep, isGraded, plainText } from '../src/lib/learn/play.ts';

/** @typedef {import('../src/lib/learn/types.ts').Lesson} Lesson */
/** @typedef {import('../src/lib/learn/types.ts').Step} Step */
/** @typedef {import('../src/lib/learn/types.ts').Txt} Txt */
/** @typedef {import('../src/lib/learn/types.ts').PatternCell} PatternCell */
/** @typedef {import('../src/lib/learn/types.ts').DrawPart} DrawPart */
/** @typedef {import('../src/lib/learn/types.ts').SliderStep} SliderStep */

const FOLDER = fileURLToPath(new URL('../src/lib/learn/lessons/', import.meta.url));

/** The commands RichText shows as symbols and that lessons may use. */
const COMMANDS = new Set(
	'frac sqrt times div pm leq geq neq approx pi theta angle rightarrow degree sin cos tan'.split(
		' '
	)
);
/** Learn never names a real exam or school. "UP" only in capitals: "up" is a word. */
const BANNED = /\b(?:UPCAT|PSHS|NCE|DOST|UP)\b/;

/** About how many characters of a title fit on one line of a 320px phone */
const TITLE = 30;

/** The start of a table as RichText finds one (TABLE in components/exam/exam.ts): |-5| is none. */
const TABLE = /^[ \t]*\|.+\|[ \t]*\n[ \t]*\|(?:[ \t]*:?-+:?[ \t]*\|)+[ \t]*$/m;

const SHAPES = 'circle square triangle diamond pentagon hexagon star arrow flag ell bar dot'.split(
	' '
);

/** @typedef {(value: unknown) => boolean} Test */
/** @type {Test} */
const number = (v) => typeof v === 'number' && Number.isFinite(v);
/** @type {Test} */
const string = (v) => typeof v === 'string';
const oneOf =
	(/** @type {string[]} */ ...values) =>
	(/** @type {unknown} */ v) =>
		values.includes(/** @type {string} */ (v));
const like = (/** @type {RegExp} */ pattern) => (/** @type {unknown} */ v) =>
	pattern.test(String(v));
/** "4,4" or "-2,0.5": whole numbers or halves on the paper of `line`, which goes from -6 to 6 */
const point = (/** @type {unknown} */ v) =>
	/^-?\d(\.5)?,-?\d(\.5)?$/.test(String(v)) &&
	String(v)
		.split(',')
		.every((n) => Math.abs(Number(n)) <= 6);
/** Each scene's parameters. The ones after `?` can be left out. */
/** @type {Record<string, Record<string, Test>>} */
const SCENES = {
	line: { 'intercept?': number, 'compare?': number, 'point?': point },
	parabola: { 'a?': number, 'k?': number },
	'fraction-bar': { parts: number, 'compare?': like(/^\d+\/\d+$/) },
	'percent-grid': {},
	angle: { shape: oneOf('angle', 'triangle') },
	area: { shape: oneOf('rectangle', 'circle'), 'height?': number },
	'unit-circle': {},
	'mean-bars': { others: like(/^\d+(\.\d+)?(,\d+(\.\d+)?)*$/) },
	trip: { hours: number },
	force: { mass: number },
	orbit: { mode: oneOf('moon', 'seasons') },
	particles: { melt: number, boil: number },
	turn: { kind: oneOf(...SHAPES) },
	level: {
		input: string,
		inputUnit: string,
		output: string,
		outputUnit: string,
		rule: oneOf('direct', 'inverse', 'peak'),
		k: number,
		'peak?': number
	},
	balance: { left: like(/^-?\d+(\.\d+)?,-?\d+(\.\d+)?$/), right: number }
};

/** Every string and every Txt inside a lesson, with where it is. */
function* textsIn(/** @type {unknown} */ node, /** @type {string} */ path) {
	if (typeof node === 'string') yield { path, text: node };
	else if (node && typeof node === 'object') {
		for (const [key, value] of Object.entries(node)) {
			/** @type {Generator<{ path: string, text: string }>} */
			const inner = textsIn(value, path ? `${path}.${key}` : key);
			yield* inner;
		}
	}
}

const hasFilipino = (/** @type {unknown} */ node) =>
	[...textsIn(node, '')].some(({ path }) => /(^|\.)fil$/.test(path));

/** What is wrong with one piece of text. */
function* textProblems(/** @type {string} */ text) {
	const banned = BANNED.exec(text);
	if (banned) yield `names "${banned[0]}"`;
	for (const [, command] of text.matchAll(/\\([a-zA-Z]+)/g)) {
		if (!COMMANDS.has(command)) yield `uses \\${command}, which lessons do not have`;
	}
	if (/\\sqrt\s*\[/.test(text)) yield 'uses \\sqrt[ ]: only square roots show';
	if ((text.match(/(?<!\\)\$/g)?.length ?? 0) % 2) yield 'has a $ without its pair';
	const bare = /\^(?![{\d\\A-Za-z]|-\d).?/.exec(text);
	if (bare) yield `shows "${bare[0]}": put what is raised in braces, as in H^{+}`;
	if (/\n\s*\n/.test(text)) yield 'has a blank line: use one text for each paragraph';
	if (TABLE.test(text)) yield 'has a table';
	// parseText trims it, so in a mix of English and Filipino two words would run together.
	if (/^\n|\n$/.test(text)) yield 'starts or ends with a line break, which does not show';
	// Typed with one backslash, \frac, \times and \rightarrow start with a control character, and \neq
	// with a line break. No backslash is left to find.
	const control = /[^\P{Cc}\n]\w*/u.exec(text) ?? /\neq\b/.exec(text);
	if (control) yield `has ${JSON.stringify(control[0])}: write commands with two backslashes`;
	else if (text.split(/(?<!\\)\$/).some((part, i) => i % 2 && part.includes('\n'))) {
		yield 'has a line break between two $';
	}
}

const outside = (/** @type {number[]} */ ...values) =>
	values.some((v) => !(Number.isFinite(v) && v >= 0 && v <= 100));

/** Whether a part of a drawing leaves the 100 by 100 box. */
function leavesBox(/** @type {DrawPart} */ part) {
	if ('line' in part) return part.line.some((point) => outside(...point));
	if ('circle' in part) {
		const [x, y, r] = part.circle;
		return outside(x - r, x + r, y - r, y + r);
	}
	if ('arc' in part) {
		const [x, y, r, from, to] = part.arc;
		// Drawing.svelte goes clockwise. The arc reaches furthest at its ends and wherever it
		// passes straight right, down, left or up.
		const end = from + ((((to - from) % 360) + 360) % 360 || 360);
		const reach = [from, end];
		for (let turn = Math.ceil(from / 90) * 90; turn < end; turn += 90) reach.push(turn);
		return reach.some((degrees) => {
			const angle = (degrees * Math.PI) / 180;
			return outside(
				...[x + r * Math.cos(angle), y + r * Math.sin(angle)].map((v) => Math.round(v))
			);
		});
	}
	if ('right' in part) return outside(part.right[0], part.right[1]);
	return outside(...part.at);
}

function* sceneProblems(
	/** @type {string} */ scene,
	/** @type {Record<string, unknown>} */ params = {}
) {
	const known = SCENES[scene];
	if (!known) {
		yield `unknown scene "${scene}"`;
		return;
	}
	for (const [name, value] of Object.entries(params)) {
		const test = known[name] ?? known[`${name}?`];
		if (!test) yield `scene ${scene} has no parameter "${name}"`;
		else if (!test(value)) yield `scene ${scene}: ${name} cannot be ${JSON.stringify(value)}`;
	}
	const needed = Object.keys(known).filter((name) => !name.endsWith('?'));
	if (scene === 'area' && params.shape === 'rectangle') needed.push('height');
	if (scene === 'level' && params.rule === 'peak') needed.push('peak');
	for (const name of needed) if (!(name in params)) yield `scene ${scene} needs "${name}"`;
}

function* pictureProblems(/** @type {import('../src/lib/learn/types.ts').Picture} */ picture) {
	if (!picture.alt?.trim()) yield 'the picture has no alt';
	if ('scene' in picture) {
		if (!number(picture.value)) yield 'the picture has no value';
		for (const problem of sceneProblems(picture.scene, picture.params)) yield `picture: ${problem}`;
	} else if (!picture.draw?.length) yield 'the picture has no parts';
	else {
		for (const [i, part] of picture.draw.entries()) {
			if ('line' in part && part.line.length < 2) yield `picture part ${i} is a line of one point`;
			if (leavesBox(part)) yield `picture part ${i} is outside 0 to 100`;
		}
	}
}

function* cellProblems(/** @type {PatternCell} */ cell, /** @type {string} */ where) {
	if (!cell.alt?.trim()) yield `${where} has no alt`;
	const kinds = [cell.shapes, cell.text?.trim(), cell.net].filter((x) => x !== undefined);
	if (kinds.length !== 1 || !kinds[0].length)
		yield `${where} needs exactly one of shapes, text or net`;
	for (const shape of cell.shapes ?? []) {
		if (!SHAPES.includes(shape.kind)) yield `${where} has an unknown shape "${shape.kind}"`;
	}
}

const isIndex = (/** @type {unknown} */ i, /** @type {number} */ length) =>
	Number.isInteger(i) && Number(i) >= 0 && Number(i) < length;

/** A list of choices: how many, all different, and an answer that is one of them. */
function* choiceProblems(
	/** @type {string[]} */ choices,
	/** @type {number} */ answer,
	what = 'options',
	most = LETTERS.length
) {
	if (choices.length < 2 || choices.length > most) {
		yield `has ${choices.length} ${what} (2 to ${most})`;
	}
	const seen = new Set();
	for (const choice of choices.map((c) => c.trim())) {
		if (!choice) yield `has an empty one among its ${what}`;
		if (seen.has(choice)) yield `has two equal ${what}: ${JSON.stringify(choice)}`;
		seen.add(choice);
	}
	if (!isIndex(answer, choices.length)) yield `answer ${answer} is not one of its ${what}`;
}

function* sliderProblems(/** @type {SliderStep} */ step) {
	yield* sceneProblems(step.scene, step.params);
	const { min, max, step: by, start } = step;
	if (!(by > 0 && min < max)) {
		yield 'its range is empty';
		return;
	}
	// These pictures stop at their limits, so past them the slider would move and nothing change.
	if (step.scene === 'percent-grid' && (min < 0 || max > 100)) yield 'leaves the 100 squares';
	if (step.scene === 'force' && min < 0) yield 'pushes with less than 0';
	const count = Math.floor((max - min) / by + 1e-9);
	const values = Array.from({ length: count + 1 }, (_, i) => min + i * by);
	// The browser moves a start that is between two stops to the nearest one.
	if (!values.some((v) => Math.abs(v - start) < 1e-9)) yield `start ${start} is not a stop`;
	const accepts = (/** @type {number} */ v) => gradeStep(step, v).right;
	if (accepts(start)) yield `start ${start} is already right`;
	if (!values.some(accepts)) yield 'no stop is right';
}

/** What is wrong with one step on its own. */
function* stepProblems(/** @type {Step} */ step, /** @type {Lesson} */ lesson) {
	if (!/^[a-z0-9-]{1,28}$/.test(step.id)) yield 'bad id';
	if (!step.title?.trim()) yield 'has no title';
	if ('picture' in step && step.picture) yield* pictureProblems(step.picture);
	if (
		'why' in step
			? !plainText(step.why).trim()
			: !['card', 'solve', 'flashcard'].includes(step.type)
	) {
		yield 'has no why';
	}
	switch (step.type) {
		case 'card':
			if (!step.body.length) yield 'has no text';
			break;
		case 'solve': {
			if (!step.lines.length) yield 'has no lines';
			for (const [i, { text, ask }] of step.lines.entries()) {
				if (!ask) continue;
				for (const problem of choiceProblems(ask.options.map(plainText), ask.answer)) {
					yield `line ${i}: ${problem}`;
				}
				const right = ask.options[ask.answer];
				if (right !== undefined && plainText(right) !== plainText(text)) {
					yield `line ${i}: option ${LETTERS[ask.answer]} is not the line's text`;
				}
				if (!plainText(ask.why ?? '').trim()) yield `line ${i}: has no why`;
				if (ask.hint !== undefined && !plainText(ask.hint).trim()) {
					yield `line ${i}: has an empty hint`;
				}
			}
			const last = step.lines.findLastIndex((line) => line.ask);
			// The screen ends at the line it asks for.
			if (last >= 0 && last < step.lines.length - 1) yield 'has lines after its last ask';
			break;
		}
		case 'question':
			yield* choiceProblems(step.options.map(plainText), step.answer);
			break;
		case 'mistake':
			yield* choiceProblems(step.lines.map(plainText), step.answer, 'lines', 9);
			break;
		case 'sentence': {
			const count = lesson.texts?.[step.text]?.paragraphs.flat().length;
			if (count !== undefined && !isIndex(step.answer, count)) {
				yield `answer ${step.answer} is past the last sentence (${count - 1})`;
			}
			break;
		}
		case 'pattern': {
			const { frames, columns, notes, options } = step;
			for (const [i, frame] of frames.entries()) {
				if (frame) yield* cellProblems(frame, `frame ${i}`);
			}
			for (const [i, option] of options.entries()) yield* cellProblems(option, `option ${i}`);
			yield* choiceProblems(
				options.map((option) => option.alt ?? ''),
				step.answer,
				'options (by alt)'
			);
			if (frames.filter((frame) => !frame).length > 1) yield 'has two missing cells';
			const row = columns === frames.length;
			if (frames.length && !row && !([2, 3].includes(columns) && frames.length % columns === 0)) {
				yield `${frames.length} frames do not fill rows of ${columns}`;
			}
			if (notes && notes.length !== frames.length) {
				yield `has ${notes.length} notes for ${frames.length} frames`;
			}
			break;
		}
		case 'slider':
			yield* sliderProblems(step);
			break;
		case 'sort': {
			const { items, groups } = step;
			if (items.length < 4 || items.length > 8) yield `has ${items.length} items (4 to 8)`;
			if (groups.length < 2 || groups.length > 3) yield `has ${groups.length} groups (2 or 3)`;
			if (groups.some((group) => !plainText(group).trim())) yield 'has a group with no name';
			for (const [i, item] of items.entries()) {
				if (!isIndex(item.group, groups.length)) yield `item ${i} is in no group`;
				const blank = item.text !== undefined && !plainText(item.text).trim();
				if (blank || (item.text === undefined) === (item.cell === undefined)) {
					yield `item ${i} needs either text or cell`;
				}
				if (item.cell) yield* cellProblems(item.cell, `item ${i}`);
			}
			for (const g of groups.keys()) {
				if (!items.some((item) => item.group === g)) yield `group ${g} is empty`;
			}
		}
	}
}

/** The right letter of each graded screen, in order; undefined for one without letters. */
const rightLetters = (/** @type {Step[]} */ steps) =>
	steps.flatMap((step) => {
		if (step.type === 'question' || step.type === 'pattern') {
			return [{ id: step.id, letter: LETTERS[step.answer] }];
		}
		if (step.type === 'solve') {
			const asks = step.lines.flatMap((line) => line.ask ?? []);
			return asks.map((ask) => ({ id: step.id, letter: LETTERS[ask.answer] }));
		}
		return 'why' in step ? [{ id: step.id, letter: undefined }] : [];
	});

/** Right letters a student could guess: the same one three times in a row, or most of the time. */
function* letterWarnings(/** @type {Step[]} */ steps) {
	const screens = rightLetters(steps);
	for (const [i, { id, letter }] of screens.entries()) {
		const before = screens.slice(0, i).reverse();
		const other = before.findIndex((screen) => screen.letter !== letter);
		// Once for each row of them, however long it gets
		if (letter && (other < 0 ? before.length : other) === 2) {
			yield `${id}: ${letter} is right for the 3rd time in a row`;
		}
	}
	const lettered = screens.flatMap(({ letter }) => letter ?? []);
	for (const letter of LETTERS) {
		const count = lettered.filter((other) => other === letter).length;
		// One step alone says nothing.
		if (lettered.length > 1 && count > lettered.length / 2) {
			yield `${letter} is right in ${count} of ${lettered.length} lettered steps`;
		}
	}
}

/**
 * Everything wrong with the lesson in the file of `id`, and what is only worth a look.
 * @param {string} id
 * @param {Lesson} lesson
 * @returns {{ problems: string[], warnings: string[] }}
 */
export function checkLesson(id, lesson) {
	/** @type {string[]} */
	const problems = [];
	/** @type {string[]} */
	const warnings = [];
	if (lesson.id !== id) problems.push(`its id is "${lesson.id}"`);
	if (!LESSONS.some((planned) => planned.id === id)) problems.push('is not in lessons/index.ts');

	const { steps, texts = {} } = lesson;
	if (steps.length < 8 || steps.length > 12) problems.push(`has ${steps.length} steps (8 to 12)`);
	const ids = new Set();
	warnings.push(...letterWarnings(steps));
	const filipino = id.split('/')[2]?.startsWith('filipino-');
	for (const step of steps) {
		if (ids.has(step.id)) problems.push(`two steps have the id "${step.id}"`);
		ids.add(step.id);
		for (const problem of stepProblems(step, lesson)) problems.push(`${step.id}: ${problem}`);
		const asks = step.type === 'solve' ? step.lines.flatMap((line) => line.ask ?? []) : [];
		const hinted = asks.length > 0 && asks.every((ask) => ask.hint);
		if ((step.type === 'question' || step.type === 'solve') && !step.hint && !hinted) {
			warnings.push(`${step.id}: has no hint`);
		}
		if (step.title?.length > TITLE) {
			warnings.push(
				`${step.id}: its title has ${step.title.length} characters (${TITLE} fit on one line)`
			);
		}
		if (hinted && step.hint) {
			warnings.push(`${step.id}: its own hint never shows, because each ask has one`);
		}
		const graded = step.type === 'solve' ? step.lines.some((line) => line.ask) : 'why' in step;
		if (filipino && graded && !hasFilipino(step)) {
			warnings.push(`${step.id}: has no Filipino (fine when its words are all English)`);
		}
	}
	if (filipino && !hasFilipino(lesson)) problems.push('marks nothing as Filipino ({ fil })');

	const mistakes = steps.flatMap((step, i) => (step.type === 'mistake' ? [i] : []));
	if (mistakes.length > 1) problems.push('has more than one mistake step');
	if (mistakes.length && steps.slice(mistakes[0]).some((s) => ['card', 'solve'].includes(s.type))) {
		problems.push('shows a mistake before its last card or solve step');
	}

	const used = steps.flatMap((step) =>
		(step.type === 'question' || step.type === 'sentence') && step.text !== undefined
			? [step.text]
			: []
	);
	for (const key of new Set(used)) {
		if (!Object.hasOwn(texts, key)) problems.push(`has no text "${key}"`);
	}
	for (const [key, text] of Object.entries(texts)) {
		if (!used.includes(key)) problems.push(`no step uses the text "${key}"`);
		if (!text.paragraphs.flat().length) problems.push(`the text "${key}" is empty`);
	}

	for (const { path, text } of textsIn({ texts, steps }, '')) {
		const step = /^steps\.(\d+)\.(.*)$/.exec(path);
		const where = step ? `${steps[Number(step[1])].id} ${step[2]}` : path;
		for (const problem of textProblems(text)) problems.push(`${where}: ${problem}`);
	}
	return { problems, warnings };
}

// ---- A second person solves it without the answers ----

const HOW = {
	question: 'The number of the option, counted from 0, or its letter',
	solve: 'For each line with "answerAs": the number or letter of the option, under that id',
	mistake: 'The number of the wrong line, counted from 0',
	sentence: 'The number of the sentence, counted from 0 across all paragraphs',
	pattern: 'The number of the option, counted from 0, or its letter',
	slider: 'A value that reaches the goal in the title',
	sort: 'A list with the group number of each item, counted from 0'
};

/** The lesson without anything that gives an answer away. */
export function blindLesson(/** @type {Lesson} */ lesson) {
	const hidden = new Set(['answer', 'why', 'fix', 'note', 'accept', 'group']);
	const strip = (/** @type {any} */ node) =>
		JSON.parse(JSON.stringify(node), function (key, value) {
			return !Array.isArray(this) && hidden.has(key) ? undefined : value;
		});
	const steps = lesson.steps.map((step) => {
		if (step.type !== 'solve') return strip(step);
		let asks = 0;
		const lines = step.lines.map((line) => {
			if (!line.ask) return strip(line);
			asks++;
			return {
				answerAs: asks === 1 ? step.id : `${step.id}.${asks}`,
				...(line.ask.hint && { hint: line.ask.hint }),
				options: strip(line.ask.options)
			};
		});
		return { ...strip(step), lines };
	});
	return { id: lesson.id, howToAnswer: HOW, texts: lesson.texts, steps };
}

/** Where someone's answers differ from the lesson's, by play step id. */
export function compareAnswers(
	/** @type {Lesson} */ lesson,
	/** @type {Record<string, import('../src/lib/learn/types.ts').StepValue>} */ answers
) {
	const graded = expandLesson(lesson).filter(isGraded);
	/** @type {string[]} */
	const differences = [];
	for (const step of graded) {
		if (!Object.hasOwn(answers, step.id)) {
			differences.push(`${step.id}: no answer given`);
			continue;
		}
		const given = answers[step.id];
		const letter = LETTERS.indexOf(String(given).trim().toUpperCase());
		const { right, answer } = gradeStep(step, letter < 0 ? given : letter);
		if (right) continue;
		const file =
			step.type === 'sort'
				? JSON.stringify(step.items.map((item) => item.group))
				: step.type === 'slider'
					? JSON.stringify(step.accept)
					: `${'answer' in step ? step.answer : step.type === 'solve' && step.ask !== null ? step.lines[step.ask].ask?.answer : ''} (${answer})`;
		differences.push(`${step.id}: they say ${JSON.stringify(given)}, the lesson says ${file}`);
	}
	const known = new Set(graded.map((step) => step.id));
	for (const id of Object.keys(answers)) {
		if (!known.has(id)) differences.push(`${id}: is not a step with an answer`);
	}
	return differences;
}

// ---- The command ----

/** The ids of the files under lessons/college and lessons/high_school. */
function lessonFiles() {
	return ['college', 'high_school'].flatMap((level) => {
		/** @type {string[]} */
		let names;
		try {
			names = readdirSync(join(FOLDER, level), { recursive: true, encoding: 'utf8' });
		} catch {
			return []; // no lesson of this level yet
		}
		return names
			.filter((name) => name.endsWith('.ts'))
			.map((name) => `${level}/${name.replaceAll('\\', '/').slice(0, -3)}`);
	});
}

async function readLesson(/** @type {string} */ id) {
	const file = join(FOLDER, `${id}.ts`);
	if (relative(FOLDER, file).startsWith('..')) throw new Error(`Not a lesson id: ${id}`);
	return /** @type {Lesson} */ ((await import(pathToFileURL(file).href)).default);
}

async function main(/** @type {string[]} */ args) {
	const [flag, id, file] = args;
	if (flag === '--blind') {
		console.log(JSON.stringify(blindLesson(await readLesson(id)), null, 2));
		return 0;
	}
	if (flag === '--compare') {
		const lesson = await readLesson(id);
		const differences = compareAnswers(lesson, JSON.parse(readFileSync(file, 'utf8')));
		console.log(differences.length ? differences.join('\n') : `${id}: every answer is the same`);
		return differences.length ? 1 : 0;
	}

	const all = args.includes('--all');
	const prefixes = args.filter((arg) => !arg.startsWith('--'));
	const wanted = (/** @type {string} */ lessonId) =>
		!prefixes.length || prefixes.some((prefix) => lessonId.startsWith(prefix));
	const files = lessonFiles();
	const known = [...files, ...LESSONS.map((lesson) => lesson.id)];
	const unknown = prefixes.filter((prefix) => !known.some((id) => id.startsWith(prefix)));
	if (unknown.length) {
		// A mistyped name would check nothing and still pass.
		for (const prefix of unknown) console.error(`No lesson starts with ${prefix}`);
		return 1;
	}
	const ids = files.filter(wanted).sort();
	let failed = 0;
	for (const lessonId of ids) {
		/** @type {ReturnType<typeof checkLesson>} */
		let result;
		try {
			result = checkLesson(lessonId, await readLesson(lessonId));
		} catch (error) {
			result = { problems: [`could not be read: ${error}`], warnings: [] };
		}
		if (result.problems.length) failed++;
		const lines = [
			...result.problems.map((problem) => `  ${problem}`),
			...result.warnings.map((warning) => `  (look) ${warning}`)
		];
		if (lines.length) console.log(`${lessonId}\n${lines.join('\n')}`);
	}
	const missing = LESSONS.filter((lesson) => wanted(lesson.id) && !ids.includes(lesson.id));
	if (missing.length) {
		console.log(`${missing.length} planned lesson(s) have no file yet`);
		if (all) console.log(missing.map((lesson) => `  ${lesson.id}`).join('\n'));
	}
	if (failed || (all && missing.length)) {
		console.error(
			`check-lessons: ${failed} of ${ids.length} lesson(s) have problems${all ? `, ${missing.length} missing` : ''}`
		);
		return 1;
	}
	console.log(`check-lessons: ${ids.length} lesson(s) pass`);
	return 0;
}

// check-learn.mjs imports the functions above.
if (import.meta.main) process.exit(await main(process.argv.slice(2)));
