import { enhancedImages } from '@sveltejs/enhanced-img';
import tailwindcss from '@tailwindcss/vite';
import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';
import { readFileSync } from 'node:fs';

// The API runs on its own port in dev (`uv run uvicorn` in api/). The app always calls /api on
// its own origin, as it does in production where FastAPI serves both.
const apiProxy = { '/api': 'http://localhost:8000' };

// Clerk's browser build loads from the app's Clerk domain at exactly the version installed here
// (the one whose types the app is checked against), so the script URL is immutable and skips the
// uncached redirect a major-only tag costs on every page load.
const clerkJsVersion = (
	JSON.parse(
		readFileSync(new URL('./node_modules/@clerk/clerk-js/package.json', import.meta.url), 'utf8')
	) as { version: string }
).version;

// SvelteKit splits the browser build per page. Left alone, that is dozens of small files, and even
// grouped by the pages that share them it was about thirty per page. Phones on a slow network get
// those in waves, one round trip apart, so the last file (and the page's first paint) arrives late,
// and Lighthouse counts the queue as server time on every request to the site. So a page now loads
// about ten: code used by three or more pages goes into one "core" file that every page shares, and
// what fewer pages share goes into larger groups (sets under 24 KB join their nearest neighbour).
// Only the browser build: the server build is just for prerendering.
//
// Learn is shared by three pages and more (its page, the player, and the account menu, which sends
// waiting answers), so "core" would put it on every page of the site. It gets files of its own,
// which other pages never load. (state/learn-storage and learn-session are tiny and used by every
// page behind log-in, so they stay in core.) Lessons, step types and scenes match no group below
// on purpose: each stays one file, loaded when a lesson needs it.
const LEARN =
	/[\\/]src[\\/]lib[\\/](?:components[\\/]learn[\\/]|learn[\\/]|state[\\/]learn-(?:outbox|place|queue)|api[\\/]learn\.)/;
// Form fields weigh about 8 KB with bits-ui, and few pages have a form. The admin's study account
// switch goes with them, or its Switch would pull them into a file students load. The radio group
// stays out: only New exam and the question editor use it.
const FIELDS =
	/[\\/]node_modules[\\/](?:bits-ui(?!.*(?:radio-group|roving-focus))|svelte-toolbelt|runed|style-to-object|inline-style-parser)[\\/]|[\\/]components[\\/](?:admin[\\/]StudyAccountSwitch|ui[\\/](?:switch|field|input|textarea|label|separator)[\\/])/;
const CLIENT_ENTRY = /[\\/]runtime[\\/]client[\\/]client-entry\.js$/;
const sharedChunks = {
	// The CSS of a shared chunk is named after every page that shares it ("shared~nodes/1~..."),
	// which would nest folders; it is called "shared" instead.
	assetFileNames: ({ names }: { names: string[] }) =>
		`_app/immutable/assets/${names[0]?.startsWith('shared~') ? 'shared' : '[name]'}.[hash][extname]`,
	codeSplitting: {
		groups: [
			// SvelteKit's start script runs before the page hands it its settings (`init` stores them),
			// and imports the rest of the runtime only after that. So nothing it imports as it loads may
			// read those settings as it loads ($app/env's `version`, $app/paths): its only two imports
			// get a chunk of their own, ahead of the other groups, which can then never put such a
			// module in a chunk that start loads. (When it did, `version` was undefined and the error
			// page reloaded itself without end.)
			{
				name: 'kit-start',
				test: /[\\/]@sveltejs[\\/]kit[\\/]src[\\/]runtime[\\/]client[\\/]payload\.js$|vite[\\/]preload-helper/,
				priority: 3
			},
			// Code most pages use (Svelte, the SvelteKit client, the shared UI parts): one file. Not the
			// runtime's own entry, which SvelteKit needs as a separate file that start imports later.
			{
				name: 'core',
				test: (id: string) => !CLIENT_ENTRY.test(id) && !LEARN.test(id) && !FIELDS.test(id),
				minShareCount: 3,
				priority: 2
			},
			{ name: 'fields', test: FIELDS, minShareCount: 2, priority: 1 },
			// The admin question list is large, and "shared" would join it to a file students load.
			{
				name: 'question-list',
				test: /[\\/]components[\\/]admin[\\/]QuestionList\.svelte/,
				minShareCount: 2,
				priority: 1
			},
			// What the Learn page and the player share: today's plan, the lesson list and the chalk
			// marks. Before the kit, which would take the marks along, so that the Learn page would
			// load the whole kit for them.
			{
				name: 'learn',
				test: /[\\/]src[\\/]lib[\\/](?:components[\\/]learn[\\/]\w+\.svelte|learn[\\/](?!lessons[\\/](?:college|high_school)[\\/]))/,
				minShareCount: 2,
				priority: 1
			},
			{
				name: 'learn-kit',
				test: /[\\/]components[\\/]learn[\\/]kit[\\/]/,
				minShareCount: 2,
				priority: 1
			},
			{
				name: 'learn-save',
				test: /[\\/]src[\\/]lib[\\/](?:state[\\/]learn-(?:outbox|place|queue)|api[\\/]learn\.)/,
				minShareCount: 2,
				priority: 1
			},
			{
				name: 'shared',
				minShareCount: 2,
				entriesAware: true,
				entriesAwareMergeThreshold: 24 * 1024
			}
		]
	}
};

export default defineConfig({
	plugins: [
		enhancedImages(),
		tailwindcss(),
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},
			// The SPA fallback. FastAPI serves it with status 200 for /app/* and /admin/* (deep links
			// to real exam ids) and with 404 for unknown paths, where the app shows its error page.
			adapter: adapter({ fallback: '200.html' })
		})
	],
	define: { __CLERK_JS_VERSION__: JSON.stringify(clerkJsVersion) },
	environments: { client: { build: { rolldownOptions: { output: sharedChunks } } } },
	server: { proxy: apiProxy },
	preview: { proxy: apiProxy }
});
