// Shared data helpers for Take exam (S3) and Answer review (S6).

import { catalogLevel } from '#lib/api/catalog.svelte.js';
import { SUBJECTS } from '#lib/data/subjects.js';
import type { ExamLevel, PaperQuestion, Passage, SubjectSlug } from '#lib/types.js';

/**
 * The `lang` for a question's stem and options: `fil` for Filipino questions, else nothing, so
 * English text keeps the page's language.
 */
export function questionLang(question: Pick<PaperQuestion, 'language'>): 'fil' | undefined {
	return question.language === 'fil' ? 'fil' : undefined;
}

/** One numbered question. Take exam has paper questions; review has them with their keys. */
export interface ExamItem<Q extends PaperQuestion = PaperQuestion> {
	/** Position in the whole exam, from 0 */
	index: number;
	/** Number in the whole exam, from 1 (index + 1) */
	n: number;
	subject: SubjectSlug;
	question: Q;
	passage: Passage | null;
}

export interface ExamSection<Q extends PaperQuestion = PaperQuestion> {
	slug: SubjectSlug;
	name: string;
	short: string;
	color: string;
	minutes: number;
	items: ExamItem<Q>[];
}

/** A section as the API sends it, before passages and display names are filled in. */
export interface SectionData<Q extends PaperQuestion = PaperQuestion> {
	slug: SubjectSlug;
	/** Review sections have no minutes */
	minutes?: number;
	items: { index: number; n: number; subject: SubjectSlug; question: Q }[];
}

/**
 * The API's sections with each question's passage (sent once, by id) and the subject's
 * name and colour. Names come from the catalog, so a level's own subject names show.
 */
export function toSections<Q extends PaperQuestion>(
	level: ExamLevel,
	sections: SectionData<Q>[],
	passages: Record<string, Passage>
): ExamSection<Q>[] {
	const names = catalogLevel(level)?.subjects ?? [];
	return sections.map((s) => {
		const named = names.find((n) => n.slug === s.slug);
		return {
			slug: s.slug,
			name: named?.name ?? SUBJECTS[s.slug].name,
			short: named?.short ?? SUBJECTS[s.slug].short,
			color: SUBJECTS[s.slug].color,
			minutes: s.minutes ?? 0,
			items: s.items.map((item) => ({
				...item,
				passage: item.question.passageId ? (passages[item.question.passageId] ?? null) : null
			}))
		};
	});
}

export type BubbleStatus = 'blank' | 'answered' | 'correct' | 'wrong';

/** "4:05" or "1:02:09" */
export function formatClock(seconds: number): string {
	const s = Math.max(0, Math.floor(seconds));
	const h = Math.floor(s / 3600);
	const m = Math.floor((s % 3600) / 60);
	const sec = String(s % 60).padStart(2, '0');
	return h ? `${h}:${String(m).padStart(2, '0')}:${sec}` : `${m}:${sec}`;
}

// ---------------------------------------------------------------------------
// Text: bank questions carry a little markup: underlined words (<u>…</u> or **…**), sub- and
// superscripts, simple LaTeX between dollar signs ($\frac{1}{3}$, $x^{2}$, $44^{\circ}$) and pipe
// tables. No math library ships: it all becomes plain text segments.
// ---------------------------------------------------------------------------

export interface TextSegment {
	text: string;
	underline?: boolean;
	sub?: boolean;
	sup?: boolean;
}

/** A table: each cell is a list of segments. */
export interface TextTable {
	head: TextSegment[][];
	rows: TextSegment[][][];
}

/** A paragraph or a table. */
export type TextBlock = TextSegment[] | TextTable;

const SYMBOLS: Record<string, string> = {
	times: '×',
	div: '÷',
	cdot: '·',
	pm: '±',
	mp: '∓',
	neq: '≠',
	ne: '≠',
	leq: '≤',
	le: '≤',
	geq: '≥',
	ge: '≥',
	lt: '<',
	gt: '>',
	approx: '≈',
	infty: '∞',
	pi: 'π',
	theta: 'θ',
	alpha: 'α',
	beta: 'β',
	gamma: 'γ',
	delta: 'δ',
	Delta: 'Δ',
	mu: 'μ',
	angle: '∠',
	triangle: '△',
	ldots: '…',
	dots: '…',
	cdots: '⋯',
	rightarrow: '→',
	to: '→',
	parallel: '∥',
	perp: '⊥',
	cong: '≅',
	sim: '∼',
	degree: '°',
	circ: '°',
	tau: 'τ',
	square: '□',
	mid: '|',
	sin: 'sin',
	cos: 'cos',
	tan: 'tan',
	csc: 'csc',
	sec: 'sec',
	cot: 'cot',
	log: 'log',
	ln: 'ln',
	quad: ' ',
	qquad: ' ',
	left: '',
	right: ''
};

