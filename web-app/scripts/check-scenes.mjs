// Checks the maths and the words of the moving drawings ("Move and see"): what each scene says at a
// value, and the numbers its picture is drawn from. Students learn from both, so both must be true:
//
//   bun scripts/check-scenes.mjs

import assert from 'node:assert/strict';
import {
	GAS,
	LIQUID,
	SOLID,
	angleKind,
	balanceSides,
	fontFor,
	gapBetween,
	labelEvery,
	levelOutput,
	levelPart,
	lineEnds,
	meanOf,
	moonPath,
	parabolaPoints,
	pointOf,
	particlesAt,
	readout,
	seasonView,
	show,
	stepStart,
	stepsApart,
	tidyStep,
	wrapWords
} from '../src/lib/learn/scenes.ts';

const near = (
	/** @type {number} */ a,
	/** @type {number} */ b,
	within = 1e-9,
	/** @type {string | undefined} */ message = undefined
) => assert.ok(Math.abs(a - b) <= within, `${message ?? 'numbers'}: ${a} is not ${b}`);

// ---- Numbers ----

assert.equal(show(2.5), '2.5');
assert.equal(show(0.1 + 0.2), '0.3');
assert.equal(show(2 / 3), '0.67');
assert.equal(show(-1.5), '−1.5'); // a real minus sign: a screen reader skips a hyphen
assert.equal(show(Math.sin(Math.PI)), '0');
assert.equal(show(-Math.sin(Math.PI)), '0'); // never "−0"
assert.equal(show(1200), '1,200');
assert.equal(show(0.004), '0.004'); // small, but not nothing

// ---- What each scene says. The first line of each scene is the example of the plan (C4) ----

