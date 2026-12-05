// The catalog from GET /api/catalog: levels, their subjects and topics, and the exam options.
// Loaded once per page visit and kept in memory; it only changes on a deploy or a bank load.

import type { ExamLevel, QuestionCount, SubjectSlug, Topic } from '#lib/types.js';
import { api } from './client.js';

export interface CatalogSubject {
	slug: SubjectSlug;
	name: string;
	short: string;
	/** Every question in the subject has a figure (abstract reasoning). */
	isFigureOnly: boolean;
	/** Active topics, in display order */
	topics: Topic[];
}

export interface CatalogLevel {
	slug: ExamLevel;
	name: string;
	/** A closed level is listed as "coming soon" and cannot start exams. */
	isOpen: boolean;
	/** In exam order */
	subjects: CatalogSubject[];
}

export interface Catalog {
	levels: CatalogLevel[];
	questionCounts: QuestionCount[];
	dailyLimit: number;
	minutesPerQuestion: number;
}

class CatalogState {
	/** null until loaded. Read it in markup or $derived to update when it arrives. */
	current = $state.raw<Catalog | null>(null);
}

export const catalog = new CatalogState();

let loading: Promise<Catalog> | undefined;

/** Fetch the catalog once; later callers share it. A failure is retried on the next call. */
export function loadCatalog(): Promise<Catalog> {
	loading ??= api<Catalog>('catalog', { auth: false }).then(
		(data) => (catalog.current = data),
		(error: unknown) => {
			loading = undefined;
			throw error;
		}
	);
	return loading;
}

/** One level's catalog entry, once the catalog has loaded. */
export function catalogLevel(level: ExamLevel): CatalogLevel | undefined {
	return catalog.current?.levels.find((l) => l.slug === level);
}
