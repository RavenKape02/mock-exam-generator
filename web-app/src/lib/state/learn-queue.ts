// The rules of the Learn outbox: answers are written to this device first, then sent in the
// background, and stay until the server has confirmed each one. Sending twice is safe (every
// answer has its own id), so when in doubt it sends again.
//
// The store, the clock and the request are passed in, and #lib is imported for types only, so
// scripts/check-learn.mjs can run these rules with fakes. learn-outbox.ts is the real one.

import type { LearnAnswer, LearnFinish, SyncResult } from '#lib/api/learn.js';

export interface Batch {
	answers: LearnAnswer[];
	finishes: LearnFinish[];
}

export interface OutboxDeps {
	/** What is stored for this user, whatever it is */
	read(userId: string): unknown;
	/** Store it, or remove the entry when it is empty. False when storage refused. */
	write(userId: string, box: Batch & { v: 1 }): boolean;
	/** Fails with an ApiError (`status`, `code`), or anything else when it could not be sent */
	send(userId: string, batch: Batch, options: { keepalive: boolean }): Promise<SyncResult>;
	/** Like setTimeout; returns the way to cancel */
	later(run: () => void, ms: number): () => void;
}

/** A short wait, so quick answers go out together */
const SEND_AFTER_MS = 1500;
const RETRY_AFTER_MS = [10_000, 30_000, 60_000];
const MAX_ANSWERS = 50;
const MAX_FINISHES = 20;

const isItem = (x: unknown): x is { id: string; at: string } => {
	const item = x as { id?: unknown; at?: unknown } | null;
	return typeof item?.id === 'string' && typeof item.at === 'string';
};

function parse(stored: unknown): Batch {
	const box = stored as { v?: unknown; answers?: unknown; finishes?: unknown } | null;
	if (box?.v !== 1) return { answers: [], finishes: [] };
	const list = (x: unknown) => (Array.isArray(x) ? x.filter(isItem) : []);
	return {
		answers: list(box.answers) as LearnAnswer[],
		finishes: list(box.finishes) as LearnFinish[]
	};
}

const sizeOf = (batch: Batch) => batch.answers.length + batch.finishes.length;

/** The oldest that fit in one request. A finish waits until every answer before it is in. */
function nextBatch({ answers, finishes }: Batch): Batch {
	const later = answers.slice(MAX_ANSWERS);
	return {
		answers: answers.slice(0, MAX_ANSWERS),
		finishes: finishes
			.filter((finish) => later.every((answer) => answer.at > finish.at))
			.slice(0, MAX_FINISHES)
	};
}