/** @type {[import('../src/lib/learn/types.ts').SceneId, number, import('../src/lib/learn/types.ts').SceneParams, string][]} */
const SAYS = [
	['line', 2.5, { intercept: 1 }, 'y = 2.5x + 1'],
	['line', 1, {}, 'y = x'],
	['line', -1, { intercept: -2 }, 'y = −x − 2'],
	['line', -0.5, { intercept: 3 }, 'y = −0.5x + 3'],
	['line', 0, { intercept: 3 }, 'y = 3'],
	['line', 0, {}, 'y = 0'],
	['parabola', 3, {}, 'Lowest point at x = 3'],
	['parabola', -2, { a: -1, k: 4 }, 'Highest point at x = −2'],
	['fraction-bar', 4, { parts: 8 }, '4 of 8 parts, 4/8'],
	['fraction-bar', 9, { parts: 8 }, '8 of 8 parts, 8/8'],
	['percent-grid', 75, {}, '75 of 100 squares, 75%'],
	['percent-grid', 150, {}, '100 of 100 squares, 100%'],
	['percent-grid', -5, {}, '0 of 100 squares, 0%'],
	['angle', 90, { shape: 'angle' }, '90 degrees, a right angle'],
	['angle', 1, { shape: 'angle' }, '1 degree, an acute angle'],
	['angle', 89, { shape: 'angle' }, '89 degrees, an acute angle'],
	['angle', 91, { shape: 'angle' }, '91 degrees, an obtuse angle'],
	['angle', 180, { shape: 'angle' }, '180 degrees, a straight angle'],
	['angle', 270, { shape: 'angle' }, '270 degrees, a reflex angle'],
	['angle', 360, { shape: 'angle' }, '360 degrees, a full turn'],
	['angle', 0, { shape: 'angle' }, '0 degrees'],
	['angle', 30, { shape: 'triangle' }, 'Angles of 30, 60 and 90 degrees'],
	['area', 6, { shape: 'rectangle', height: 4 }, '6 by 4: area 24, perimeter 20'],
	['area', 3, { shape: 'circle' }, 'Radius 3: area 28.27, circumference 18.85'],
	['unit-circle', 30, {}, '30 degrees: sine 0.5, cosine 0.87'],
	['unit-circle', 180, {}, '180 degrees: sine 0, cosine −1'],
	['unit-circle', 270, {}, '270 degrees: sine −1, cosine 0'],
	['mean-bars', 9, { others: '4,6,5' }, 'Mean 6'],
	['mean-bars', 8, { others: '4,6,5' }, 'Mean 5.75'],
	['trip', 40, { hours: 1.5 }, '40 km/h for 1.5 hours: 60 km'],
	['trip', 40, { hours: 1 }, '40 km/h for 1 hour: 40 km'],
	['force', 10, { mass: 2 }, '10 N on 2 kg: 5 m/s²'],
	['force', -5, { mass: 2 }, '0 N on 2 kg: 0 m/s²'],
	['orbit', 180, { mode: 'moon' }, 'Full Moon'],
	['orbit', 90, { mode: 'seasons' }, 'June: the north leans toward the Sun'],
	['orbit', 270, { mode: 'seasons' }, 'December: the north leans away from the Sun'],
	['orbit', 0, { mode: 'seasons' }, 'March: neither half leans toward the Sun'],
	['orbit', 180, { mode: 'seasons' }, 'September: neither half leans toward the Sun'],
	['orbit', 30, { mode: 'seasons' }, 'April: the north leans a little toward the Sun'],
	['orbit', 330, { mode: 'seasons' }, 'February: the north leans a little away from the Sun'],
	['particles', 25, { melt: 0, boil: 100 }, '25 °C: liquid'],
	['particles', -5, { melt: 0, boil: 100 }, '−5 °C: solid'],
	['particles', 120, { melt: 0, boil: 100 }, '120 °C: gas'],
	['particles', 0, { melt: 0, boil: 100 }, '0 °C: melting, part solid and part liquid'],
	['particles', 100, { melt: 0, boil: 100 }, '100 °C: boiling, part liquid and part gas'],
	['turn', 90, { kind: 'flag' }, 'Turned 90 degrees clockwise'],
	['turn', -90, { kind: 'flag' }, 'Turned 90 degrees counterclockwise'],
	['turn', 0, { kind: 'flag' }, 'Not turned'],
	['turn', 360, { kind: 'flag' }, 'Turned 360 degrees, back to the start'],
	[
		'level',
		4,
		{
			input: 'Resistance',
			inputUnit: 'ohms',
			output: 'Current',
			outputUnit: 'amperes',
			rule: 'inverse',
			k: 12
		},
		'Resistance 4 ohms: current 3 amperes'
	],
	[
		'level',
		30,
		{
			input: 'temperature',
			inputUnit: '°C',
			output: 'Germinated seeds',
			outputUnit: '%',
			rule: 'peak',
			k: 4,
			peak: 25
		},
		'Temperature 30 °C: germinated seeds 80%'
	],
	[
		'level',
		3,
		{ input: 'Acid', inputUnit: 'drops', output: 'pH', outputUnit: '', rule: 'direct', k: 2 },
		'Acid 3 drops: pH 6'
	],
	[
		'level',
		7,
		{
			input: 'pH',
			inputUnit: '',
			output: 'Enzyme activity',
			outputUnit: '%',
			rule: 'peak',
			k: 20,
			peak: 7
		},
		'pH 7: enzyme activity 100%'
	],
	['balance', 4, { left: '2,3', right: 11 }, 'Left 11, right 11: balanced'],
	['balance', 3, { left: '2,3', right: 11 }, 'Left 9, right 11: the right is heavier'],
	['balance', 5, { left: '2,3', right: 11 }, 'Left 13, right 11: the left is heavier'],
	['balance', 0.3, { left: '3,0', right: 0.9 }, 'Left 0.9, right 0.9: balanced']
];
for (const [scene, value, params, says] of SAYS) assert.equal(readout(scene, value, params), says);

// One of a unit: a word loses its s, and a symbol or a word that only looks like a plural does not.
for (const [unit, one] of [
	['ohms', 'ohm'],
	['amperes', 'ampere'],
	['drops of acid', 'drop of acid'],
	['degrees Celsius', 'degree Celsius'],
	['glasses', 'glass'],
	['inches', 'inch'],
	['calories', 'calories'],
	['Celsius', 'Celsius'],
	['siemens', 'siemens'],
	['m/s', 'm/s'],
	['ms', 'ms'],
	['°C', '°C'],
	['mL', 'mL']
]) {
	const params = {
		input: 'A',
		inputUnit: unit,
		output: 'B',
		outputUnit: unit,
		rule: 'direct',
		k: 1
	};
	assert.equal(readout('level', 1, params), `A 1 ${one}: b 1 ${one}`);
	assert.equal(readout('level', 2, params), `A 2 ${unit}: b 2 ${unit}`);
}

