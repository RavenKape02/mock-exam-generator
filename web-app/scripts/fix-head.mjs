// Runs after `vite build` (package.json "build") and rewrites the <head> of every page so the
// browser asks for what the first paint waits on as early as it can:
//
// 1. Stylesheets come before the script preloads. The server answers a connection's requests in
//    order, so CSS listed last arrived in the last wave, after thirty-odd scripts.
// 2. The root error page and its imports are preloaded. SvelteKit loads it with the root layout
//    before it shows any page, and without a preload it was one more round trip at the end.
//    So is any other script the page imports that SvelteKit left out of its preloads.
// 3. The SPA fallback (200.html, which the API serves for deep links such as an exam's results)
//    has no route of its own, so it only preloads the root layout. A small inline script now
//    preloads the code of the route the address points to, instead of SvelteKit finding out
//    after the root layout has run.
// 4. The pages behind log-in are built without their content, so they have no title for a link
//    preview to show (public pages get theirs from SocialMeta.svelte). They get the app's.
//
// Running it twice changes nothing. check-build.mjs checks the result.

import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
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

const STYLESHEET = /^([ \t]*)<link\b[^>]*\brel="stylesheet"[^>]*>[ \t]*\r?\n/gm;
const MODULEPRELOAD = /^([ \t]*)<link\b[^>]*\brel="modulepreload"[^>]*>[ \t]*\r?\n/gm;
const CARD = /^([ \t]*)<meta name="twitter:card"[^>]*>[ \t]*\r?\n/gm;
const SHELL_TITLE = '<meta property="og:title" content="Oplan Aral: free entrance mock exams" />';
const START = /<link href="([^"]*)_app\/immutable\/entry\/start\.[^"]+\.js" rel="modulepreload">/;

const manifest = readManifest();
const errorNode = nodeFiles(manifest, ROOT_ERROR_NODE);

/** 1. Every stylesheet link moved, in order, to just before the first script preload. */
function stylesheetsFirst(/** @type {string} */ html) {
	const first = html.search(MODULEPRELOAD);
	if (first < 0) return html;
	const sheets = [...html.matchAll(STYLESHEET)].filter((m) => (m.index ?? 0) > first);
	if (!sheets.length) return html;
	const rest = html.replace(STYLESHEET, (tag, _indent, offset) => (offset > first ? '' : tag));
	const at = rest.search(MODULEPRELOAD);
	return rest.slice(0, at) + sheets.map((m) => m[0]).join('') + rest.slice(at);
}

/** Links in the page's style (`prefix` is how its own links reach the build folder). */
const moduleLink = (/** @type {string} */ prefix, /** @type {string} */ file) =>
	`<link href="${prefix}${file}" rel="modulepreload">`;
const styleLink = (/** @type {string} */ prefix, /** @type {string} */ file) =>
	`<link href="${prefix}${file}" rel="stylesheet">`;

/** 2. The root error page's scripts and styles, where the page does not link them yet. */
function preloadErrorNode(/** @type {string} */ html, /** @type {string} */ prefix) {
	const missing = (/** @type {string} */ file) => !html.includes(`"${prefix}${file}"`);
	const scripts = errorNode.js.filter(missing).map((file) => moduleLink(prefix, file));
	const sheets = errorNode.css.filter(missing).map((file) => styleLink(prefix, file));
	if (sheets.length) html = insertBefore(html, MODULEPRELOAD, sheets);
	if (scripts.length) html = insertAfterLast(html, MODULEPRELOAD, scripts);
	return html;
}

/** 2. The scripts that the page's own scripts import, where it does not link them yet. */
function preloadImports(/** @type {string} */ html, /** @type {string} */ prefix) {
	const links = [...html.matchAll(/<link href="([^"]+\.js)" rel="modulepreload">/g)];
	const linked = links.map((m) => m[1].slice(prefix.length));
	const tags = missingImports(manifest, linked).map((file) => moduleLink(prefix, file));
	return tags.length ? insertAfterLast(html, MODULEPRELOAD, tags) : html;
}

/** 3. The fallback's script that preloads the route the address points to. */
function routePreloadScript(/** @type {string} */ html, /** @type {string} */ prefix) {
	if (html.includes(`id="${ROUTE_PRELOAD_ID}"`)) return html;
	const linked = (/** @type {string} */ file) => html.includes(`"${prefix}${file}"`);
	const table = fallbackRoutes().map(({ pattern, nodes }) => {
		const files = nodes.map((node) => nodeFiles(manifest, node));
		const js = [...new Set(files.flatMap((f) => f.js))].filter((file) => !linked(file));
		const css = [...new Set(files.flatMap((f) => f.css))].filter((file) => !linked(file));
		return [pattern, js.map((file) => prefix + file), css.map((file) => prefix + file)];
	});
	const script = `<script id="${ROUTE_PRELOAD_ID}">
			// Preload the code of the page this address shows (scripts/fix-head.mjs).
			{
				const routes = ${JSON.stringify(table)};
				const route = routes.find(([pattern]) => new RegExp(pattern).test(location.pathname));
				const add = (rel, href) => {
					const link = document.createElement('link');
					link.rel = rel;
					if (rel === 'preload') link.as = 'style';
					link.href = href;
					document.head.append(link);
				};
				if (route) {
					for (const href of route[1]) add('modulepreload', href);
					for (const href of route[2]) add('preload', href);
				}
			}
		</script>`;
	return insertAfterLast(html, MODULEPRELOAD, [script]);
}

/** 4. A link preview title, where the page has none of its own. */
function previewTitle(/** @type {string} */ html) {
	return html.includes('property="og:title"') ? html : insertAfterLast(html, CARD, [SHELL_TITLE]);
}

/** `tags` on their own lines, just before the first line `pattern` matches. */
function insertBefore(
	/** @type {string} */ html,
	/** @type {RegExp} */ pattern,
	/** @type {string[]} */ tags
) {
	const match = [...html.matchAll(pattern)][0];
	if (!match) throw new Error('No line to insert before');
	const at = match.index ?? 0;
	return html.slice(0, at) + tags.map((tag) => `${match[1]}${tag}\n`).join('') + html.slice(at);
}

/** `tags` on their own lines, just after the last line `pattern` matches. */
function insertAfterLast(
	/** @type {string} */ html,
	/** @type {RegExp} */ pattern,
	/** @type {string[]} */ tags
) {
	const match = [...html.matchAll(pattern)].at(-1);
	if (!match) throw new Error('No line to insert after');
	const at = (match.index ?? 0) + match[0].length;
	return html.slice(0, at) + tags.map((tag) => `${match[1]}${tag}\n`).join('') + html.slice(at);
}

let changed = 0;
for (const page of htmlPages()) {
	const path = join(BUILD, page);
	const before = readFileSync(path, 'utf8');
	const prefix = before.match(START)?.[1];
	if (prefix === undefined) continue; // not a SvelteKit page
	let html = previewTitle(
		preloadImports(preloadErrorNode(stylesheetsFirst(before), prefix), prefix)
	);
	if (page === FALLBACK) html = routePreloadScript(html, prefix);
	if (html !== before) {
		writeFileSync(path, html);
		changed++;
	}
}
console.log(`fix-head: updated ${changed} page(s)`);
