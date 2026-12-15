// Question figures: which copy of a figure the browser downloads, and fetching the next one early.
import type { FigureRef } from '#lib/types.js';

/**
 * The tallest a figure is drawn, in rem: on phones and tablets, and on laptops. They mirror
 * QuestionStem's max-h classes: change both.
 */
const MAX_HEIGHT = 24;
const MAX_HEIGHT_LAPTOP = 20;

/** The figure's copies and the main image as a `srcset`; undefined when there is only the main. */
export function figureSrcset(figure: FigureRef): string | undefined {
	if (!figure.variants.length) return undefined;
	return [...figure.variants, figure].map((v) => `${v.url} ${v.width}w`).join(', ');
}

/**
 * The widest the figure is drawn, as `sizes` for its srcset. It is never wider than its stored
 * width, its share of the tallest height, or the room in the question card (on phones the page,
 * card and figure padding take about 4.5rem; on laptops the answer sheet column too, 27rem).
 *
 * With a srcset the browser takes this as the picture's natural width, so it must never be less
 * than the drawn width: a wide strip would shrink. Nor more than the stored width: a small
 * picture would be blown up.
 */
export function figureSizes(figure: FigureRef): string | undefined {
	if (!figure.variants.length) return undefined;
	// Rounded up, so the width is never a hair less than the one drawn at the tallest height.
	const atHeight = (rem: number) =>
		`${Math.ceil((rem * 100 * figure.width) / figure.height) / 100}rem`;
	return (
		`(min-width: 64rem) min(${figure.width}px, ${atHeight(MAX_HEIGHT_LAPTOP)}, 100vw - 27rem), ` +
		`min(${figure.width}px, ${atHeight(MAX_HEIGHT)}, 100vw - 4.5rem)`
	);
}

/** Figures already fetched early on this visit, by main URL. */
const prefetched = new Set<string>();

/**
 * Fetch a figure before its question is opened, behind everything the page needs now. The browser
 * picks the same copy the question's own `<img>` will, so that one then comes from its cache.
 * Skipped when the student asks to save data.
 */
export function prefetchFigure(figure: FigureRef): void {
	const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
	if (connection?.saveData || prefetched.has(figure.url)) return;
	prefetched.add(figure.url);
	const image = new Image();
	image.fetchPriority = 'low';
	image.decoding = 'async';
	// A fetch that failed (offline, say) may be tried again the next time this question is near.
	image.onerror = () => prefetched.delete(figure.url);
	// `sizes` goes first: the browser picks a copy when the sources are set.
	const srcset = figureSrcset(figure);
	if (srcset) {
		image.sizes = figureSizes(figure) ?? '';
		image.srcset = srcset;
	}
	image.src = figure.url;
}
