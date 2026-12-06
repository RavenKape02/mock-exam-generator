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

// Whether the last account /me loaded in this browser was an admin. It only decides whether
// AuthGate may draw an admin page's fixed heading while it checks the session, so a student or a
// signed-out visitor does not see one; /me alone decides who may use the page.
const ADMIN_HINT = 'oplan-admin';

function storeAdminHint(admin: boolean): void {
	try {
		if (admin) localStorage.setItem(ADMIN_HINT, '1');
		else localStorage.removeItem(ADMIN_HINT);
	} catch {
		// Storage blocked: admin pages keep their plain skeleton.
	}
}

/** True when the last account signed in on this browser was an admin. */
export function lastSignedInAsAdmin(): boolean {
	try {
		return localStorage.getItem(ADMIN_HINT) === '1';
	} catch {
		return false;
	}
}

/** Forget that an admin used this browser, when they sign out. */
export function forgetAdmin(): void {
	storeAdminHint(false);
}

function useMe(me: Me): Me {
	storeAdminHint(me.role === 'admin');
	account.me = me;
	return me;
}

/** Fetch /me once; later callers share it. A failure is retried on the next call. */
export function loadMe(): Promise<Me> {
	loading ??= getMe().then(useMe, (error: unknown) => {
		loading = undefined;
		throw error;
	});
	return loading;
}

/** Use `me` from now on, for example with settings a save sent back, without another fetch. */
export function setMe(me: Me): void {
	loading = Promise.resolve(useMe(me));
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
