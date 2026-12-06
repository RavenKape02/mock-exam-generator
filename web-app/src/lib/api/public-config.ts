// Public keys the app reads at runtime from GET /api/public-config, so one build works in every
// environment and no key is baked into the bundle. None of them are secrets.

import { dev } from '$app/env';
import { api } from './client.js';

export interface PublicConfig {
	/** null when the server has no Clerk key set */
	clerkPublishableKey: string | null;
	/** null when the server has no Turnstile key set */
	turnstileSiteKey: string | null;
	figuresBaseUrl: string;
}

let loading: Promise<PublicConfig> | undefined;

async function fetchConfig(): Promise<PublicConfig> {
	if (!dev) return api<PublicConfig>('public-config', { auth: false });

	// Dev: the API may not be running, or may not have the keys yet. Fill the gaps from
	// web-app/.env.local so the auth pages still work.
	const config = await api<PublicConfig>('public-config', { auth: false }).catch(() => null);
	const env = import.meta.env;
	return {
		clerkPublishableKey:
			config?.clerkPublishableKey ?? (env.VITE_CLERK_PUBLISHABLE_KEY as string | undefined) ?? null,
		turnstileSiteKey:
			config?.turnstileSiteKey ?? (env.VITE_TURNSTILE_SITE_KEY as string | undefined) ?? null,
		figuresBaseUrl: config?.figuresBaseUrl ?? ''
	};
}

/** Fetched once per page visit; later callers share the answer. A failure is retried next call. */
export function getPublicConfig(): Promise<PublicConfig> {
	loading ??= fetchConfig().catch((error: unknown) => {
		loading = undefined;
		throw error;
	});
	return loading;
}

/**
 * Cloudflare's always-pass test site key. The dev server uses it, since the real key may not
 * allow localhost; the API accepts its dummy token only outside production.
 */
const TEST_SITE_KEY = '1x00000000000000000000AA';

/** The Turnstile site key for the start-exam check (the test key on the dev server). */
export async function getTurnstileSiteKey(): Promise<string> {
	if (dev) return (import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined) || TEST_SITE_KEY;
	const { turnstileSiteKey } = await getPublicConfig();
	if (!turnstileSiteKey) throw new Error('The bot check is not set up on this server yet.');
	return turnstileSiteKey;
}
