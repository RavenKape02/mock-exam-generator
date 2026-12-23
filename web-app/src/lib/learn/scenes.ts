// The moving drawings of "Move and see": the sentence each one says at a value, and the numbers its
// picture is drawn from. Both live here so that the words and the picture can never disagree.
//
// Pure, and only type imports, so scripts/check-scenes.mjs can run it with bun.

import type { SceneId, SceneParams } from './types.js';

export type Point = [x: number, y: number];

const format = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });
const formatSmall = new Intl.NumberFormat('en-US', { maximumSignificantDigits: 2 });

/** At most two decimals, with a real minus sign: a screen reader skips a hyphen. */
export function show(value: number): string {
	const size = Math.abs(value);
	// What is left over when sin 180° does not come out as 0
	if (size < 1e-9) return '0';
	return (size < 0.01 ? formatSmall : format).format(value).replace('-', '−');
}

export const clamp = (value: number, min: number, max: number) =>
	Math.max(min, Math.min(value, max));
export const radians = (degrees: number) => (degrees * Math.PI) / 180;

export function numberOf(params: SceneParams, name: string, otherwise = 0): number {
	const value = Number(params[name] ?? otherwise);
	return Number.isFinite(value) ? value : otherwise;
}
const listOf = (value: number | string | undefined) => String(value).split(',').map(Number);

/**
 * The largest value the picture must have room for. The slider passes its own range as `min`,
 * `max` and `step`, so the scale stays still while the student slides. A still picture has only its value.
 */
export const topOf = (value: number, params: SceneParams) =>
	Math.max(value, numberOf(params, 'max', value));

/** The next round step (1, 2, 5, 10, 20, 50 and so on) that is at least `size` */
export function tidyStep(size: number): number {
	const unit = 10 ** Math.floor(Math.log10(size) + 1e-9);
	const step = [1, 2, 5, 10].find((n) => n * unit >= size - 1e-9) ?? 10;
	return step * unit;
}

/** Label lines of about `room` characters. A longer word gets a line of its own. */
export function wrapWords(text: string, room: number): string[] {
	const lines: string[] = [];
	for (const word of text.split(' ')) {
		const last = lines.at(-1);
		if (last !== undefined && last.length + word.length < room) {
			lines[lines.length - 1] = `${last} ${word}`;
		} else lines.push(word);
	}
	return lines;
}

/** About how wide a text is, for a font size of 1. A little too wide, so that labels never touch. */
export const widthOf = (text: string) =>
	Array.from(text).reduce(
		(sum, sign) => sum + (/[ .,]/.test(sign) ? 0.3 : /\d/.test(sign) ? 0.62 : 0.56),
		0
	);

/** Labels under an axis stand `gap` apart. Every label fits (1), or every second one, and so on. */
export const labelEvery = (labels: string[], gap: number, size: number) =>
	Math.max(1, Math.ceil((Math.max(0, ...labels.map(widthOf)) * size + 1.5) / gap));

/** The font size at which every one of `labels` fits in `room`, at most `most` */
export const fontFor = (labels: string[], room: number, most: number) =>
	Math.min(most, room / Math.max(...labels.map(widthOf)));

// ---- Lines and curves, in graph units with y up. The paper goes from −limit to limit ----

/** Where y = slope · x + intercept enters and leaves the paper, or null when it misses it */
export function lineEnds(slope: number, intercept: number, limit: number): [Point, Point] | null {
	if (!slope) {
		if (Math.abs(intercept) > limit) return null;
		return [
			[-limit, intercept],
			[limit, intercept]
		];
	}
	const [a, b] = [(-limit - intercept) / slope, (limit - intercept) / slope];
	const from = Math.max(-limit, Math.min(a, b));
	const to = Math.min(limit, Math.max(a, b));
	if (from >= to) return null;
	return [
		[from, slope * from + intercept],
		[to, slope * to + intercept]
	];
}

/**
 * Where the step that shows the slope starts: at the y-axis, or one to its left when that leaves the
 * paper. A line too steep for a whole step on the paper has none.
 */
export const stepStart = (slope: number, intercept: number, limit: number) =>
	[0, -1].find((x) =>
		[x, x + 1].every((end) => Math.abs(slope * end + intercept) <= limit + 1e-9)
	) ?? null;

