// Prerendered into the build as clerk-scripts.json: the paths of Clerk's pinned scripts, which the
// API reads to preload them in the pages that load Clerk (api/src/oplan_api/static.py).
import { json } from '@sveltejs/kit';
import { CLERK_JS_PATH, CLERK_UI_PATH } from '#lib/auth/clerk-scripts.js';

export const prerender = true;

export function GET() {
	return json({ clerkJs: CLERK_JS_PATH, clerkUi: CLERK_UI_PATH });
}