// A scene this page does not know still says the number.
assert.equal(readout(/** @type {any} */ ('nope'), 2.5, {}), '2.5');

// The eight phases, in the order of the month
const phase = (/** @type {number} */ v) => readout('orbit', v, { mode: 'moon' });
assert.deepEqual([0, 45, 90, 135, 180, 225, 270, 315, 360].map(phase), [
	'New Moon',
	'Waxing crescent',
	'First quarter',
	'Waxing gibbous',
	'Full Moon',
	'Waning gibbous',
	'Last quarter',
	'Waning crescent',
	'New Moon'
]);
// Only the exact spot has the name, or the readout could say "Full Moon" on a wrong answer.
assert.equal(phase(175), 'Waxing gibbous');
assert.equal(phase(185), 'Waning gibbous');

// Every month comes up once, in order, from the equinox in March
const months = Array.from(
	{ length: 12 },
	(_, i) => readout('orbit', i * 30, { mode: 'seasons' }).split(':')[0]
);
assert.deepEqual(
	months,
	'March April May June July August September October November December January February'.split(' ')
);
assert.ok(readout('orbit', 360, { mode: 'seasons' }).startsWith('March'));

// ---- Straight lines and parabolas stay on the graph paper, and go where they should ----

assert.deepEqual(lineEnds(0, 2, 6), [
	[-6, 2],
	[6, 2]
]);
assert.equal(lineEnds(0, 7, 6), null);
assert.equal(lineEnds(1, 20, 6), null);
for (const [slope, intercept] of [
	[2.5, 1],
	[-3, 2],
	[0.5, -1],
	[6, 0]
]) {
	const ends = lineEnds(slope, intercept, 6);
	assert.ok(ends);
	for (const [x, y] of ends) {
		near(y, slope * x + intercept, 1e-9, 'on the line');
		assert.ok(Math.max(Math.abs(x), Math.abs(y)) <= 6 + 1e-9, 'on the paper');
	}
	assert.ok(ends[0][0] < ends[1][0]);
}
// The step beside the line stays on the paper too, or is not drawn.
assert.deepEqual(
	[
		[2.5, 1],
		[-3, 2],
		[6, 0],
		[5, 3],
		[-5, -3],
		[8, 0],
		[8, 1],
		[-7, 0],
		[8, 4],
		[1, 7]
	].map(([slope, intercept]) => stepStart(slope, intercept, 6)),
	[0, 0, 0, -1, -1, null, null, null, -1, null]
);
// Two lines crossing at the y-axis: a step there would look like the mark of a right angle, and two
// steps in one place would hide each other.
for (const slope of [-3, -2.5, -2, -1, -0.5, 0.5, 1, 2, 2.5, 3]) {
	for (const compare of [-2, -0.5, 1, 2]) {
		for (const intercept of [-2, 0, 2]) {
			const starts = stepsApart(slope, compare, intercept, 6);
			const said = `${slope} and ${compare} from ${intercept}: ${starts}`;
			assert.ok(starts[0] !== null && starts[1] !== null, said);
			assert.notEqual(starts[0], starts[1], said);
			for (const [i, m] of [slope, compare].entries()) {
				const start = /** @type {number} */ (starts[i]);
				assert.ok(start > 0 || start + 1 < 0, `${said} is at the crossing`);
				for (const x of [start, start + 1]) {
					assert.ok(
						Math.max(Math.abs(x), Math.abs(m * x + intercept)) <= 6,
						`${said} leaves the paper`
					);
				}
			}
		}
	}
}
// A flat line has no step, and neither has one that is too steep to have one off the crossing.
assert.deepEqual(stepsApart(0, 8, 0, 6), [null, null]);
assert.equal(stepsApart(0, 2, 0, 6)[1], 1);

assert.deepEqual(pointOf({ point: '4,4' }), [4, 4]);
assert.deepEqual(pointOf({ point: '-2,0.5' }), [-2, 0.5]);
assert.equal(pointOf({}), null);
assert.equal(pointOf({ point: 'here' }), null);

