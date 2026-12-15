// Instant page changes. SvelteKit fetches a page's code the first time it is opened, and phones
// (no hover to preload on) feel that as a pause after the tap. Once the first page has its
// content, this fetches the code for every page in the background. The whole app is about 160 KB
// gzipped, less than one of the art images, so it is cheap to do on every visit, but it would
// compete with Clerk and the page's own data on a slow phone: the landing page starts it once
// mounted, pages behind log-in once AuthGate lets them show, the log-in pages once Clerk's form
// is drawn.

import { preloadCode } from '$app/navigation';
import type { RouteId } from '$app/types';

/** Every page. svelte-check flags an id here that no longer exists; add new pages by hand. */
const PAGES: RouteId[] = [
	'/(marketing)',
	'/(auth)/login',
	'/(auth)/signup',
	'/(student)/app',
	'/(student)/app/exams',
	'/(student)/app/exams/new',
	'/(focus)/app/exams/[id]',
	'/(student)/app/exams/[id]/results',
	'/(student)/app/exams/[id]/review',
	'/(student)/app/progress',
	'/(student)/app/saved',
	'/(student)/app/settings',
	'/(admin)/admin',
	'/(admin)/admin/bank',
	'/(admin)/admin/pool',
	'/(admin)/admin/questions/[id]',
	'/(admin)/admin/questions/[id]/edit',
	'/(admin)/admin/runs',
	'/(admin)/admin/runs/[id]'
];

/** How long after the page has its content the preload waits. */
const SETTLE_MS = 3000;

let started = false;

/**
 * Fetch every page's code once the browser is idle, once per visit. Skipped when the visitor
 * asks to save data.
 */
export function preloadAllPages(): void {
	if (started) return;
	started = true;
	const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
	if (connection?.saveData) return;

	const run = () => void Promise.all(PAGES.map((id) => preloadCode(id).catch(() => {})));
	// A page with content still has its data, images and entrance motion to finish; on a slow
	// phone those take a few seconds, so wait that long before the browser's next idle moment.
	setTimeout(() => {
		if ('requestIdleCallback' in window) requestIdleCallback(run, { timeout: 3000 });
		else run();
	}, SETTLE_MS);
}
