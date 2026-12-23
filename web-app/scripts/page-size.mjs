// Prints how much JavaScript each page loads before its first paint, gzipped, and fails when a
// Learn page is over its budget or any page needs too many files. Run it after `bun run build`:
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

console.log('   KB  files  page');
for (const { route, files, bytes } of rows) {
	const kb = (bytes / 1024).toFixed(1);
	console.log(`${kb.padStart(5)}  ${String(files).padStart(5)}  ${route}`);
	if (files > MAX_FILES) problems.push(`${route}: ${files} script files (most ${MAX_FILES})`);
	if (LEARN_PAGES.includes(route) && bytes > LEARN_BUDGET) {
		problems.push(`${route}: ${kb} KB of JavaScript (most ${LEARN_BUDGET / 1024})`);
	}
}

if (problems.length) {
	console.error(`page-size: ${problems.length} problem(s)\n  ${problems.join('\n  ')}`);
	process.exit(1);
}
console.log('page-size: every page is within its limits');
