// Learn's corner of localStorage: answers waiting to be sent and the place in a half-done lesson.
// Every read and write is guarded, because some private modes throw on any access and a full
// device throws on write. The key prefix is written here and nowhere else, so clearing it on
// log-out can miss nothing.
//
// Tiny and imported by every page behind log-in, so it imports nothing.

export const PREFIX = 'oplan:learn:';

/** Keys carry the user, so two students sharing a phone never see each other's answers. */
export function learnKey(userId: string, rest: string): string {
	return `${PREFIX}${userId}:${rest}`;
}

/** The stored value; null when there is none, it is not JSON, or storage is blocked. */
export function readJson(key: string): unknown {
	try {
		return JSON.parse(localStorage.getItem(key) ?? 'null');
	} catch {
		return null;
	}
}

/** False when storage is full or blocked. */
export function writeJson(key: string, value: unknown): boolean {
	try {
		localStorage.setItem(key, JSON.stringify(value));
		return true;
	} catch {
		return false;
	}
}

export function removeKey(key: string): void {
	try {
		localStorage.removeItem(key);
	} catch {
		// Blocked storage holds nothing to remove.
	}
}

/** The keys on this device that start with `prefix`; none when storage is blocked. */
export function keysOf(prefix: string): string[] {
	try {
		return Object.keys(localStorage).filter((key) => key.startsWith(prefix));
	} catch {
		return [];
	}
}

/** Does this device keep anything of Learn, for any student? */
export const hasLearnKeys = (): boolean => keysOf(PREFIX).length > 0;

/** Drop everything Learn kept for this user on this device: on log-out or account deletion. */
export function clearLearnStorage(userId: string): void {
	for (const key of keysOf(learnKey(userId, ''))) removeKey(key);
}
