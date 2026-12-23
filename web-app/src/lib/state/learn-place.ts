// Where a student is in a half-done lesson, kept on this device for a week so the lesson opens
// where they left it.

import type { LessonId, LessonPlace } from '#lib/learn/types.js';
import { learnKey, readJson, removeKey, writeJson } from './learn-storage.js';

const WEEK_MS = 7 * 86_400_000;

const placeKey = (userId: string, id: LessonId) => learnKey(userId, `place:${id}`);

const isObject = (x: unknown): x is Record<string, unknown> =>
	typeof x === 'object' && x !== null && !Array.isArray(x);

const isValue = (x: unknown) =>
	typeof x === 'number' ||
	typeof x === 'string' ||
	(Array.isArray(x) && x.every((group) => group === null || typeof group === 'number'));

/** `order` is the lesson's steps as it is today; "Again" cards repeat some of them. */
function isPlace(x: unknown, order: string[]): x is LessonPlace {
	if (!isObject(x) || x.v !== 1 || typeof x.savedAt !== 'number') return false;
	const { order: kept, at, done } = x;
	if (!Array.isArray(kept) || !isObject(done)) return false;
	return (
		// The lesson may have changed since: a step taken out, or a new one the place would skip.
		kept.every((id) => order.includes(id)) &&
		order.every((id) => kept.includes(id)) &&
		Number.isInteger(at) &&
		(at as number) >= 0 &&
		(at as number) < kept.length &&
		Object.entries(done).every(
			([position, entry]) =>
				Number(position) < kept.length &&
				isObject(entry) &&
				typeof entry.right === 'boolean' &&
				isValue(entry.value)
		)
	);
}

/** The saved place; null when there is none, it is over a week old, or the lesson has changed. */
export function readPlace(userId: string, id: LessonId, order: string[]): LessonPlace | null {
	const key = placeKey(userId, id);
	const place = readJson(key);
	if (place === null) return null;
	if (isPlace(place, order) && Date.now() - place.savedAt <= WEEK_MS) return place;
	removeKey(key);
	return null;
}

/** With storage full or blocked the lesson goes on, but starts over next time. */
export function writePlace(userId: string, id: LessonId, place: LessonPlace): void {
	writeJson(placeKey(userId, id), place);
}

export function clearPlace(userId: string, id: LessonId): void {
	removeKey(placeKey(userId, id));
}
