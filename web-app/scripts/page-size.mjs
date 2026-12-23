// Prints how much JavaScript each page loads before its first paint, gzipped, and fails when a
// Learn page is over its budget, an older page grew too much since Learn came, or any page needs
// too many files. Run it after `bun run build`:
//
//   node scripts/page-size.mjs
//
// It counts what a page imports statically. Files it asks for later with import() (a lesson, a
// step type, Clerk) are not in the numbers.

import { readFileSync } from 'node:fs';
import { join, posix } from 'node:path';
import { gzipSync } from 'node:zlib';
import {
	BUILD,
	FALLBACK,
	ROUTE_PRELOAD_ID,
	fallbackRoutes,
	htmlPages,
	nodeFiles,
	readManifest
} from './build-info.mjs';

const MAX_FILES = 14;
const LEARN_BUDGET = 100 * 1024;
const LEARN_PAGES = ['app/learn', 'app/learn/play'];

/** How much a page may grow, in KB, so that Learn does not slow down the rest of the app. */
const MAX_GROWTH = 1;
/**
 * Each page's KB just before Learn. When a page grows for a good reason of its own, put its new
 * size here in the same change.
 * @type {Record<string, number>}
 */
const BEFORE = {
	'/': 113.5,
	admin: 99.2,
	'admin/bank': 101.1,
	'admin/exams/[id]': 95.9,
	'admin/pool': 101.1,
	'admin/questions/[id]': 101.4,
	'admin/questions/[id]/edit': 101.2,
	'admin/reports': 96.7,
	'admin/runs': 96.3,
	'admin/runs/[id]': 96.2,
	'admin/students': 98.1,
	'admin/students/[id]': 96.8,
	app: 106.6,
	'app/exams': 98,
	'app/exams/[id]': 111.5,
	'app/exams/[id]/results': 98.5,
	'app/exams/[id]/review': 112,
	'app/exams/new': 107.4,
	'app/progress': 105.3,
	'app/saved': 97.3,
	'app/settings': 99.4,
	'app/settings/account': 94.3,
	login: 97.3,
	privacy: 104.4,
	signup: 97.6,
	terms: 100.3
};

const manifest = readManifest();

/** @type {Map<string, number>} */
const sizes = new Map();
function gzipped(/** @type {string} */ file) {
	let size = sizes.get(file);
	if (size === undefined) {
		size = gzipSync(readFileSync(join(BUILD, file)), { level: 9 }).length;
		sizes.set(file, size);
	}
	return size;
}

/** The scripts a built page names itself, without the fallback's per-route preloads. */
function pageScripts(/** @type {string} */ page) {
	const html = readFileSync(join(BUILD, page), 'utf8').replace(
		new RegExp(`<script id="${ROUTE_PRELOAD_ID}">[^]*?</script>`),
		''
	);
	return [...html.matchAll(/"([^"\s]*_app\/immutable\/[^"\s]+\.js)"/g)].map((m) =>
		m[1].startsWith('/') ? posix.normalize(m[1].slice(1)) : posix.join(posix.dirname(page), m[1])
	);
}

/** @type {{ route: string, files: string[] }[]} */
const routes = [];
for (const page of htmlPages()) {
	const own = pageScripts(page);
	if (!own.length) continue; // not a SvelteKit page
	if (page !== FALLBACK) {
		routes.push({ route: page.replace(/(^|\/)index\.html$|\.html$/, '') || '/', files: own });
		continue;
	}
	for (const { id, nodes } of fallbackRoutes()) {
		routes.push({
			route: id.replace(/\/\([^)]+\)/g, '').slice(1),
			files: [...own, ...nodes.flatMap((node) => nodeFiles(manifest, node).js)]
		});
	}
}

/** @type {string[]} */
const problems = [];
const rows = routes
	.map(({ route, files }) => {
		const unique = [...new Set(files)];
		return { route, files: unique.length, bytes: unique.reduce((n, f) => n + gzipped(f), 0) };
	})
	.sort((a, b) => a.route.localeCompare(b.route));

console.log('   KB  since  files  page');
for (const { route, files, bytes } of rows) {
	const kb = (bytes / 1024).toFixed(1);
	const growth = Object.hasOwn(BEFORE, route) ? bytes / 1024 - BEFORE[route] : null;
	const since = growth === null ? 'new' : (growth > 0 ? '+' : '') + growth.toFixed(1);
	console.log(`${kb.padStart(5)}  ${since.padStart(5)}  ${String(files).padStart(5)}  ${route}`);
	if (files > MAX_FILES) problems.push(`${route}: ${files} script files (most ${MAX_FILES})`);
	if (growth !== null && growth > MAX_GROWTH) {
		problems.push(
			`${route}: grew ${growth.toFixed(2)} KB, from ${BEFORE[route]} (most ${MAX_GROWTH})`
		);
	}
	if (LEARN_PAGES.includes(route) && bytes > LEARN_BUDGET) {
		problems.push(`${route}: ${kb} KB of JavaScript (most ${LEARN_BUDGET / 1024})`);
	}
}

for (const route of Object.keys(BEFORE)) {
	if (!rows.some((row) => row.route === route)) problems.push(`${route}: is not in the build`);
}

if (problems.length) {
	console.error(`page-size: ${problems.length} problem(s)\n  ${problems.join('\n  ')}`);
	process.exit(1);
}
console.log('page-size: every page is within its limits');
