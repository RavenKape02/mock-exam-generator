// Instant page changes. SvelteKit fetches a page's code the first time it is opened, and phones
// (no hover to preload on) feel that as a pause after the tap. Once the first page has settled,
// this fetches the code for every page in the background. The whole app is about 160 KB gzipped,
// less than one of the art images, so it is cheap to do on every visit.

import { preloadCode } from '$app/navigation';
import type { RouteId } from '$app/types';

/** Every page. svelte-check flags an id here that no longer exists; add new pages by hand. */
const PAGES: RouteId[] = [
	'/(marketing)',
	'/(auth)/login',
	'/(auth)/signup',
	'/(auth)/forgot-password',
	'/(auth)/verify-email',
	'/(student)/app',
	'/(student)/app/exams',
	'/(student)/app/exams/new',
	'/(focus)/app/exams/[id]',
	'/(student)/app/exams/[id]/results',
	'/(student)/app/exams/[id]/review',
	'/(student)/app/progress',
	'/(student)/app/settings',
	'/(admin)/admin',
	'/(admin)/admin/bank',
	'/(admin)/admin/pool',
	'/(admin)/admin/questions/[id]',
	'/(admin)/admin/questions/[id]/edit',
	'/(admin)/admin/runs',
	'/(admin)/admin/runs/[id]'
];

/** Fetch every page's code once the browser is idle. Skipped when the visitor asks to save data. */
export function preloadAllPages(): void {
	const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
	if (connection?.saveData) return;

	const run = () => void Promise.all(PAGES.map((id) => preloadCode(id).catch(() => {})));
	if ('requestIdleCallback' in window) requestIdleCallback(run, { timeout: 3000 });
	else setTimeout(run, 1500);
}
