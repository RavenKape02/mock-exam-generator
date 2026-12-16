// Small formatters and lookups shared by the admin screens.
import Sigma from '@lucide/svelte/icons/sigma';
import FlaskConical from '@lucide/svelte/icons/flask-conical';
import BookOpen from '@lucide/svelte/icons/book-open';
import Languages from '@lucide/svelte/icons/languages';
import Type from '@lucide/svelte/icons/type';
import Shapes from '@lucide/svelte/icons/shapes';
import { speechText } from '#lib/components/exam/exam.js';
import type { Component } from 'svelte';
import type { SubjectSlug } from '#lib/types.js';

const dateFormat = new Intl.DateTimeFormat('en-US', {
	month: 'short',
	day: 'numeric',
	year: 'numeric',
	timeZone: 'Asia/Manila'
});

/** "2026-10-30" or an ISO timestamp → "Oct 30, 2026", in Manila time */
export function formatDate(iso: string): string {
	return dateFormat.format(new Date(iso));
}

export function formatNumber(n: number): string {
	return n.toLocaleString('en-US');
}

/** "run-037" → "Run 037" */
export function runLabel(id: string): string {
	return `Run ${id.replace(/^run-/, '')}`;
}

/** "run-037" → 37 */
export function runNumber(id: string): number {
	return Number(id.replace(/^run-/, ''));
}

/** Question text on one line, for previews: no markup, no LaTeX, no tables. */
export function plainText(text: string): string {
	return speechText(text);
}

export const SUBJECT_ICONS: Record<SubjectSlug, Component> = {
	math: Sigma,
	science: FlaskConical,
	reading: BookOpen,
	language: Languages,
	english: Type,
	abstract: Shapes
};

/** Option letters the editor offers: questions have 2 to 5 options (some banks print an E). */
export const OPTION_LABELS = ['A', 'B', 'C', 'D', 'E'] as const;
