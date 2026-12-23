// Checks which parts of a lesson's text stay on one line: short formulas do, prose does not.
// `bun run check:learn` runs it too:
//
//   bun scripts/check-formulas.mjs

import assert from 'node:assert/strict';
import { withFormulas } from '../src/lib/components/learn/kit/formulas.ts';

/** @typedef {import('../src/lib/components/exam/exam.ts').TextSegment} TextSegment */

/**
 * The segments RichText makes of `**`, `^2` and `_2`. Its own parser comes with the exam's data, which
 * only Vite can load.
 * @returns {TextSegment[]}
 */
const segmentsOf = (/** @type {string} */ raw) =>
	raw.split('**').flatMap((chunk, i) =>
		chunk
			.split(/(?<=[A-Za-z0-9)])([_^]\w)/)
			.filter(Boolean)
			.map((text) => {
				const kind = /^[_^]\w$/.test(text) && (text[0] === '^' ? 'sup' : 'sub');
				return {
					text: kind ? text[1] : text,
					underline: i % 2 === 1,
					...(kind && { [kind]: true })
				};
			})
	);

/** The text with each part that stays together in ‹ › */
const show = (/** @type {string} */ raw) =>
	withFormulas(segmentsOf(raw))
		.map(({ whole, list }) => {
			const text = list.map((segment) => segment.text).join('');
			return whole ? `‹${text}›` : text;
		})
		.join('');

for (const [raw, expected] of [
	// Sums and equations, with the signs that belong to them
	['You pay 3x + 2x in all.', 'You pay ‹3x + 2x› in all.'],
	['Solve (x + 1)(x − 3) = 0.', 'Solve ‹(x + 1)(x − 3) = 0.›'],
	['So 40a + 55b = 1,350 and a = 20.', 'So ‹40a + 55b = 1,350› and ‹a = 20.›'],
	['That means p ≤ 16.25, or less.', 'That means ‹p ≤ 16.25,› or less.'],
	['It is −2 · 4 + 3 = −5 here.', 'It is ‹−2 · 4 + 3 = −5› here.'],
	['Use “y = mx + b” now', 'Use ‹“y = mx + b”› now'],
	['It is −1/2 of that', 'It is ‹−1/2› of that'],
	['(x + 1)(x − 3)', '‹(x + 1)(x − 3)›'],
	['Then sin 30° = 1/2.', 'Then ‹sin 30° = 1/2.›'],
	['Burn 2H_2 + O_2 → 2H_2O fast', 'Burn ‹2H2 + O2 → 2H2O› fast'],
	['It has x^2 + 6x left', 'It has ‹x2 + 6x› left'],
	['Fill 2x^2 · ___ = 10x^6 in', 'Fill ‹2x2 · ___ = 10x6› in'],
	['**x + y** is one', '‹x + y› is one'],
	['the **sum x + y** is', 'the sum ‹x + y› is'],
	// Points and lists in brackets
	['Go to (−2, 7) and (4, −5).', 'Go to ‹(−2, 7)› and ‹(4, −5).›'],
	['Go to (0, b)', 'Go to ‹(0, b)›'],
	// One letter or number and a hyphen
	['It crosses the x-axis twice.', 'It crosses the ‹x-axis› twice.'],
	['the y-intercept, b', 'the ‹y-intercept,› b'],
	['a 2-digit number', 'a ‹2-digit› number'],
	// A number and its unit
	['Small fish 50 kg: big fish 5 kg', 'Small fish ‹50 kg:› big fish ‹5 kg›'],
	['It runs at 1.5 m/s, or 5.4 km/h.', 'It runs at ‹1.5 m/s,› or ‹5.4 km/h.›'],
	['It has 24 cm^2, and 9.8 m/s^2 is g', 'It has ‹24 cm2,› and ‹9.8 m/s2› is g'],
	['Pick 3 A students', 'Pick ‹3 A› students'],
	['Buy 12 mangoes', 'Buy 12 mangoes'],
	// A line break of the text stays one
	['Line through\n(1, 3) and (4, 9)', 'Line through\n‹(1, 3)› and ‹(4, 9)›'],
	['3x + 2y = 16\nx − y = 2', '‹3x + 2y = 16›\n‹x − y = 2›'],
	// Prose
	['Take 3 from both sides, then 5 more.', 'Take 3 from both sides, then 5 more.'],
	['The sign + means that you add.', 'The sign + means that you add.'],
	['speed = distance ÷ time', 'speed = distance ÷ time'],
	['It is 3. × and ÷ come first.', 'It is 3. × and ÷ come first.'],
	['Pick one (rice, fish or egg) and pay.', 'Pick one (rice, fish or egg) and pay.'],
	['Ana went out. It was well-lit, and she ran.', 'Ana went out. It was well-lit, and she ran.'],
	['a, b, c and d', 'a, b, c and d'],
	['', '']
]) {
	assert.equal(show(raw), expected);
}

// Too long to move to the next line as one piece: it breaks where any text does.
const long = '3x + 2x + 5x + 7x + 9x + 4x + 8x + 6x';
assert.equal(show(long), long);

// The words are the same with and without it, and so is what is raised, lowered or underlined.
for (const raw of [
	'The **area A = πr^2** of H_2O (2, 3), x-axis',
	'4x^2 + 3x + 2x^2 − x',
	'a **b + c** d_1 = 3'
]) {
	const segments = segmentsOf(raw);
	const flat = (/** @type {TextSegment[]} */ list) =>
		list.flatMap(({ text, sub, sup, underline }) =>
			Array.from(text, (sign) => `${sign}${sub ? '_' : ''}${sup ? '^' : ''}${underline ? '*' : ''}`)
		);
	assert.deepEqual(flat(withFormulas(segments).flatMap(({ list }) => list)), flat(segments));
}

console.log('check-formulas: all checks pass');