/**
 * The steps of two lines that cross at the y-axis, the second one `compare`. Neither touches the
 * crossing, where it would look like the mark of a right angle, and they are never in one place: the
 * first is on the left and the second on the right, when there is room. A flat line has none.
 */
export function stepsApart(slope: number, compare: number, intercept: number, limit: number) {
	const room = (m: number, places: number[]) =>
		places.filter(
			(x) => m && [x, x + 1].every((end) => Math.abs(m * end + intercept) <= limit + 1e-9)
		);
	const firsts = room(slope, [-3, -2, 1, 2]);
	const seconds = room(compare, [1, -2, 2, -3]);
	// A steep line has few places, so the other one makes way.
	const second = seconds.find((x) => firsts.some((y) => y !== x)) ?? seconds[0] ?? null;
	return [firsts.find((x) => x !== second) ?? null, second] as const;
}

/** A rectangle in a picture: its middle, and how far it reaches from there */
export interface Box {
	at: Point;
	reach: [wide: number, high: number];
}

/** How far apart two rectangles are, 0 when they touch */
export const gapBetween = (a: Box, b: Box) =>
	Math.hypot(
		...[0, 1].map((i) => Math.max(0, Math.abs(a.at[i] - b.at[i]) - a.reach[i] - b.reach[i]))
	);

/** The point of `line`, "4,4" being x 4 and y 4 */
export function pointOf(params: SceneParams): Point | null {
	const [x, y] = listOf(params.point);
	return Number.isFinite(x) && Number.isFinite(y) ? [x, y] : null;
}

/**
 * The part of y = a(x − h)² + k on the paper as one quadratic curve: start, control point, end.
 * It is exact, because the two tangents of a parabola always meet halfway between its ends.
 */
export function parabolaPoints(
	a: number,
	h: number,
	k: number,
	limit: number
): [Point, Point, Point] | null {
	const y = (x: number) => a * (x - h) ** 2 + k;
	// How far from its middle the curve reaches the top (or, upside down, the bottom) of the paper
	const reach = a ? ((a > 0 ? limit : -limit) - k) / a : Infinity;
	if (reach <= 0 || (!a && Math.abs(k) > limit)) return null;
	const from = Math.max(-limit, h - Math.sqrt(reach));
	const to = Math.min(limit, h + Math.sqrt(reach));
	if (from >= to) return null;
	const middle = (from + to) / 2;
	return [
		[from, y(from)],
		[middle, y(from) + 2 * a * (from - h) * (middle - from)],
		[to, y(to)]
	];
}

// ---- Parts, angles and means ----

export const partsOf = (value: number, params: SceneParams) => {
	const parts = Math.max(1, Math.round(numberOf(params, 'parts', 1)));
	return { parts, shaded: clamp(value, 0, parts) };
};

/** There are only a hundred squares to fill, and the box is only pulled one way. */
export const percentOf = (value: number) => clamp(value, 0, 100);
export const forceOf = (value: number) => Math.max(0, value);

export function angleKind(degrees: number): string {
	if (degrees <= 0) return '';
	if (degrees < 90) return 'an acute angle';
	if (degrees === 90) return 'a right angle';
	if (degrees < 180) return 'an obtuse angle';
	if (degrees === 180) return 'a straight angle';
	return degrees < 360 ? 'a reflex angle' : 'a full turn';
}

export const meanOf = (values: number[]) =>
	values.reduce((sum, value) => sum + value, 0) / values.length;

/** The bars of `mean-bars`: the given ones, then the one that moves */
export const barsOf = (value: number, params: SceneParams) => [...listOf(params.others), value];

/** Part of a circle around x, y, counterclockwise from pointing right. Under 360 degrees. */
export function arcPath(x: number, y: number, r: number, degrees: number): string {
	const angle = radians(degrees);
	const large = degrees > 180 ? 1 : 0;
	return `M${x + r} ${y}A${r} ${r} 0 ${large} 0 ${x + r * Math.cos(angle)} ${y - r * Math.sin(angle)}`;
}

// ---- Science ----

/** The output of `level`: more gives more, more gives less, or one best amount */
export function levelOutput(value: number, params: SceneParams): number {
	const k = numberOf(params, 'k', 1);
	if (params.rule === 'inverse') return k / value;
	if (params.rule === 'peak')
		return Math.max(0, 100 - k * Math.abs(value - numberOf(params, 'peak')));
	return value * k;
}

