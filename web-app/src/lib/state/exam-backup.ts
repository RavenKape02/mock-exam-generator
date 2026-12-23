// The copies of exams in progress kept on this device: where they are, and dropping them. Every page
// loads this, for logging out. What a copy holds, and opening an exam from one, is only for Take exam:
// see exam-copy.ts.
//
// Plain TS on purpose (no runes): lib/api/exams.ts and the sign-out paths clear copies too.

const PREFIX = 'oplan:exam:';
export const backupKey = (examId: string) => PREFIX + examId;

/** localStorage, or null where it is missing or blocked (some private modes throw on access). */
export function store(): Storage | null {
	try {
		return typeof localStorage === 'undefined' ? null : localStorage;
	} catch {
		return null;
	}
}

export function clearBackup(examId: string): void {
	try {
		store()?.removeItem(backupKey(examId));
	} catch {
		// Blocked storage holds no copy to clear.
	}
}

/** Every exam copy kept on this device, by storage key. */
export function backupKeys(s: Storage): string[] {
	const keys: string[] = [];
	for (let i = 0; i < s.length; i++) {
		const key = s.key(i);
		if (key?.startsWith(PREFIX)) keys.push(key);
	}
	return keys;
}

/** Drop every exam copy: on an explicit sign-out or account deletion (a shared phone). */
export function clearAllBackups(): void {
	try {
		const s = store();
		if (s) for (const key of backupKeys(s)) s.removeItem(key);
	} catch {
		// Blocked storage holds no copies to clear.
	}
}