// How far a number on an axis is from a ring or a step: beside it, at a corner, and touching
/** @type {(x: number, y: number, wide: number, high: number) => import('../src/lib/learn/scenes.ts').Box} */
const box = (x, y, wide, high) => ({ at: [x, y], reach: [wide, high] });
assert.equal(gapBetween(box(0, 0, 2, 1), box(5, 0, 1, 9)), 2);
assert.equal(gapBetween(box(0, 0, 1, 1), box(4, 5, 0, 0)), 5);
assert.equal(gapBetween(box(0, 0, 2, 1), box(1, 1, 0, 3)), 0);

// A parabola is one quadratic curve from three points: its middle must be on the curve too.
for (const [a, h, k] of [
	[1, 3, 0],
	[1, -5, -4],
	[-2, 0, 5],
	[0.25, 2, -3]
]) {
	const points = parabolaPoints(a, h, k, 6);
	assert.ok(points);
	const [[x1, y1], [cx, cy], [x2, y2]] = points;
	const y = (/** @type {number} */ x) => a * (x - h) ** 2 + k;
	near(y1, y(x1), 1e-6, 'start');
	near(y2, y(x2), 1e-6, 'end');
	near((y1 + 2 * cy + y2) / 4, y((x1 + 2 * cx + x2) / 4), 1e-6, 'middle');
	for (const v of [x1, y1, x2, y2]) assert.ok(Math.abs(v) <= 6 + 1e-6, 'on the paper');
}
assert.equal(parabolaPoints(1, 0, 7, 6), null);
assert.deepEqual(parabolaPoints(0, 0, 2, 6), [
	[-6, 2],
	[0, 2],
	[6, 2]
]);

// ---- Angles, means, amounts ----

assert.equal(angleKind(45), 'an acute angle');
near(meanOf([4, 6, 5, 9]), 6);
near(levelOutput(4, { rule: 'inverse', k: 12 }), 3);
near(levelOutput(4, { rule: 'direct', k: 2 }), 8);
near(levelOutput(20, { rule: 'peak', k: 4, peak: 25 }), 80);
near(levelOutput(90, { rule: 'peak', k: 4, peak: 25 }), 0); // never below 0
// The gauge says what the words say, also on a slider that starts at 0, where 12 ÷ 0 has no limit
const ohms = { rule: 'inverse', k: 12, min: 0, max: 12, step: 1 };
assert.deepEqual(
	[0, 1, 2, 3, 4, 12].map((v) => levelPart(v, ohms)),
	[1, 1, 1 / 2, 1 / 3, 1 / 4, 1 / 12]
);
near(levelPart(4, { ...ohms, min: 2 }), 0.5);
near(levelPart(0.5, { ...ohms, step: 0.5 }), 1);
near(levelPart(0.3, { ...ohms, min: -0.2, step: 0.1 }), 1 / 3);
near(levelPart(5, { rule: 'direct', k: 2, min: 0, max: 20, step: 1 }), 0.25);
assert.equal(levelPart(0, { rule: 'direct', k: 2, min: 0, max: 20, step: 1 }), 0);
assert.equal(levelPart(0, { rule: 'direct', k: 2 }), 0);
near(levelPart(20, { rule: 'peak', k: 4, peak: 25, min: 0, max: 50 }), 0.8);
assert.deepEqual(balanceSides(4, { left: '2,3', right: 11 }), {
	count: 2,
	extra: 3,
	left: 11,
	right: 11
});
assert.deepEqual([1, 0.375, 22, 30, 50, 120].map(tidyStep), [1, 0.5, 50, 50, 50, 200]);

assert.deepEqual(wrapWords('Number of rabbits', 11), ['Number of', 'rabbits']);
assert.deepEqual(wrapWords('Resistance', 11), ['Resistance']);

// The hours of a trip under its graph, 75 wide: five short ones fit, "0.2" beside "0.25 h" does not.
assert.equal(labelEvery(['1', '2', '3', '4', '5 h'], 15, 7.5), 1);
assert.equal(labelEvery(['0.5', '1', '1.5', '2 h'], 18.75, 7.5), 1);
assert.equal(labelEvery(['0.05', '0.1', '0.15', '0.2', '0.25 h'], 15, 7.5), 2);
assert.equal(labelEvery([], 15, 7.5), 1);

// Long words and many numbers get a smaller font, so that they do not run into each other.
assert.equal(fontFor(['Resistance', 'Current'], 50, 7.5), 7.5);
assert.ok(fontFor(['Photosynthesis'], 50, 7.5) < 6.5);
assert.equal(fontFor(['4', '6', '5', '9'], 18, 8.5), 8.5);
assert.ok(fontFor(['85', '100'], 8.25, 8.5) * 1.86 <= 8.25 + 1e-9);