/** One user's waiting answers, until it is closed. */
function createBox(
	userId: string,
	deps: OutboxDeps,
	on: { sent: () => void; loggedOut: (loggedOut: boolean) => void }
) {
	/** What storage refused to keep: it lives as long as the page does. */
	let kept: Batch = { answers: [], finishes: [] };
	/** Confirmed ids. Storage may refuse to forget them, and another copy may still hold them. */
	const gone = new Set<string>();
	let closed = false;
	let sending: Promise<boolean> | null = null;
	let leaving = false;
	let failures = 0;
	let timer: { cancel: () => void; retry: boolean } | null = null;
	/** Not from a closed box: a late reply is about whoever was logged in before. */
	const tellLoggedOut = (loggedOut: boolean) => {
		if (!closed) on.loggedOut(loggedOut);
	};

	function merge<T extends { id: string }>(stored: T[], memory: T[]): T[] {
		const ids = new Set(stored.map((item) => item.id));
		return [...stored, ...memory.filter((item) => !ids.has(item.id))].filter(
			(item) => !gone.has(item.id)
		);
	}
	/** Read again every time: another tab may have added or sent some. */
	function waiting(): Batch {
		const stored = parse(deps.read(userId));
		return {
			answers: merge(stored.answers, kept.answers),
			finishes: merge(stored.finishes, kept.finishes)
		};
	}
	function store(next: Batch) {
		kept = deps.write(userId, { v: 1, ...next }) ? { answers: [], finishes: [] } : next;
	}
	function drop(ids: string[]) {
		for (const id of ids) gone.add(id);
		store(waiting());
	}

	function cancelTimer() {
		timer?.cancel();
		timer = null;
	}
	function sendIn(ms: number, retry: boolean) {
		cancelTimer();
		const cancel = deps.later(() => {
			timer = null;
			void flush();
		}, ms);
		timer = { cancel, retry };
	}

	/** Send one batch; false when the rest has to wait. */
	async function sendBatch(batch: Batch): Promise<boolean> {
		const all = [...batch.answers, ...batch.finishes].map((item) => item.id);
		try {
			const result = await deps.send(userId, batch, { keepalive: leaving });
			tellLoggedOut(false);
			const settled = [...result.saved, ...result.rejected.map((item) => item.id)];
			// A reply that names none of them would be sent again at once, without end.
			if (!settled.some((id) => all.includes(id))) return tryLater();
			failures = 0;
			drop(settled);
			return true;
		} catch (error) {
			const { status, code } = (error ?? {}) as { status?: number; code?: string };
			tellLoggedOut(status === 401);
			if (status === 404 && code === 'no_account') {
				// The account was deleted, so there is nowhere to send these.
				drop([...waiting().answers, ...waiting().finishes].map((item) => item.id));
				close();
				return false;
			}
			if (status !== 422) return tryLater();
			if (all.length === 1) {
				drop(all);
				return true;
			}
			// One bad item fails the whole batch: find it by sending each on its own.
			const singles: Batch[] = [
				...batch.answers.map((answer) => ({ answers: [answer], finishes: [] })),
				...batch.finishes.map((finish) => ({ answers: [], finishes: [finish] }))
			];
			for (const single of singles) {
				if (closed || !(await sendBatch(single))) return false;
			}
			return true;
		}
	}
	function tryLater(): false {
		const wait = RETRY_AFTER_MS[Math.min(failures, RETRY_AFTER_MS.length - 1)];
		failures++;
		if (!closed) sendIn(wait, true);
		return false;
	}

	async function sendAll(): Promise<boolean> {
		try {
			while (!closed) {
				if (!(await sendBatch(nextBatch(waiting())))) break;
				if (!isWaiting()) {
					if (!closed) on.sent();
					return true;
				}
			}
			return !isWaiting();
		} finally {
			sending = null;
			leaving = false;
		}
	}
	function flush(keepalive = false): Promise<boolean> {
		if (closed || !isWaiting()) return Promise.resolve(!isWaiting());
		// Also for the batches after the one on its way.
		leaving ||= keepalive;
		if (!sending) {
			cancelTimer();
			sending = sendAll();
		}
		return sending;
	}

	function isWaiting(): boolean {
		return sizeOf(waiting()) > 0;
	}
	function close() {
		closed = true;
		cancelTimer();
		kept = { answers: [], finishes: [] };
	}
	/** False when it is already waiting or sent. */
	function add(kind: keyof Batch, item: LearnAnswer | LearnFinish): boolean {
		const now = waiting();
		if (closed || gone.has(item.id) || now[kind].some(({ id }) => id === item.id)) return false;
		store({ ...now, [kind]: [...now[kind], item] });
		return true;
	}

	return {
		userId,
		waiting,
		isWaiting,
		flush,
		close,
		saveAnswer(answer: LearnAnswer) {
			// While it waits to try again, a new answer waits with the rest.
			if (add('answers', answer) && !sending && !timer?.retry) sendIn(SEND_AFTER_MS, false);
		},
		saveFinish(finish: LearnFinish) {
			if (add('finishes', finish)) void flush();
		}
	};
}

/** The outbox of whoever is logged in: one user's at a time. */
export function createOutbox(deps: OutboxDeps) {
	let box: ReturnType<typeof createBox> | null = null;
	let loggedOut = false;
	const sentListeners = new Set<() => void>();
	const logInListeners = new Set<(loggedOut: boolean) => void>();

	const isWaiting = () => box?.isWaiting() ?? false;
	const flush = ({ keepalive = false } = {}) => box?.flush(keepalive) ?? Promise.resolve(true);
	function setLoggedOut(now: boolean) {
		if (now === loggedOut) return;
		loggedOut = now;
		for (const listener of logInListeners) listener(now);
	}

	return {
		openOutbox(userId: string): void {
			if (box?.userId === userId) return;
			box?.close();
			setLoggedOut(false);
			box = createBox(userId, deps, {
				sent: () => sentListeners.forEach((listener) => listener()),
				loggedOut: setLoggedOut
			});
			void flush();
		},
		closeOutbox(): void {
			box?.close();
			box = null;
			setLoggedOut(false);
		},
		saveAnswer: (answer: LearnAnswer): void => box?.saveAnswer(answer),
		saveFinish: (finish: LearnFinish): void => box?.saveFinish(finish),
		waitingAnswers: (): LearnAnswer[] => box?.waiting().answers ?? [],
		isWaiting,
		flush,
		settle(ms = 2000): Promise<boolean> {
			if (!isWaiting()) return Promise.resolve(true);
			return new Promise((resolve) => {
				const cancel = deps.later(() => resolve(!isWaiting()), ms);
				void flush().then((empty) => {
					cancel();
					resolve(empty);
				});
			});
		},
		onSent(fn: () => void): () => void {
			sentListeners.add(fn);
			return () => sentListeners.delete(fn);
		},
		onLoggedOut(fn: (loggedOut: boolean) => void): () => void {
			logInListeners.add(fn);
			fn(loggedOut);
			return () => logInListeners.delete(fn);
		}
	};
}
