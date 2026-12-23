// What every page behind log-in does for Learn: send answers left from an earlier visit, and on
// log-out send them before they are cleared. The outbox itself is fetched only when it is needed.
//
// Only relative imports, so scripts/check-learn.mjs can run it with a fake outbox.

import { clearLearnStorage, learnKey, readJson } from './learn-storage.js';

type Outbox = Pick<typeof import('./learn-outbox.js'), 'openOutbox' | 'closeOutbox' | 'settle'>;

/** The longest a student waits for "Log out" to finish because of Learn. */
const END_LIMIT_MS = 2000;

/** If this user has answers waiting on this device, open the outbox, which sends them. */
export function wakeOutbox(
	userId: string,
	load: () => Promise<Outbox> = () => import('./learn-outbox.js')
): void {
	if (readJson(learnKey(userId, 'outbox')) === null) return;
	load().then(
		(outbox) => outbox.openOutbox(userId),
		() => {
			// Offline, or a deploy removed the file: the next page visit tries again.
		}
	);
}

/**
 * Finish with Learn on this device, before logging out (`send`) or after deleting the account.
 * Sends what waits, then clears everything Learn kept here, sent or not: the phone may be shared.
 * Never takes over 2 s and never throws.
 */
export async function endLearn(
	userId: string | null,
	send: boolean,
	load: () => Promise<Outbox> = () => import('./learn-outbox.js')
): Promise<void> {
	let outbox: Outbox | undefined;
	let over = false;
	const finish = async () => {
		const loaded = await load();
		if (over) return;
		outbox = loaded;
		if (!send || !userId) return;
		outbox.openOutbox(userId);
		await outbox.settle(END_LIMIT_MS);
	};
	let timer: ReturnType<typeof setTimeout> | undefined;
	try {
		await Promise.race([
			finish(),
			new Promise((resolve) => {
				timer = setTimeout(resolve, END_LIMIT_MS);
			})
		]);
	} catch {
		// The outbox could not be fetched, so nothing can be sent.
	}
	over = true;
	clearTimeout(timer);
	outbox?.closeOutbox();
	clearLearnStorage();
}
