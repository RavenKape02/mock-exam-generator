// Where Clerk's two browser scripts live on the app's Clerk domain. The app adds them itself
// (clerk.ts), and the build also writes these paths to clerk-scripts.json, from which the API
// preloads them in the pages that load Clerk (api/src/oplan_api/static.py). A preload is only
// reused when the URL matches exactly, so both read this one file.
//
// Clerk itself loads from the app's Clerk domain, as Clerk's own quickstart does: its browser
// build is about 86 KB gzipped and fetches its extras when needed, where the npm build bundles
// every wallet and payment SDK into one 570 KB file that every app page would wait for.
//
// Both scripts are pinned to exact versions. A major-only tag (@6, @1) answers with an uncached
// redirect on every page load, and would let Clerk change the live log-in screens (and break the
// '&&' style overrides in clerk.ts) without a deploy. clerk-js follows @clerk/clerk-js in
// package.json (vite.config.ts reads the installed version); @clerk/ui is not a dependency, so
// bump it by hand alongside, to the version Clerk's @1 tag resolves to (check the redirect of
// /npm/@clerk/ui@1/...).

/** Clerk's session and token library, for every app, admin and log-in page. */
export const CLERK_JS_PATH = `/npm/@clerk/clerk-js@${__CLERK_JS_VERSION__}/dist/clerk.browser.js`;

/** Clerk's prebuilt screens, for the log-in and sign-up pages and Email and password (Settings). */
export const CLERK_UI_PATH = '/npm/@clerk/ui@1.47.2/dist/ui.browser.js';