/** The braced group (or single character) at `s[i]`, and the index after it. */
function group(s: string, i: number): [string, number] {
	if (s[i] !== '{') return [s[i] ?? '', i + 1];
	let depth = 0;
	for (let j = i; j < s.length; j++) {
		if (s[j] === '{') depth++;
		else if (s[j] === '}' && --depth === 0) return [s.slice(i + 1, j), j + 1];
	}
	return [s.slice(i + 1), s.length];
}

/** A fraction's part keeps brackets unless it is one plain term: (x + 1)/2, but 1/3. */
const term = (x: string) => (/^[\w.°πθ-]+$/.test(x) ? x : `(${x})`);

/** \frac{a}{b} becomes a/b, \sqrt{x} becomes √x and \text{x} becomes x; all can nest. */
function fractionsAndRoots(s: string): string {
	let out = '';
	let i = 0;
	while (i < s.length) {
		const command =
			/^\\(d?frac|sqrt|text|textrm|mathrm|textbf|mathbf|operatorname)(?![a-zA-Z])\s*/.exec(
				s.slice(i)
			);
		if (!command) {
			out += s[i++];
			continue;
		}
		const [a, afterA] = group(s, i + command[0].length);
		if (!command[1].endsWith('frac') && command[1] !== 'sqrt') {
			// \text{…} and friends: just the text, which can hold groups (\mathrm{C_{12}H_{22}O_{11}}).
			out += a;
			i = afterA;
			continue;
		}
		if (command[1] === 'sqrt') {
			out += `√${term(cleanLatex(a))}`;
			i = afterA;
			continue;
		}
		let next = afterA;
		while (s[next] === ' ') next++;
		const [b, afterB] = group(s, next);
		const fraction = `${term(cleanLatex(a))}/${term(cleanLatex(b))}`;
		// A mixed number keeps its gap: 11 1/3, not 111/3. Otherwise a fraction right before a term
		// gets brackets: (4/3)x, not 4/3x.
		if (/\d$/.test(out)) out += ` ${fraction}`;
		else out += /^[\w(\\]/.test(s[afterB] ?? '') ? `(${fraction})` : fraction;
		i = afterB;
	}
	return out;
}

function cleanLatex(s: string): string {
	return (
		fractionsAndRoots(
			s
				// Some answers were saved with doubled backslashes (\\frac).
				.replace(/\\{2,}(?=[a-zA-Z{}%$])/g, '\\')
				// An escaped dollar sign can be inside: $\$12{,}250$.
				.replace(/(?<!\\)\$((?:\\\$|[^$\n])+?)(?<!\\)\$/g, '$1')
				// A comma in a number is written {,}, so LaTeX adds no space after it.
				.replaceAll('{,}', ',')
				.replace(/\^\s*\{\s*\\circ\s*\}|\^\s*\\circ(?![a-z])|\\circ(?=[A-Z])/g, '°')
		)
			// A combining overline on each character: AB with a bar for a line segment.
			.replace(/\\overline\{([^{}]*)\}/g, (_, x: string) =>
				[...x].map((c) => c + String.fromCharCode(0x305)).join('')
			)
			.replace(/\\xrightarrow\{([^{}]*)\}/g, ' →($1) ')
			.replace(/\\([a-zA-Z]+)/g, (match, name: string) => SYMBOLS[name] ?? match)
			.replace(/\\[,;:!]/g, ' ')
			.replace(/\\([{}%$&#_ ])/g, '$1')
	);
}

// "CO_2", "H_2O" and "x^{2}" get a sub- or superscript: a braced group, a number or one letter.
// Blanks such as "_____" are left alone.
function splitScripts(text: string, underline: boolean, out: TextSegment[]) {
	const parts = text.split(/(?<=[A-Za-z0-9)\]°])([_^])(?:\{([^{}]+)\}|(-?\d+|[A-Za-z]))/);
	for (let i = 0; i < parts.length; i += 4) {
		if (parts[i]) out.push({ text: parts[i], underline });
		if (i + 1 >= parts.length) break;
		const script = parts[i + 2] ?? parts[i + 3];
		if (script) out.push({ text: script, underline, [parts[i + 1] === '^' ? 'sup' : 'sub']: true });
	}
}

/** One paragraph or table cell as segments; `**` pairs mark the underlined words. */
function segmentsOf(text: string): TextSegment[] {
	const out: TextSegment[] = [];
	text.split(/\*\*/).forEach((chunk, i) => splitScripts(chunk, i % 2 === 1, out));
	return out;
}

/** A pipe table: a header row, a row of dashes, then the body rows. */
const TABLE =
	/^([ \t]*\|.+\|[ \t]*\n[ \t]*\|(?:[ \t]*:?-+:?[ \t]*\|)+[ \t]*(?:\n[ \t]*\|.*\|[ \t]*)*)$/m;

function parseTable(source: string): TextTable {
	const [head, , ...rows] = source.split('\n').map((line) =>
		line
			.trim()
			.slice(1, -1)
			.split('|')
			.map((cell) => segmentsOf(cleanLatex(cell.trim())))
	);
	return { head, rows };
}

/**
 * Paragraphs of segments, and tables, in order. Single newlines stay inside a paragraph (shown
 * with pre-line).
 */
export function parseText(raw: string): TextBlock[] {
	const marked = raw
		.replace(/<\/?u>/gi, '**')
		.replace(/<sup>(.*?)<\/sup>/gi, '^{$1}')
		.replace(/<sub>(.*?)<\/sub>/gi, '_{$1}');
	// The split keeps each table, so every second part is one.
	return marked.split(TABLE).flatMap((part, i): TextBlock[] =>
		i % 2
			? [parseTable(part)]
			: cleanLatex(part.replace(/^\n+|\n+$/g, ''))
					.split(/\n{2,}/)
					.map(segmentsOf)
					.filter((p) => p.length)
	);
}

/**
 * Bank text as one plain line, the way it reads on screen: no LaTeX, no `**` or `<u>`.
 * Sub- and superscripts flatten into the line ("x^2" reads "x2"), and tables are left out.
 */
export function speechText(raw: string): string {
	return parseText(raw)
		.filter((block) => Array.isArray(block))
		.map((p) => p.map((s) => s.text).join(''))
		.join(' ')
		.replace(/\s+/g, ' ')
		.trim();
}

/**
 * A stem the API cut short (`services/text.snippet`, ending in "…") as one plain line. A cut can
 * land inside `$…$`, so a `$` left open is closed before the LaTeX is cleaned.
 */
export function snippetText(raw: string): string {
	// The "…" stays outside the cleaning, so a cut-off group can't swallow it.
	const cut = raw.endsWith('…');
	const body = cut ? raw.slice(0, -1) : raw;
	const dollars = body.match(/(?<!\\)\$/g)?.length ?? 0;
	const text = speechText(dollars % 2 ? body + '$' : body);
	return cut ? `${text}…` : text;
}

/** Longest first sentence a fallback alt keeps before it is cut on a word. */
const ALT_CHARS = 150;

/**
 * Alt text for a figure with none stored: the stem's first sentence names what the figure shows
 * ("Figure: The chart below shows …"), cleaned like the visible stem.
 */
export function figureAlt(stem: string): string {
	let first = speechText(stem).split(/(?<=[.?!])\s/)[0] ?? '';
	if (!first) return 'Figure for this question';
	if (first.length > ALT_CHARS) {
		const cut = first.slice(0, ALT_CHARS);
		const space = cut.lastIndexOf(' ');
		first = `${(space > 0 ? cut.slice(0, space) : cut).trimEnd()}…`;
	}
	return `Figure: ${first}`;
}

/**
 * A passage's own title wins. Otherwise the first paragraph is its title only when it is one
 * short line wrapped in quotes (straight or curly), e.g. "The Last Leaf". Anything else stays in the body.
 */
export function passageParts(p: Passage): { title: string | null; body: string } {
	if (p.title) return { title: p.title, body: p.text };
	const [first, ...rest] = p.text.split(/\n{2,}/);
	const quoted = /^\s*["“]([^"“”\n]{1,78})["”]\s*$/.exec(first);
	if (quoted && rest.length) return { title: quoted[1].trim(), body: rest.join('\n\n') };
	return { title: null, body: p.text };
}
