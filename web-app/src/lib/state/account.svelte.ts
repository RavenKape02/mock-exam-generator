// The signed-in user for this page visit: their email from Clerk and GET /api/me from the API.
// Loaded once and shared, so the account menu, New exam and Settings make one /me call between
// them. Pages that change the user call `setMe()` (Settings) or `refreshMe()` (a new exam).

import { getMe, type Me } from '#lib/api/me.js';

class AccountState {
	/** null until loaded. Read it in markup or $derived to update when it arrives. */
	me = $state.raw<Me | null>(null);
	/** The Clerk account's primary email, set by the auth gate once Clerk has loaded. */
	email = $state<string | null>(null);
}

export const account = new AccountState();

let loading: Promise<Me> | undefined;

/** Fetch /me once; later callers share it. A failure is retried on the next call. */
export function loadMe(): Promise<Me> {
	loading ??= getMe().then(
		(me) => (account.me = me),
		(error: unknown) => {
			loading = undefined;
			throw error;
		}
	);
	return loading;
}

/** Use `me` from now on, for example with settings a save sent back, without another fetch. */
export function setMe(me: Me): void {
	account.me = me;
	loading = Promise.resolve(me);
}

/** Fetch /me again, for example after today's usage changed. */
export function refreshMe(): Promise<Me> {
	loading = undefined;
	return loadMe();
}

/** "JR" for jamie.reyes@example.com: the first letters of the email's name part. */
export function initialsOf(email: string | null): string {
	const name = email?.split('@')[0] ?? '';
	const parts = name.split(/[._+-]+/).filter(Boolean);
	const letters = parts.length > 1 ? parts[0][0] + parts[1][0] : name.slice(0, 2);
	return letters.toUpperCase() || '?';
}
