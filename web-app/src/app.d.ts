// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
declare global {
	/** The installed @clerk/clerk-js version, set in vite.config.ts. */
	const __CLERK_JS_VERSION__: string;

	namespace App {
		// interface Error {}
		// interface Locals {}
		interface PageData {
			/**
			 * A page's fixed heading and description, from its +page.ts. AuthGate shows them while
			 * it checks the session, so the page's top paints before Clerk has loaded.
			 */
			head?: { title: string; description?: string };
		}
		// interface PageState {}
		// interface Platform {}
	}
}

export {};
