// A copy of an exam in progress, kept on this device in localStorage, so answers shaded while
// the connection is down survive a reload, a killed tab or a closed browser. The server copy is
// still the one that counts: startingPoint() is the only place the two are merged, and it never
// lets an old copy here overwrite newer saves from another tab or device.
//
// Plain TS on purpose (no runes): Take exam writes it on every change, and lib/api/exams.ts and
// the sign-out paths clear it.

import type { Paper, Progress } from '#lib/api/taking.js';

const PREFIX = 'oplan:exam:';
const WEEK_MS = 7 * 86_400_000;

export interface ExamBackup {
	v: 1;
	/** The writer tab id of the page that wrote it (TakeExam's `tab`) */
	tab: string;
	/** The `progressRev` that page loaded */
	baseRev: number;
	/** Changes the server has not confirmed yet */
	dirty: boolean;
	/** The clock reached 0, so the answers are locked */
	timeUp: boolean;
	/** Date.now() when written; only the 7-day sweep reads it, never the merge */
	savedAt: number;
	progress: Progress;
}

/** Where an opened exam starts: the server's progress, or this device's copy of it. */
export interface StartingPoint {
	progress: Progress;
	timeUp: boolean;
	/** The device copy had changes the server never confirmed, so they must be sent */
	restored: boolean;
}

/** localStorage, or null where it is missing or blocked (some private modes throw on access). */
function store(): Storage | null {
	try {
		return typeof localStorage === 'undefined' ? null : localStorage;
	} catch {
		return null;
	}
}

const isObject = (x: unknown): x is Record<string, unknown> =>
	typeof x === 'object' && x !== null && !Array.isArray(x);
const isStrings = (x: unknown): x is string[] =>
	Array.isArray(x) && x.every((s) => typeof s === 'string');

function isProgress(x: unknown): x is Progress {
	return (
		isObject(x) &&
		isObject(x.answers) &&
		Object.values(x.answers).every((a) => typeof a === 'string') &&
		isStrings(x.flags) &&
		Number.isInteger(x.current) &&
		isStrings(x.startedSubjects) &&
		typeof x.timerOn === 'boolean' &&
		(x.msLeft === null || (typeof x.msLeft === 'number' && Number.isFinite(x.msLeft)))
	);
}

function isBackup(x: unknown): x is ExamBackup {
	return (
		isObject(x) &&
		x.v === 1 &&
		typeof x.tab === 'string' &&
		Number.isInteger(x.baseRev) &&
		typeof x.dirty === 'boolean' &&
		typeof x.timeUp === 'boolean' &&
		typeof x.savedAt === 'number' &&
		isProgress(x.progress)
	);
}

function parse(raw: string | null): ExamBackup | null {
	if (raw === null) return null;
	try {
		const value: unknown = JSON.parse(raw);
		return isBackup(value) ? value : null;
	} catch {
		return null;
	}
}

/** This device's copy of an exam; null when there is none, or it is unreadable or an old format. */
export function readBackup(examId: string): ExamBackup | null {
	try {
		return parse(store()?.getItem(PREFIX + examId) ?? null);
	} catch {
		return null;
	}
}

/** Keep a copy. False when storage is full or blocked, so the page can say answers aren't kept. */
export function writeBackup(examId: string, backup: ExamBackup): boolean {
	const s = store();
	if (!s) return false;
	try {
		s.setItem(PREFIX + examId, JSON.stringify(backup));
		return true;
	} catch {
		return false;
	}
}

export function clearBackup(examId: string): void {
	try {
		store()?.removeItem(PREFIX + examId);
	} catch {
		// Blocked storage holds no copy to clear.
	}
}

/** Every exam copy kept on this device, by storage key. */
function backupKeys(s: Storage): string[] {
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

/** Drop copies not written for a while (an exam left on a shared phone), and unreadable ones. */
export function sweepBackups(maxAgeMs = WEEK_MS): void {
	try {
		const s = store();
		if (!s) return;
		const now = Date.now();
		for (const key of backupKeys(s)) {
			const backup = parse(s.getItem(key));
			if (!backup || now - backup.savedAt > maxAgeMs) s.removeItem(key);
		}
	} catch {
		// Blocked storage: nothing was kept.
	}
}

/** The smaller of two clock readings, where null means "no reading". */
function minNullable(a: number | null, b: number | null): number | null {
	if (a === null) return b;
	if (b === null) return a;
	return Math.min(a, b);
}

/**
 * Where an opened exam starts, from the server's paper and this device's copy (if any).
 *
 * The copy wins only when it is on the same line as the server copy: nobody saved since the page
 * that wrote it loaded (`baseRev`), or the last server save came from that same page (`tab`).
 * That page writes its copy before every send, so the copy is at least as new as the server's.
 * Otherwise another tab or device saved later: the server wins, as the `progress_stale` rules
 * already decide, and the copy is cleared. Device clocks never decide the order.
 */
export function startingPoint(paper: Paper, backup: ExamBackup | null): StartingPoint {
	const server: StartingPoint = { progress: paper.progress, timeUp: false, restored: false };
	if (!backup) return server;
	const sameLine = backup.tab === paper.progressTab || backup.baseRev === paper.progressRev;
	if (!sameLine) {
		clearBackup(paper.record.id);
		return server;
	}
	// The clock never gains time from a merge, and a copy kept at time up has none left: the page
	// opens locked and submits it again (a time-up submit that never got through, say offline).
	const timeUp = backup.timeUp && backup.progress.timerOn;
	const progress: Progress = {
		...backup.progress,
		msLeft: timeUp ? 0 : minNullable(backup.progress.msLeft, paper.progress.msLeft)
	};
	return { progress, timeUp, restored: backup.dirty };
}