/** The first stop of the slider above 0. Without a slider, or when it stays below 0, there is none. */
function firstAboveZero(params: SceneParams): number {
	const [min, step] = [numberOf(params, 'min'), numberOf(params, 'step')];
	if (min > 0 || !step) return min;
	return min + (Math.floor(-min / step + 1e-9) + 1) * step;
}

/** How full the output gauge of `level` is, from 0 to 1. A full one is the most on the slider. */
export function levelPart(value: number, params: SceneParams): number {
	const amount = levelOutput(value, params);
	if (params.rule === 'peak') return amount / 100;
	if (!amount) return 0;
	// 12 ÷ 0 is without limit, so it cannot set the scale: the first stop above 0 does.
	if (!Number.isFinite(amount)) return 1;
	if (params.max === undefined) return clamp(amount / tidyStep(amount), 0, 1);
	const ends = [
		params.rule === 'inverse' ? firstAboveZero(params) : numberOf(params, 'min'),
		numberOf(params, 'max')
	].map((v) => levelOutput(v, params));
	return clamp(amount / Math.max(amount, ...ends.filter(Number.isFinite)), 0, 1);
}

/** A side of `balance`, "2,3" being 2x + 3, and what both pans weigh when x is `value` */
export function balanceSides(value: number, params: SceneParams) {
	const [count = 0, extra = 0] = listOf(params.left);
	return { count, extra, left: count * value + extra, right: numberOf(params, 'right') };
}

/** Sums like 3 × 0.3 are a hair off 0.9. */
const isEqual = (a: number, b: number) => Math.abs(a - b) < 1e-9;

const PHASES = [
	['New Moon', 'Waxing crescent'],
	['First quarter', 'Waxing gibbous'],
	['Full Moon', 'Waning gibbous'],
	['Last quarter', 'Waning crescent']
];

/** The Moon has gone `degrees` around Earth since New Moon. The four quarters are exact spots. */
function phaseName(degrees: number): string {
	const turn = ((degrees % 360) + 360) % 360;
	return PHASES[Math.floor(turn / 90)][turn % 90 ? 1 : 0];
}

/**
 * The lit part of the Moon in a circle of radius `r` around 0, 0, as seen from the Philippines: it
 * grows from the right to a Full Moon, then goes away from the right too. One edge is the Moon's own;
 * the other is where day ends, a circle seen at an angle.
 */
export function moonPath(degrees: number, r: number): string {
	const turn = ((degrees % 360) + 360) % 360;
	const waxing = turn < 180;
	const crescent = Math.cos(radians(turn)) > 0;
	const squeezed = Math.abs(r * Math.cos(radians(turn))).toFixed(3);
	return (
		`M0 ${-r}A${r} ${r} 0 0 ${waxing ? 1 : 0} 0 ${r}` +
		`A${squeezed} ${r} 0 0 ${waxing === crescent ? 0 : 1} 0 ${-r}`
	);
}

const MONTHS =
	'March April May June July August September October November December January February'.split(
		' '
	);

/** Earth has gone `degrees` around the Sun since the equinox in March: June is at 90. */
function seasonName(degrees: number): string {
	// The equinox and solstices fall near the 21st, so a month starts about 19 degrees earlier.
	const month = Math.floor((((degrees + 19) % 360) + 360) / 30) % 12;
	const fromMarch = month % 6;
	if (!fromMarch) return `${MONTHS[month]}: neither half leans toward the Sun`;
	const little = fromMarch === 1 || fromMarch === 5 ? 'a little ' : '';
	return `${MONTHS[month]}: the north leans ${little}${month < 6 ? 'toward' : 'away from'} the Sun`;
}

/** How high above Earth's path we look at it from */
const VIEW = radians(42);
/** Earth's axis leans 23.4 degrees, always the same way: here, to the right */
const TILT = radians(23.4);
/** The same axis as the picture shows it: how far it is turned from straight up, */
export const AXIS = (Math.atan2(Math.sin(TILT), Math.cos(TILT) * Math.cos(VIEW)) * 180) / Math.PI;
/** how far from the middle of the ball the north pole is, */
export const POLE = Math.hypot(Math.sin(TILT), Math.cos(TILT) * Math.cos(VIEW));
/** and how open the circle of the equator looks. Both are parts of the ball's radius. */
export const EQUATOR = Math.cos(TILT) * Math.sin(VIEW);

