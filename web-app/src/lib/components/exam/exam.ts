// Shared data helpers for Take exam (S3) and Answer review (S6).

import { catalogLevel } from '#lib/api/catalog.svelte.js';
import { MINUTES_PER_60, SUBJECTS } from '#lib/data/mock.js';
import { questionsBySubject } from '#lib/data/questions.js';
import type {
	ExamLevel,
	ExamRecord,
	PaperQuestion,
	Passage,
	Question,
	SubjectSlug
} from '#lib/types.js';

/** One numbered question. Take exam has paper questions; review has them with their keys. */
export interface ExamItem<Q extends PaperQuestion = PaperQuestion> {
	/** Position in the whole exam, from 0 */
	index: number;
	/** Number inside its subject, from 1 (answer sheets number each subtest) */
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

/**
 * Sections in exam order. Questions that share a passage stay together.
 * A one-subject exam (`type: 'subject'`) keeps only that subject.
 */
export function buildExam(record?: Pick<ExamRecord, 'type' | 'subject'>): ExamSection<Question>[] {
	const only = record?.type === 'subject' ? record.subject : undefined;
	let index = 0;
	return questionsBySubject
		.filter((s) => !only || s.slug === only)
		.map((s) => {
			const order: Question[] = [];
			for (const q of s.questions) {
				if (order.includes(q)) continue;
				order.push(q);
				if (q.passageId) {
					order.push(
						...s.questions.filter(
							(o) => o !== q && o.passageId === q.passageId && !order.includes(o)
						)
					);
				}
			}
			const items = order.map((question, i) => ({
				index: index++,
				n: i + 1,
				subject: s.slug,
				question,
				passage: s.passages.find((p) => p.id === question.passageId) ?? null
			}));
			return {
				slug: s.slug,
				name: SUBJECTS[s.slug].name,
				short: SUBJECTS[s.slug].short,
				color: SUBJECTS[s.slug].color,
				minutes: Math.max(1, Math.round((items.length * MINUTES_PER_60) / 60)),
				items
			};
		});
}

/** "4:05" or "1:02:09" */
export function formatClock(seconds: number): string {
	const s = Math.max(0, Math.floor(seconds));
	const h = Math.floor(s / 3600);
	const m = Math.floor((s % 3600) / 60);
	const sec = String(s % 60).padStart(2, '0');
	return h ? `${h}:${String(m).padStart(2, '0')}:${sec}` : `${m}:${sec}`;
}

const LETTERS = ['A', 'B', 'C', 'D', 'E'];

/** A wrong letter that is still one of the options. */
export function wrongLetter(q: Question, seed: number): string {
	const others = q.options.map((o) => o.label).filter((l) => l !== q.key);
	return others[seed % others.length] ?? LETTERS[0];
}

/**
 * Answers the prototype pretends a student gave, so review always has some wrong and
 * unanswered questions. Same input, same answers.
 */
export function pretendAnswers(items: ExamItem<Question>[]): Record<string, string | undefined> {
	const answers: Record<string, string | undefined> = {};
	for (const item of items) {
		const i = item.index;
		if (i % 9 === 4) continue; // left blank
		answers[item.question.id] = i % 4 === 1 ? wrongLetter(item.question, i) : item.question.key;
	}
	return answers;
}

// ---------------------------------------------------------------------------
// Text: bank questions carry a little markup: underlined words (<u>…</u> or **…**), sub- and
// superscripts, and simple LaTeX between dollar signs ($\frac{1}{3}$, $x^{2}$, $44^{\circ}$).
// No math library ships: it all becomes plain text segments.
// ---------------------------------------------------------------------------

export interface TextSegment {
	text: string;
	underline?: boolean;
	sub?: boolean;
	sup?: boolean;
}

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
		// A fraction right before a term gets brackets: (4/3)x, not 4/3x.
		out += /^[\w(\\]/.test(s[afterB] ?? '') ? `(${fraction})` : fraction;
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
				.replace(/(?<!\\)\$([^$\n]+?)(?<!\\)\$/g, '$1')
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

/** Paragraphs of segments. Single newlines stay inside a paragraph (shown with pre-line). */
export function parseText(raw: string): TextSegment[][] {
	const marked = raw
		.replace(/<\/?u>/gi, '**')
		.replace(/<sup>(.*?)<\/sup>/gi, '^{$1}')
		.replace(/<sub>(.*?)<\/sub>/gi, '_{$1}');
	return cleanLatex(marked)
		.split(/\n{2,}/)
		.map((para) => {
			const out: TextSegment[] = [];
			para.split(/\*\*/).forEach((chunk, i) => splitScripts(chunk, i % 2 === 1, out));
			return out;
		})
		.filter((p) => p.length);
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
