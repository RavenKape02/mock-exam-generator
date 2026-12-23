// Finds the short formulas in a text, so that a line never ends inside one: "3x +" on one line and
// "2x" on the next is hard to read. Words.svelte draws each of them as one piece.
//
// Pure, and only type imports, so scripts/check-formulas.mjs can run it with bun.

import type { TextSegment } from '#lib/components/exam/exam.js';

/** Some of a text, in order. `whole`: one formula, with the marks that touch it */
export interface Piece {
	whole: boolean;
	list: TextSegment[];
}

/** A longer one breaks like any text: moved to the next line it would leave a hole in this one. */
const LONGEST = 28;

const isSign = (word: string) => /^[-+−±∓·×÷=≠≈<>≤≥→]$/.test(word);
/** "3x", "2(x", "1,350", "mx", "NaCl" or "sin", but no word of three letters or more */
const isTerm = (word: string) =>
	/[\p{L}\d_]/u.test(word) && !/\p{L}\p{Ll}{2}/u.test(word.replace(/\b(?:sin|cos|tan)\b/g, ''));
/** A browser may end a line inside these: "x-axis", "(x + 1)(x − 3)" and "1/2" */
const canBreak = (word: string) =>
	/^[^\p{L}\d]*(?:\p{L}|\d+)-\p{L}/u.test(word) || (/\)\(|\//.test(word) && isTerm(word));

/** A measure, which stays with its number: "50 kg:", "9.8 m/s²." */
const isUnit = (word: string) =>
	/^(?:[km]?g|(?:[kcm]?m|m\/s)[23²³]?|km\/h|m?L|k?Wh?|[VANJ]|°C)[.,;:?!)]*$/.test(word);
/** Two words with one space between them that belong to one formula, unless a comma or the end of a
    sentence is between them */
const belong = (a: string, b: string) =>
	(isSign(a) && isTerm(b)) ||
	(isTerm(a) && isSign(b) && !/[.,;:?!]$/.test(a)) ||
	(/\b(?:sin|cos|tan)$/.test(a) && isTerm(b)) ||
	(/^\p{P}*[\d−][\d.,]*$/u.test(a) && /\d$/.test(a) && isUnit(b));

/** Where each formula of the text starts and ends */
function formulasIn(text: string): [start: number, end: number][] {
	// A point such as (−2, 7): everything in the brackets is a term
	const points = [...text.matchAll(/[([{][^()[\]{}\n]+[)\]}]/g)]
		.filter(([point]) => point.split(' ').every((word) => isSign(word) || isTerm(word)))
		.map((match) => [match.index, match.index + match[0].length]);

	const formulas: { start: number; end: number; whole: boolean }[] = [];
	let last = '';
	for (const { 0: word, index } of text.matchAll(/[^ \n]+/g)) {
		const before = formulas.at(-1);
		const end = index + word.length;
		const near = before?.end === index - 1 && text[index - 1] === ' ';
		if (near && (belong(last, word) || points.some(([a, b]) => a < index && index < b))) {
			before.end = end;
			before.whole = true;
		} else formulas.push({ start: index, end, whole: canBreak(word) });
		last = word;
	}
	return formulas.flatMap(({ start, end, whole }) =>
		whole && end - start <= LONGEST ? [[start, end]] : []
	);
}

/** The same text in pieces: its formulas, and what is between them */
export function withFormulas(segments: TextSegment[]): Piece[] {
	/** The segments between two places in the text */
	function cut(from: number, to: number): TextSegment[] {
		let at = 0;
		return segments.flatMap((segment) => {
			const start = at;
			at += segment.text.length;
			const text = segment.text.slice(Math.max(0, from - start), Math.max(0, to - start));
			return text ? [{ ...segment, text }] : [];
		});
	}
	const text = segments.map((segment) => segment.text).join('');
	const pieces: Piece[] = [];
	let at = 0;
	for (const [start, end] of formulasIn(text)) {
		if (start > at) pieces.push({ whole: false, list: cut(at, start) });
		pieces.push({ whole: true, list: cut(start, end) });
		at = end;
	}
	if (at < text.length) pieces.push({ whole: false, list: cut(at, text.length) });
	return pieces;
}
