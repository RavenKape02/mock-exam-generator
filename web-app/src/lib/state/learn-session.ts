// What every page behind log-in does for Learn: send answers left from an earlier visit, and on
// log-out send what waits before it is cleared. The outbox itself is fetched only when it is needed.
//
// Only relative imports, so scripts/check-learn.mjs can run it with a fake outbox.

import { clearLearnStorage, learnKey, readJson } from './learn-storage.js';

type Outbox = Pick<
	typeof import('./learn-outbox.js'),
	'openOutbox' | 'closeOutbox' | 'settle' | 'isWaiting'
>;
type Load = () => Promise<Outbox>;

const loadOutbox: Load = () => import('./learn-outbox.js');

/** The longest a student waits for each step of "Log out" because of Learn. */
const END_LIMIT_MS = 2000;

/** If this user has answers waiting on this device, open the outbox, which sends them. */
export function wakeOutbox(userId: string, load = loadOutbox): void {
	if (readJson(learnKey(userId, 'outbox')) === null) return;
	load().then(
		(outbox) => outbox.openOutbox(userId),
		() => {
			// Offline, or a deploy removed the file: the next page visit tries again.
		}
	);
}

/** What `work` gives, or undefined when it fails or takes over 2 s. */
const inTime = <T>(work: Promise<T>): Promise<T | void> =>
	Promise.race([
		work.catch(() => {}),
		new Promise<void>((resolve) => setTimeout(resolve, END_LIMIT_MS))
	]);

/**
 * Before logging out: send what waits. False when some answers are still only on this device, so
 * logging out would lose them. Never throws, and waits 2 s at most for each step.
 */
export async function settleLearn(userId: string, load = loadOutbox): Promise<boolean> {
	const outbox = await inTime(load());
	outbox?.openOutbox(userId);
	if (outbox) await inTime(outbox.settle());
	// Without the outbox (its file did not load) there is still what it stored.
	return outbox ? !outbox.isWaiting() : readJson(learnKey(userId, 'outbox')) === null;
}

/**
 * Finish with Learn on this device, on log-out or after deleting the account: clears everything it
 * kept for this user, sent or not, as the phone may be shared. Another student's answers stay under
 * their own key until they log in or are a week old. Never takes over 2 s and never throws.
 */
export async function endLearn(userId: string, load = loadOutbox): Promise<void> {
	const outbox = await inTime(load());
	outbox?.closeOutbox();
	clearLearnStorage(userId);
}