// ---- The Moon as seen from the Philippines: the lit part grows from the right ----

/** Area and middle of a phase drawn by `moonPath`: two arcs from the top to the bottom and back. */
function lit(/** @type {number} */ degrees) {
	const path = moonPath(degrees, 10);
	const arcs = [...path.matchAll(/A([\d.]+) 10 0 0 ([01]) 0 (-?10)/g)].map(([, rx, sweep, y]) => {
		// Going down (to y 10) clockwise is by the right side; going up clockwise is by the left.
		const right = (sweep === '1') === (y === '10');
		return Number(rx) * (right ? 1 : -1);
	});
	assert.equal(arcs.length, 2, path);
	const [left, right] = [Math.min(...arcs), Math.max(...arcs)];
	return { part: (right - left) / 20, middle: (left + right) / 2 };
}
for (let degrees = 0; degrees <= 360; degrees += 15) {
	const { part, middle } = lit(degrees);
	near(part, (1 - Math.cos((degrees * Math.PI) / 180)) / 2, 1e-3, `lit part at ${degrees}`);
	if (degrees > 0 && degrees < 180) assert.ok(middle > 0, `${degrees}: lit on the right`);
	if (degrees > 180 && degrees < 360) assert.ok(middle < 0, `${degrees}: lit on the left`);
}

// ---- The seasons: one lean all year, June on the side where it is toward the Sun ----

const lean = (/** @type {number} */ degrees) => {
	const { x } = seasonView(degrees);
	// The axis leans to the right in the picture, so it is toward the Sun when Earth is on the left.
	return -x;
};
assert.ok(lean(90) > 0.999, 'June');
assert.ok(lean(270) < -0.999, 'December');
near(lean(0), 0, 1e-9, 'March');
near(lean(180), 0, 1e-9, 'September');
// Seen from above the north, Earth goes counterclockwise: June (left), September (near), December.
assert.ok(seasonView(180).y > 0 && seasonView(0).y < 0);
// The light always comes from the Sun in the middle.
for (let degrees = 0; degrees < 360; degrees += 10) {
	const { x, y, sun, part } = seasonView(degrees);
	const angle = (sun * Math.PI) / 180;
	near(Math.cos(angle) * Math.hypot(x, y), -x, 1e-9, 'toward the Sun');
	near(Math.sin(angle) * Math.hypot(x, y), -y, 1e-9, 'toward the Sun');
	assert.ok(part > 0 && part < 1);
}
near(seasonView(90).part, 0.5, 1e-9, 'half lit from the side');
assert.ok(seasonView(0).part > 0.5 && seasonView(180).part < 0.5);

// ---- Particles: as many in each state, never on top of each other, always in the box ----

const gap = (/** @type {readonly (readonly [number, number])[]} */ dots) =>
	Math.min(
		...dots.flatMap((a, i) => dots.slice(i + 1).map((b) => Math.hypot(a[0] - b[0], a[1] - b[1])))
	);
/** The mean distance to the nearest other one */
const spacing = (/** @type {readonly (readonly [number, number])[]} */ dots) =>
	meanOf(
		dots.map((a) =>
			Math.min(...dots.filter((b) => b !== a).map((b) => Math.hypot(a[0] - b[0], a[1] - b[1])))
		)
	);
for (const dots of [SOLID, LIQUID, GAS]) {
	assert.equal(dots.length, SOLID.length);
	assert.ok(gap(dots) >= 8, `${gap(dots)}: two particles overlap`);
	for (const [x, y] of dots) assert.ok(x >= 4 && x <= 62 && y >= 4 && y <= 88, `${x}, ${y}`);
}
assert.ok(spacing(LIQUID) >= spacing(SOLID) && spacing(LIQUID) < 1.15 * spacing(SOLID));
assert.ok(spacing(GAS) > 1.6 * spacing(LIQUID));
for (const value of [-10, 0, 25, 100, 120]) {
	const dots = particlesAt(value, { melt: 0, boil: 100 });
	assert.equal(dots.length, SOLID.length);
	assert.ok(gap(dots) >= 8, `${value} °C: two particles overlap`);
}

console.log('check-scenes: all checks pass');
