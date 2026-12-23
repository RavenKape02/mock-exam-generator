// Instant page changes. SvelteKit fetches a page's code the first time it is opened, and phones
// (no hover to preload on) feel that as a pause after the tap. Once the first page has its
// content, this fetches the code for every page in the background. The whole app is about 160 KB
// gzipped, less than one of the art images, so it is cheap to do on every visit, but it would
// compete with Clerk and the page's own data on a slow phone: the landing page starts it once
// mounted, pages behind log-in once AuthGate lets them show, the log-in pages once Clerk's form
// is drawn.

import { preloadCode } from '$app/navigation';
import type { RouteId } from '$app/types';
import { account, lastSignedInAsAdmin } from '#lib/state/account.svelte.js';

// svelte-check flags an id in these lists that no longer exists; add new pages by hand.

/** Every page a student or a visitor can open. */
const STUDENT_PAGES: RouteId[] = [
	'/(marketing)',
	'/(auth)/login',
	'/(auth)/signup',
	'/(legal)/privacy',
	'/(legal)/terms',
	'/(student)/app',
	'/(student)/app/learn',
	'/(focus)/app/learn/play',
	'/(student)/app/exams',
	'/(student)/app/exams/new',
	'/(focus)/app/exams/[id]',
	'/(student)/app/exams/[id]/results',
	'/(student)/app/exams/[id]/review',
	'/(student)/app/progress',
	'/(student)/app/saved',
	'/(student)/app/settings',
	'/(student)/app/settings/account'
];

/** The admin pages. Only an admin's browser fetches their code. */
const ADMIN_PAGES: RouteId[] = [
	'/(admin)/admin',
	'/(admin)/admin/bank',
	'/(admin)/admin/pool',
	'/(admin)/admin/questions/[id]',
	'/(admin)/admin/questions/[id]/edit',
	'/(admin)/admin/reports',
	'/(admin)/admin/runs',
	'/(admin)/admin/runs/[id]',
	'/(admin)/admin/students',
	'/(admin)/admin/students/[id]',
	'/(admin)/admin/exams/[id]'
];

/** How long after the page has its content the preload waits. */
const SETTLE_MS = 3000;

let started = false;

/**
 * Fetch every page's code once the browser is idle, once per visit: the admin pages only for an
 * admin. Skipped when the visitor asks to save data.
 */
export function preloadAllPages(): void {
	if (started) return;
	started = true;
	const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
	if (connection?.saveData) return;

	const run = () => void preloadPages();
	// A page with content still has its data, images and entrance motion to finish; on a slow
	// phone those take a few seconds, so wait that long before the browser's next idle moment.
	setTimeout(() => {
		if ('requestIdleCallback' in window) requestIdleCallback(run, { timeout: 3000 });
		else run();
	}, SETTLE_MS);
}

/**
 * Which pages is decided when this runs, not when it is scheduled: by then a page behind log-in
 * has its /me. A student never gets the admin code; an admin on the landing page gets it through
 * the hint their last visit left.
 */
function preloadPages(): Promise<unknown> {
	const admin = account.me?.role === 'admin' || lastSignedInAsAdmin();
	const pages = admin ? [...STUDENT_PAGES, ...ADMIN_PAGES] : STUDENT_PAGES;
	return Promise.all(pages.map((id) => preloadCode(id).catch(() => {})));
}
