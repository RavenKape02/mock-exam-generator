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

// SvelteKit splits the browser build per page, which leaves dozens of 1 to 2 KB shared chunks that
// a page then fetches one by one (about fifty for the dashboard). Modules shared by the same set of
// pages go into one chunk instead, and sets under 4 KB join their nearest neighbour: a page loads
// about thirty files, with no more code than before. Only the browser build: the server build is
// just for prerendering.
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
			// get a chunk of their own, ahead of the shared group, which can then never put such a
			// module in a chunk that start loads. (When it did, `version` was undefined and the error
			// page reloaded itself without end.)
			{
				name: 'kit-start',
				test: /[\\/]@sveltejs[\\/]kit[\\/]src[\\/]runtime[\\/]client[\\/]payload\.js$|vite[\\/]preload-helper/,
				priority: 1
			},
			{
				name: 'shared',
				minShareCount: 2,
				entriesAware: true,
				entriesAwareMergeThreshold: 4 * 1024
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
