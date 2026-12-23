// Runs after `vite build` and fix-head.mjs (package.json "build") and fails the build when a
// page would load slowly or break: a file the page links to is missing, the page needs too many
// separate script files before it can show anything, a stylesheet is requested after the
// scripts, the root error page (or, in the SPA fallback, the route) is not preloaded, or the
// page does not have exactly one title for link previews. Phones on a slow network get same-site
// files in waves, one round trip apart, so the count and the order matter more than the bytes
// (vite.config.ts, fix-head.mjs).

import { existsSync, readFileSync } from 'node:fs';
import { join, posix } from 'node:path';
import {
	BUILD,
	FALLBACK,
	ROOT_ERROR_NODE,
	ROUTE_PRELOAD_ID,
	fallbackRoutes,
	htmlPages,
	missingImports,
	nodeFiles,
	readManifest
} from './build-info.mjs';

/**
 * Most script files a page may need before its first paint: its own, the root layout and error
 * page, and everything they import. Ten to twelve today; it was thirty to thirty-five before
 * vite.config.ts grouped the shared code into a few larger files.
 */
const MAX_SCRIPTS = 14;

const manifest = readManifest();
const errorNode = nodeFiles(manifest, ROOT_ERROR_NODE).js;
const routes = fallbackRoutes();
/** @type {string[]} */
const problems = [];

/** A link's target as a path inside the build, or null when it points elsewhere. */
function inBuild(/** @type {string} */ page, /** @type {string} */ href) {
	if (/^[a-z]+:|^\/\//i.test(href)) return null;
	const path = href.startsWith('/')
		? posix.normalize(href.slice(1))
		: posix.join(posix.dirname(page), href);
	return path.startsWith('_app/') ? path : null;
}

for (const page of htmlPages()) {
	const html = readFileSync(join(BUILD, page), 'utf8');
	// Every build file the page names: in links, in the start script, in the route preloads.
	// (Not image srcsets, which list several files in one attribute.)
	const files = [...html.matchAll(/"([^"\s]*_app\/immutable\/[^"\s]+)"/g)]
		.map((m) => inBuild(page, m[1]))
		.filter((path) => path !== null);
	for (const file of new Set(files)) {
		if (!existsSync(join(BUILD, file))) problems.push(`${page}: links to missing ${file}`);
	}

	// The scripts the page itself links, without the fallback's per-route preloads.
	const own = html.replace(new RegExp(`<script id="${ROUTE_PRELOAD_ID}">[^]*?</script>`), '');
	const scripts = new Set(
		[...own.matchAll(/"([^"\s]*_app\/immutable\/[^"\s]+\.js)"/g)]
			.map((m) => inBuild(page, m[1]))
			.filter((path) => path !== null)
	);
	if (!scripts.size) continue; // not a SvelteKit page

	const rels = [...html.matchAll(/<link\b[^>]*\brel="(stylesheet|modulepreload)"/g)].map(
		(m) => m[1]
	);
	if (rels.lastIndexOf('stylesheet') > rels.indexOf('modulepreload')) {
		problems.push(`${page}: a stylesheet is requested after the script preloads`);
	}
	for (const file of errorNode) {
		if (!scripts.has(file))
			problems.push(`${page}: does not preload the root error page (${file})`);
	}

	for (const file of missingImports(manifest, scripts)) {
		problems.push(`${page}: does not preload ${file}, which its scripts import`);
	}

	const titles = html.match(/property="og:title"/g)?.length ?? 0;
	if (titles !== 1) problems.push(`${page}: has ${titles} link preview titles, not one`);

	let needs = [{ id: page, nodes: /** @type {number[]} */ ([]) }];
	if (page === FALLBACK) {
		needs = routes;
		if (!html.includes(`id="${ROUTE_PRELOAD_ID}"`)) {
			problems.push(`${page}: has no route preload script`);
		}
		for (const { id, pattern } of routes) {
			if (!html.includes(JSON.stringify(pattern))) problems.push(`${page}: does not preload ${id}`);
		}
	}
	for (const { id, nodes } of needs) {
		const all = new Set(scripts);
		for (const node of nodes) for (const file of nodeFiles(manifest, node).js) all.add(file);
		if (all.size > MAX_SCRIPTS) {
			problems.push(
				`${id}: needs ${all.size} script files before it can paint (most ${MAX_SCRIPTS})`
			);
		}
	}
}

if (problems.length) {
	console.error(`check-build: ${problems.length} problem(s)\n  ${problems.join('\n  ')}`);
	process.exit(1);
}
console.log('check-build: every page passes');
