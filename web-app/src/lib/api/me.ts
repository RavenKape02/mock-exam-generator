// The signed-in user as GET /api/me describes them. No name or email: Clerk keeps those.

import type { QuestionCount, Usage } from '#lib/types.js';
import { api } from './client.js';

export type Role = 'student' | 'admin';

export interface UserSettings {
	defaultCount: QuestionCount;
	timerOnByDefault: boolean;
}

export interface Me {
	/** Shows or hides admin links. The server still checks admin access on every admin call. */
	role: Role;
	/** A study account: the API refuses to delete it, so Settings gives an email address instead. */
	isTestAccount: boolean;
	settings: UserSettings;
	usage: Usage;
	/** Finished exams only */
	examCount: number;
}

export function getMe(signal?: AbortSignal): Promise<Me> {
	return api<Me>('me', { signal });
}

/** Change one or both settings; the answer is the settings as saved. */
export function updateSettings(changes: Partial<UserSettings>): Promise<UserSettings> {
	return api<UserSettings>('me/settings', { method: 'PATCH', body: changes });
}

/**
 * Delete the account here and at Clerk. Nothing is deleted if Clerk fails (502 `clerk_failed`),
 * so the student can try again. A study account is always refused (403 `study_account`).
 */
export function deleteAccount(): Promise<void> {
	return api<void>('me', { method: 'DELETE', body: { confirm: 'DELETE' } });
}
