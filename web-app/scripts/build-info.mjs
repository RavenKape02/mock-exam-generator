// What the build scripts (fix-head.mjs, check-build.mjs) need to know about a finished
// `vite build`: its HTML pages, which files a page's code needs, and which pages the SPA
// fallback serves. Read from SvelteKit's build output in .svelte-kit, which is internal: if a
// SvelteKit update changes it, these throw and the build fails instead of shipping a page that
// silently lost its preloads.

import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = fileURLToPath(new URL('..', import.meta.url));
export const BUILD = join(ROOT, 'build');
/** The SPA fallback the API serves for deep links (`adapter({ fallback })` in vite.config.ts). */
export const FALLBACK = '200.html';
/** The root error page: SvelteKit loads it with the root layout before it shows any page. */
export const ROOT_ERROR_NODE = 1;
/** The id of the fallback's inline script that preloads the route of the address (fix-head.mjs). */
export const ROUTE_PRELOAD_ID = 'route-preload';

const MANIFEST = join(ROOT, '.svelte-kit/output/client/.vite/manifest.json');
const APP = join(ROOT, '.svelte-kit/generated/build/client-optimized/app.js');
const nodeKey = (/** @type {number} */ i) =>
	`.svelte-kit/generated/build/client-optimized/nodes/${i}.js`;

/** Every HTML page in the build, as paths relative to it (forward slashes). */
export function htmlPages(dir = BUILD, prefix = '') {
	return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
		if (entry.name === '_app') return [];
		const relative = prefix + entry.name;
		if (entry.isDirectory()) return htmlPages(join(dir, entry.name), relative + '/');
		return entry.name.endsWith('.html') ? [relative] : [];
	});
}

/** @returns {Record<string, { file: string, imports?: string[], css?: string[] }>} */
export function readManifest() {
	if (!existsSync(MANIFEST)) throw new Error(`No Vite manifest at ${MANIFEST}`);
	return JSON.parse(readFileSync(MANIFEST, 'utf8'));
}

/**
 * The files a route node needs before it can run: its own file and everything it imports
 * statically, in load order, plus their stylesheets. Paths are relative to the build folder.
 * @param {ReturnType<typeof readManifest>} manifest
 * @param {number} node
 */
export function nodeFiles(manifest, node) {
	const key = nodeKey(node);
	if (!manifest[key]) throw new Error(`The Vite manifest has no entry for node ${node}`);
	/** @type {Set<string>} */
	const js = new Set();
	/** @type {Set<string>} */
	const css = new Set();
	const visit = (/** @type {string} */ id) => {
		const chunk = manifest[id];
		if (!chunk || js.has(chunk.file)) return;
		js.add(chunk.file);
		for (const dep of chunk.imports ?? []) visit(dep);
		for (const sheet of chunk.css ?? []) css.add(sheet);
	};
	visit(key);
	return { js: [...js], css: [...css] };
}

/**
 * Scripts that these files import statically but that are not in the list. SvelteKit leaves one out
 * of a page's preloads when it met the file through an import() first, so the browser would find it
 * only after its importer has arrived.
 * @param {ReturnType<typeof readManifest>} manifest
 * @param {Iterable<string>} files paths relative to the build folder
 */
export function missingImports(manifest, files) {
	const chunks = new Map(Object.values(manifest).map((chunk) => [chunk.file, chunk]));
	const seen = new Set(files);
	/** @type {string[]} */
	const missing = [];
	// A Set can grow while it is walked, so the imports of what is added are found too.
	for (const file of seen) {
		for (const id of chunks.get(file)?.imports ?? []) {
			const dep = manifest[id].file;
			if (seen.has(dep)) continue;
			seen.add(dep);
			missing.push(dep);
		}
	}
	return missing;
}

/**
 * The routes the SPA fallback serves: those with a parameter, which have no page of their own.
 * Each comes with a pattern for its URL path and the nodes it needs besides the root layout.
 * @returns {{ id: string, pattern: string, nodes: number[] }[]}
 */
export function fallbackRoutes() {
	const source = readFileSync(APP, 'utf8');
	const match = source.match(/export const dictionary = (\{[\s\S]*?\n\t*\});/);
	if (!match) throw new Error(`No route dictionary in ${APP}`);
	/** @type {Record<string, [number, (number | null)[]?, unknown?]>} */
	const dictionary = JSON.parse(match[1]);
	return Object.entries(dictionary)
		.filter(([id]) => id.includes('['))
		.map(([id, [leaf, layouts = []]]) => ({
			id,
			pattern: routePattern(id),
			nodes: [...layouts.filter((n) => typeof n === 'number'), leaf]
		}));
}

/** A regular expression (as source) for the URL paths of a route id such as `/(student)/app/exams/[id]`. */
function routePattern(/** @type {string} */ id) {
	const segments = id
		.split('/')
		.filter((segment) => segment && !/^\(.+\)$/.test(segment))
		.map((segment) => {
			if (/^\[\w+\]$/.test(segment)) return '[^/]+';
			if (/[[\]()]/.test(segment)) throw new Error(`Unsupported route segment in ${id}`);
			return segment.replace(/[.*+?^${}|\\]/g, '\\$&');
		});
	return `^/${segments.join('/')}/?$`;
}
