import { enhancedImages } from '@sveltejs/enhanced-img';
import tailwindcss from '@tailwindcss/vite';
import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

// The API runs on its own port in dev (`uv run uvicorn` in api/). The app always calls /api on
// its own origin, as it does in production where FastAPI serves both.
const apiProxy = { '/api': 'http://localhost:8000' };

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
	server: { proxy: apiProxy },
	preview: { proxy: apiProxy }
});
