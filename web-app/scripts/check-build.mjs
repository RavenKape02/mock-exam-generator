// Runs after `vite build` (package.json "build") and fails the build when a page would load
// slowly or break: a file the page links to is missing, or the page needs too many separate
// script files before it can show anything. Phones on a slow network get same-site files in
// waves, one round trip apart, so the count matters more than the bytes (vite.config.ts).

import { existsSync, readFileSync } from 'node:fs';
import { join, posix } from 'node:path';
import {
	BUILD,
	FALLBACK,
	ROOT_ERROR_NODE,
	fallbackRoutes,
	htmlPages,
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
	const links = [...html.matchAll(/<link\b[^>]*>/g)].map(([tag]) => ({
		rel: tag.match(/\brel="([^"]+)"/)?.[1] ?? '',
		href: tag.match(/\bhref="([^"]+)"/)?.[1] ?? ''
	}));
	const imports = [...html.matchAll(/\bimport\("([^"]+)"\)/g)].map((m) => m[1]);
	const files = [...links.map((link) => link.href), ...imports]
		.map((href) => inBuild(page, href))
		.filter((path) => path !== null);
	for (const file of files) {
		if (!existsSync(join(BUILD, file))) problems.push(`${page}: links to missing ${file}`);
	}

	const scripts = new Set(files.filter((file) => file.endsWith('.js')));
	if (!scripts.size) continue; // not a SvelteKit page
	for (const file of errorNode) scripts.add(file);
	const needs = page === FALLBACK ? routes : [{ id: page, nodes: [] }];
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
