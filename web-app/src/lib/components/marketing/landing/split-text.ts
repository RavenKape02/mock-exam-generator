// Splits a hero caption into word (and, for scatter, character) pieces with seeded "random" offsets,
// so the prerendered HTML and the hydrated page carry identical values on every load.
// Each piece gets its custom properties as an inline style string; ScrubHero's CSS reads them.

export type Entrance = 'drift' | 'blur' | 'scatter' | 'rise' | 'settle';

/** `gap` is the space after a word (empty after the last), so lines can still break between words. */
export type Piece = { key: string; text: string; style: string; gap?: string; chars?: Piece[] };

/** Linear congruential generator: same seed, same sequence. */
export function rng(seed: number): () => number {
	let s = seed >>> 0;
	return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
}

const r3 = (n: number) => Math.round(n * 1000) / 1000;

/** How far through --k the last word starts arriving, per entrance. */
const SPREAD: Record<Entrance, number> = {
	drift: 0.5,
	blur: 0,
	scatter: 0,
	rise: 0.55,
	settle: 0.45
};

export function splitText(text: string, seed: number, entrance: Entrance): Piece[] {
	const rand = rng(seed);
	const words = text.split(' ');
	const last = Math.max(1, words.length - 1);
	return words.map((word, i) => {
		const piece: Piece = {
			key: `${i}`,
			text: word,
			gap: i < words.length - 1 ? ' ' : '',
			style: `--th:${r3((i / last) * SPREAD[entrance] + rand() * 0.04)}`
		};
		if (entrance === 'scatter') {
			piece.chars = Array.from(word, (ch, j) => ({
				key: `${j}`,
				text: ch,
				style:
					`--th:${r3(rand() * 0.55)};--jx:${r3((rand() - 0.5) * 1.6)}em;` +
					`--jy:${r3((rand() - 0.5) * 1.2)}em;--jr:${r3((rand() - 0.5) * 60)}deg`
			}));
		}
		return piece;
	});
}