/**
 * Earth on its path, seen from the side and a little above the north. The Sun is at 0, 0 and the path
 * is 1 wide on each side. `sun` is the way to the Sun in degrees clockwise from the right, `part` how
 * much of the side we see is in daylight. The axis leans to the right all year, so June is on the left.
 */
export function seasonView(degrees: number) {
	const angle = radians(degrees);
	const x = -Math.sin(angle);
	const y = -Math.cos(angle) * Math.sin(VIEW);
	return {
		x,
		y,
		sun: (Math.atan2(-y, -x) * 180) / Math.PI,
		part: (1 + Math.cos(angle) * Math.cos(VIEW)) / 2
	};
}

// The same 20 particles (radius 4) in a box 66 wide and 90 high, its corner at 0, 0.

/** In rows and touching, so it keeps its shape */
export const SOLID: readonly Point[] = [85.5, 77.3, 69.1, 60.9].flatMap((y) =>
	[16.6, 24.8, 33, 41.2, 49.4].map((x): Point => [x, y])
);
/** Still close, but in no order: it takes the shape of the box. From the bottom up. */
// prettier-ignore
export const LIQUID: readonly Point[] = [
	[59.5, 85.5], [42.1, 85.5], [15.5, 85.5], [50.5, 85.5], [33.3, 85.5], [6.5, 85.5], [24.1, 82.6],
	[50.5, 77], [8.8, 76.1], [17.9, 76], [59.5, 75.8], [33.7, 75.8], [42.7, 74.5], [25.4, 71.2],
	[50.6, 68.3], [16.1, 67.2], [6.5, 66.6], [59.5, 66.2], [41.6, 66.2], [32.6, 65.1]
];
/** Far apart, all over the box. From the top down. */
// prettier-ignore
export const GAS: readonly Point[] = [
	[59.2, 8.5], [39.4, 9.4], [9.1, 10.3], [24.9, 10.5], [59.5, 26.8], [40.8, 27.9], [23.5, 29.5],
	[6.5, 30.2], [8.4, 45], [25.9, 45.6], [55.7, 47.9], [40, 49.4], [9.7, 62.2], [24.1, 63.6],
	[56.1, 64.1], [41.9, 66.7], [6.7, 83.5], [21.8, 85.4], [43.8, 85.5], [58.6, 85.5]
];
/** Half of the solid is left, in the liquid that was the other half */
// prettier-ignore
const MELTING: readonly Point[] = [
	...SOLID.slice(0, 10), [6.5, 84], [7.2, 75], [59.4, 85.5], [59, 76.5], [12.5, 67.5], [21, 68.9],
	[30, 68], [39, 69], [48, 67.8], [57, 67.6]
];
const BOILING: readonly Point[] = [...LIQUID.slice(0, 13), ...GAS.slice(0, 7)];

/** A state each, and both at once while it melts or boils: that happens at one temperature. */
function stateAt(degrees: number, params: SceneParams): [words: string, dots: readonly Point[]] {
	const [melt, boil] = [numberOf(params, 'melt'), numberOf(params, 'boil', 100)];
	if (degrees < melt) return ['solid', SOLID];
	if (degrees === melt) return ['melting, part solid and part liquid', MELTING];
	if (degrees < boil) return ['liquid', LIQUID];
	if (degrees === boil) return ['boiling, part liquid and part gas', BOILING];
	return ['gas', GAS];
}
export const particlesAt = (degrees: number, params: SceneParams) => stateAt(degrees, params)[1];

// ---- What each scene says ----

const degreesText = (value: number) => `${show(value)} ${isEqual(value, 1) ? 'degree' : 'degrees'}`;

function lineText(slope: number, intercept: number): string {
	if (!slope) return `y = ${show(intercept)}`;
	const x = slope === 1 ? 'x' : slope === -1 ? '−x' : `${show(slope)}x`;
	if (!intercept) return `y = ${x}`;
	return `y = ${x} ${intercept < 0 ? '−' : '+'} ${show(Math.abs(intercept))}`;
}

/**
 * "ohms" to "ohm", and "drops of acid" to "drop of acid". Only a word of four letters or more whose
 * last s is surely a plural: symbols, "Celsius", "siemens" and "batteries" stay as they are.
 */
const singular = (unit: string) =>
	unit
		.replace(/^([a-z]+(?:ch|sh|ss|x))es\b/i, '$1')
		.replace(/^(?!siemens)([a-z]{2,}[^\Wisu])s\b(?<!(?:ies|ves))/i, '$1');

