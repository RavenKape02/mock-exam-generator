// The prototype's sample figures live in static/figures. Real figures come from the API as a
// FigureRef: a URL on the public figures domain (Cloudflare R2) plus the stored pixel size.
// This builds the same shape for the samples, so screens handle both alike.

import { asset } from '$app/paths';
import type { FigureRef } from '#lib/types.js';

const FIGURE_SIZES: Record<string, [number, number]> = {
	'figures/upcat-math-0045.webp': [1180, 692],
	'figures/upcat-sci-0005.webp': [580, 430],
	'figures/upcat-sci-0034.webp': [750, 360]
};

// Sample paths come from JSON, so the type checker can't see they exist.
type AssetPath = Parameters<typeof asset>[0];

export function sampleFigure(path: string): FigureRef {
	const [width, height] = FIGURE_SIZES[path] ?? [800, 500];
	return { url: asset(path as AssetPath), width, height, alt: null };
}
