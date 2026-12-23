// Clears old Learn data off a device. The student layout fetches it when the device keeps some.

import { PREFIX, keysOf, learnKey, readJson, removeKey } from './learn-storage.js';

const WEEK_MS = 7 * 86_400_000;

/** When a place in a lesson was saved, or the newest answer in an outbox was given; NaN for neither. */
function savedAt(stored: unknown): number {
	const { savedAt, answers, finishes } = (stored ?? {}) as Record<string, unknown>;
	if (typeof savedAt === 'number') return savedAt;
	const items = [answers, finishes].flatMap((list) => (Array.isArray(list) ? list : []));
	return items.length ? Math.max(...items.map((item) => Date.parse(item?.at))) : NaN;
}

/**
 * Drop what is over a week old, or unreadable, for every student who used this device. Not this
 * user's own answers: those are sent now, however late.
 */
export function sweepLearnStorage(userId: string): void {
	const own = learnKey(userId, 'outbox');
	for (const key of keysOf(PREFIX)) {
		if (key !== own && !(Date.now() - savedAt(readJson(key)) <= WEEK_MS)) removeKey(key);
	}
}