/** "4 ohms", "1 ohm", "80%", "6" */
function withUnit(value: number, unit: number | string = ''): string {
	if (!Number.isFinite(value)) return 'without limit';
	const [number, name] = [show(value), String(unit)];
	return `${number}${name === '%' || !name ? '' : ' '}${number === '1' ? singular(name) : name}`;
}

function levelText(value: number, params: SceneParams): string {
	const input = String(params.input);
	const output = String(params.output);
	// The same the other way: "temperature" becomes "Temperature", but "pH" stays.
	const first = input.replace(/^[a-z]+\b/, (word) => word[0].toUpperCase() + word.slice(1));
	// Inside the sentence: "Current" becomes "current", but "pH" and "DNA" stay.
	const inside = /^[A-Z]([a-z]|$)/.test(output)
		? output[0].toLowerCase() + output.slice(1)
		: output;
	return (
		`${first} ${withUnit(value, params.inputUnit)}: ` +
		`${inside} ${withUnit(levelOutput(value, params), params.outputUnit)}`
	);
}

function balanceText(value: number, params: SceneParams): string {
	const { left, right } = balanceSides(value, params);
	const result = isEqual(left, right)
		? 'balanced'
		: `the ${left > right ? 'left' : 'right'} is heavier`;
	return `Left ${show(left)}, right ${show(right)}: ${result}`;
}

/** The scene in words: shown under the picture, and what a screen reader says for the slider. */
export function readout(scene: SceneId, value: number, params: SceneParams): string {
	switch (scene) {
		case 'line':
			return lineText(value, numberOf(params, 'intercept'));
		case 'parabola':
			return `${numberOf(params, 'a', 1) < 0 ? 'Highest' : 'Lowest'} point at x = ${show(value)}`;
		case 'fraction-bar': {
			const { parts, shaded } = partsOf(value, params);
			return `${show(shaded)} of ${parts} parts, ${show(shaded)}/${parts}`;
		}
		case 'percent-grid':
			return `${show(percentOf(value))} of 100 squares, ${show(percentOf(value))}%`;
		case 'angle': {
			if (params.shape === 'triangle') {
				const angle = clamp(value, 0, 90);
				return `Angles of ${show(angle)}, ${show(90 - angle)} and 90 degrees`;
			}
			const kind = angleKind(value);
			return degreesText(value) + (kind && `, ${kind}`);
		}
		case 'area': {
			if (params.shape === 'circle') {
				const [area, around] = [Math.PI * value ** 2, 2 * Math.PI * value];
				return `Radius ${show(value)}: area ${show(area)}, circumference ${show(around)}`;
			}
			const height = numberOf(params, 'height');
			const [area, perimeter] = [value * height, 2 * (value + height)];
			return `${show(value)} by ${show(height)}: area ${show(area)}, perimeter ${show(perimeter)}`;
		}
		case 'unit-circle': {
			const angle = radians(value);
			return `${degreesText(value)}: sine ${show(Math.sin(angle))}, cosine ${show(Math.cos(angle))}`;
		}
		case 'mean-bars':
			return `Mean ${show(meanOf(barsOf(value, params)))}`;
		case 'trip': {
			const hours = numberOf(params, 'hours', 1);
			const time = `${show(hours)} ${hours === 1 ? 'hour' : 'hours'}`;
			return `${show(value)} km/h for ${time}: ${show(value * hours)} km`;
		}
		case 'force': {
			const mass = numberOf(params, 'mass', 1);
			const force = forceOf(value);
			return `${show(force)} N on ${show(mass)} kg: ${show(force / mass)} m/s²`;
		}
		case 'orbit':
			return params.mode === 'seasons' ? seasonName(value) : phaseName(value);
		case 'particles':
			return `${show(value)} °C: ${stateAt(value, params)[0]}`;
		case 'turn': {
			if (!value) return 'Not turned';
			if (Math.abs(value) === 360) return 'Turned 360 degrees, back to the start';
			const way = value > 0 ? 'clockwise' : 'counterclockwise';
			return `Turned ${degreesText(Math.abs(value))} ${way}`;
		}
		case 'level':
			return levelText(value, params);
		case 'balance':
			return balanceText(value, params);
		default:
			// A lesson newer than this page may name a scene it does not know.
			return show(value);
	}
}
