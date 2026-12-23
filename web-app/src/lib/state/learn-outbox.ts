// Learn answers on their way to the server. A page saves an answer here and moves on; the rules
// for keeping, sending and trying again are in learn-queue.ts. This file joins them to the API,
// localStorage and the page's own events.
//
// Loaded by the Learn pages, and by other pages only when something waits (learn-session.ts).

import { ApiError } from '#lib/api/client.js';
import { syncLearn } from '#lib/api/learn.js';
import { getClerk } from '#lib/auth/clerk.js';
import { createOutbox } from './learn-queue.js';
import { learnKey, readJson, removeKey, writeJson } from './learn-storage.js';

const outbox = createOutbox({
	read: (userId) => readJson(learnKey(userId, 'outbox')),
	write(userId, box) {
		const key = learnKey(userId, 'outbox');
		if (box.answers.length || box.finishes.length) return writeJson(key, box);
		removeKey(key);
		return true;
	},
	async send(userId, batch, options) {
		// Another tab may have logged in as someone else since this one opened: the request would go
		// out as them.
		const clerk = await getClerk();
		if (clerk.user?.id !== userId) {
			throw new ApiError(401, { code: 'unauthenticated', message: 'Log in again.', details: {} });
		}
		return syncLearn(batch, options);
	},
	later(run, ms) {
		const timer = setTimeout(run, ms);
		return () => clearTimeout(timer);
	}
});

/** Save an answer: kept on this device at once, sent 1.5 s after the last one. */
export const saveAnswer = outbox.saveAnswer;
/** Save a finished run, and send everything now. */
export const saveFinish = outbox.saveFinish;
/** Answers the server has not confirmed yet, oldest first. */
export const waitingAnswers = outbox.waitingAnswers;
/** Any answer or finish the server has not confirmed yet. */
export const isWaiting = outbox.isWaiting;
/** Send now, or join a send already running. True when nothing is left. */
export const flush = outbox.flush;
/** Send now, but wait no longer than `ms`; sending goes on. True when nothing is left. */
export const settle = outbox.settle;
/** Call `fn` after each send that leaves nothing waiting. Returns the way to stop. */
export const onSent = outbox.onSent;
/**
 * Tell `fn` whether the last send was refused for want of a log-in: now, and at each change.
 * Returns the way to stop.
 */
export const onLoggedOut = outbox.onLoggedOut;
/**
 * Tell `fn` whether answers would be lost if the page closed now: they could not be sent, and this
 * device's storage is full or blocked. Now, and at each change. Returns the way to stop.
 */
export const onAtRisk = outbox.onAtRisk;
/** What a page says then */
export const KEEP_OPEN =
	"Keep this page open until you're back online. Your last answers are not saved yet.";

/** The browser asks before it closes the page. Only then: for every other student it just closes. */
const askFirst = (event: BeforeUnloadEvent) => {
	event.preventDefault();
	event.returnValue = true; // browsers before 2024
};
outbox.onAtRisk((now) => {
	if (now) addEventListener('beforeunload', askFirst);
	else removeEventListener('beforeunload', askFirst);
});

const flushNow = () => void outbox.flush();
const flushOnHide = () => {
	// The page may never come back, and the request must outlive it.
	if (document.visibilityState === 'hidden') void outbox.flush({ keepalive: true });
};
const flushOnLeave = () => void outbox.flush({ keepalive: true });

/**
 * Send what this user has waiting and keep sending. The same user again does nothing; another
 * user closes the first one's. Pages never close it when they go.
 */
export function openOutbox(userId: string): void {
	// Adding the same listener twice adds it once.
	addEventListener('online', flushNow);
	addEventListener('pagehide', flushOnLeave);
	document.addEventListener('visibilitychange', flushOnHide);
	outbox.openOutbox(userId);
}

export function closeOutbox(): void {
	removeEventListener('online', flushNow);
	removeEventListener('pagehide', flushOnLeave);
	document.removeEventListener('visibilitychange', flushOnHide);
	outbox.closeOutbox();
}
