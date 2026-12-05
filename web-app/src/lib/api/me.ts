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
	isTestAccount: boolean;
	settings: UserSettings;
	usage: Usage;
	/** Finished exams only */
	examCount: number;
}

export function getMe(signal?: AbortSignal): Promise<Me> {
	return api<Me>('me', { signal });
}
