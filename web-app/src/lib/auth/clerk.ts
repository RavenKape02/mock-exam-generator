import type { Clerk } from '@clerk/clerk-js';
import { resolve } from '$app/paths';
import { getPublicConfig } from '#lib/api/public-config.js';
import { CLERK_JS_PATH, CLERK_UI_PATH } from '#lib/auth/clerk-scripts.js';

declare global {
	interface Window {
		__internal_ClerkUICtor?: unknown;
	}
}

// Both scripts come from the app's Clerk domain at pinned versions (see clerk-scripts.ts).

/**
 * How long to wait for a script, and then for Clerk's first load (its first /v1/client call), before
 * showing the page's error state and its Try again button, instead of a skeleton forever.
 */
const SCRIPT_TIMEOUT_MS = 15_000;
const LOAD_TIMEOUT_MS = 20_000;

/** A load that is still going but took too long. The page adds "Check your connection…". */
class TooSlowError extends Error {
	constructor() {
		super('Logging in is taking too long.');
	}
}

/** Settles like `promise`, or rejects with TooSlowError after `ms`. `promise` itself goes on. */
function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
	let timer: ReturnType<typeof setTimeout> | undefined;
	const tooSlow = new Promise<never>((_, fail) => {
		timer = setTimeout(() => fail(new TooSlowError()), ms);
	});
	return Promise.race([promise, tooSlow]).finally(() => clearTimeout(timer));
}

/**
 * Scripts added and not yet failed, by URL. A retry after a timeout waits on the same `<script>`
 * element (it may still arrive, and then the retry succeeds at once) instead of adding another.
 */
const scripts = new Map<string, Promise<void>>();

/**
 * Add a script from the app's Clerk domain; resolves once it has run. It is CORS-anonymous, as
 * the API's preload of it is, so the browser reuses the preloaded copy.
 */
function addScript(src: string, attributes: Record<string, string>) {
	const added = new Promise<void>((done, fail) => {
		const script = document.createElement('script');
		script.src = src;
		script.async = true;
		script.crossOrigin = 'anonymous';
		for (const [name, value] of Object.entries(attributes)) script.setAttribute(name, value);
		script.onload = () => done();
		script.onerror = () => {
			// Failed for good: forget it, so a retry adds a fresh element.
			scripts.delete(src);
			script.remove();
			fail(new Error('Could not load the log-in service.'));
		};
		document.head.appendChild(script);
	});
	scripts.set(src, added);
	return added;
}

function loadScript(src: string, attributes: Record<string, string> = {}) {
	return withTimeout(scripts.get(src) ?? addScript(src, attributes), SCRIPT_TIMEOUT_MS);
}

/**
 * Clerk's browser build makes the one instance itself, as `window.Clerk`, reading the
 * publishable key from its own script tag.
 */
async function loadClerkJs(domain: string, publishableKey: string): Promise<Clerk> {
	const existing = (window as { Clerk?: Clerk }).Clerk;
	if (existing) return existing;
	await loadScript(`https://${domain}${CLERK_JS_PATH}`, {
		'data-clerk-publishable-key': publishableKey
	});
	const clerk = (window as { Clerk?: Clerk }).Clerk;
	if (!clerk) throw new Error('Could not load the log-in service.');
	return clerk;
}

/** Read a colour token from app.css so Clerk matches the current theme (light or dark). */
function token(name: string, fallback: string) {
	const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
	return value || fallback;
}

/** Clerk's prebuilt screens ship as a separate bundle served from the app's Clerk domain. */
function loadUiBundle(domain: string) {
	if (window.__internal_ClerkUICtor) return Promise.resolve();
	return loadScript(`https://${domain}${CLERK_UI_PATH}`).catch((error: unknown) => {
		throw error instanceof TooSlowError ? error : new Error('Could not load the sign-in screen.');
	});
}

/**
 * The app's colour tokens themselves, not their values at load, for Clerk's screens behind log-in:
 * the account menu can switch the theme while one is open.
 */
export const LIVE_COLORS = {
	colorPrimary: 'var(--primary)',
	colorPrimaryForeground: 'var(--primary-foreground)',
	colorForeground: 'var(--foreground)',
	colorMutedForeground: 'var(--muted-foreground)',
	colorMuted: 'var(--muted)',
	colorNeutral: 'var(--foreground)',
	colorBackground: 'var(--card)',
	colorInput: 'var(--card)',
	colorInputForeground: 'var(--foreground)',
	colorDanger: 'var(--destructive)',
	colorBorder: 'var(--input)',
	colorRing: 'var(--ring)'
};

/**
 * Clerk's "verify it's you" dialog, which opens over Email and password when a change needs a fresh
 * check. It takes its look from here only, not from the mounted screen, and the log-in form's
 * see-through card would leave its text on top of the page behind.
 */
const userVerification = {
	variables: LIVE_COLORS,
	elements: {
		cardBox: {
			width: '25rem',
			maxWidth: 'calc(100vw - 2rem)',
			background: 'var(--card)',
			border: '1px solid var(--border)',
			borderRadius: 'var(--radius-card)',
			boxShadow: 'var(--shadow-lift)'
		},
		card: { padding: '2.5rem clamp(1.25rem, 6vw, 2rem) 1.5rem' },
		modalCloseButton: { minHeight: '2.75rem', minWidth: '2.75rem' }
	}
};

function appearance() {
	return {
		variables: {
			colorPrimary: token('--primary', '#18171d'),
			colorPrimaryForeground: token('--primary-foreground', '#ffffff'),
			colorForeground: token('--foreground', '#18171d'),
			colorMutedForeground: token('--muted-foreground', '#5c6862'),
			colorBackground: token('--card', '#ffffff'),
			colorInput: token('--card', '#ffffff'),
			colorInputForeground: token('--foreground', '#18171d'),
			colorDanger: token('--destructive', '#b42318'),
			colorBorder: token('--input', '#d6ded9'),
			colorRing: token('--ring', '#1f8a5b'),
			borderRadius: '0.75rem',
			fontFamily: 'inherit',
			fontSize: '1rem'
		},
		// Element styles use the app's CSS variables so they follow light/dark mode live and
		// match the app's own pills (buttons) and rounded-xl inputs.
		elements: {
			// Clerk's header shows on every step but the first (see app.css), where the page's own
			// heading stands in for it. Clerk's card blends into the form column.
			rootBox: { width: '100%' },
			cardBox: {
				width: '100%',
				maxWidth: 'none',
				background: 'transparent',
				boxShadow: 'none',
				border: 'none',
				borderRadius: 0,
				overflow: 'visible'
			},
			card: {
				background: 'transparent',
				boxShadow: 'none',
				border: 'none',
				padding: 0,
				gap: '1.25rem'
			},
			// Clerk draws these outlines as a faint shadow and zeroes the border with a more specific
			// rule, so '&&' (doubled class) is needed for the app's visible 1px border to win.
			socialButtonsBlockButton: {
				'&&': {
					minHeight: '2.75rem',
					borderRadius: '9999px',
					border: '1px solid var(--input)',
					background: 'var(--card)',
					boxShadow: 'none'
				},
				'&&:hover': { background: 'var(--muted)' }
			},
			socialButtonsBlockButtonText: {
				fontSize: '1rem',
				fontWeight: 500,
				color: 'var(--foreground)'
			},
			dividerLine: { background: 'var(--border)' },
			dividerText: { color: 'var(--muted-foreground)', fontSize: '0.875rem' },
			formFieldLabel: { fontSize: '1rem', fontWeight: 500, color: 'var(--foreground)' },
			formFieldInput: {
				'&&': {
					minHeight: '2.75rem',
					fontSize: '1rem',
					paddingInline: '0.875rem',
					borderRadius: '0.75rem',
					border: '1px solid var(--input)',
					background: 'var(--card)',
					color: 'var(--foreground)',
					boxShadow: 'none'
				},
				'&&:focus, &&:focus-visible': {
					borderColor: 'var(--ring)',
					boxShadow: '0 0 0 3px color-mix(in oklab, var(--ring) 30%, transparent)'
				}
			},
			// The emailed-code boxes: Clerk outlines them with a faint shadow that all but vanishes
			// on the card, so each box gets the app's input border colour instead ('&&' for the same
			// reason as the buttons below). Clerk's own focus ring still wins on the focused box.
			otpCodeFieldInput: { '&&': { boxShadow: '0 0 0 1px var(--input)' } },
			formButtonPrimary: {
				minHeight: '2.75rem',
				borderRadius: '9999px',
				fontSize: '1rem',
				fontWeight: 500,
				textTransform: 'none',
				background: 'var(--primary)',
				color: 'var(--primary-foreground)',
				boxShadow: 'none',
				'&:hover': { background: 'var(--primary)', opacity: 0.9 },
				'&::after': { display: 'none' }
			},
			buttonArrowIcon: { display: 'none' },
			footer: {
				background: 'transparent',
				backgroundImage: 'none',
				border: 'none',
				marginTop: '0.5rem',
				paddingInline: 0
			},
			footerAction: { justifyContent: 'center' },
			footerActionText: { fontSize: '1rem', color: 'var(--muted-foreground)' },
			footerActionLink: {
				fontSize: '1rem',
				fontWeight: 500,
				color: 'var(--foreground)',
				textDecoration: 'underline',
				textUnderlineOffset: '4px'
			}
		},
		userVerification
	};
}

/** Clerk's Frontend API host, encoded in the publishable key ("pk_test_<base64 host$>"). */
function frontendApiHost(publishableKey: string): string {
	return atob(publishableKey.split('_')[2]).slice(0, -1);
}

async function start(withUi: boolean): Promise<Clerk> {
	const { clerkPublishableKey: publishableKey } = await getPublicConfig();
	if (!publishableKey) throw new Error('Log-in is not set up on this server yet.');
	const domain = frontendApiHost(publishableKey);
	const [clerk] = await Promise.all([
		loadClerkJs(domain, publishableKey),
		withUi ? loadUiBundle(domain) : undefined
	]);
	await withTimeout(firstLoad(clerk, withUi), LOAD_TIMEOUT_MS);
	return clerk;
}

/**
 * Clerk's own load, started once per page visit and shared like the scripts: a retry after a
 * timeout waits on the same call instead of starting a second one. Forgotten if it fails.
 */
let clerkLoad: { done: Promise<void>; withUi: boolean } | undefined;

function firstLoad(clerk: Clerk, withUi: boolean): Promise<void> {
	if (clerkLoad) return clerkLoad.done;
	const done = clerk
		.load({
			...(withUi && { ui: { ClerkUI: window.__internal_ClerkUICtor }, appearance: appearance() }),
			signInUrl: resolve('login'),
			signUpUrl: resolve('signup'),
			signInFallbackRedirectUrl: resolve('app'),
			signUpFallbackRedirectUrl: resolve('app')
		} as Parameters<Clerk['load']>[0])
		.catch((error: unknown) => {
			clerkLoad = undefined;
			throw error;
		});
	clerkLoad = { done, withUi };
	return done;
}

/** The one Clerk instance of this page visit, and whether it has the sign-in screens. */
let instance: { loading: Promise<Clerk>; withUi: boolean } | undefined;

function load(withUi: boolean): Promise<Clerk> {
	const loading = start(withUi).catch((error: unknown) => {
		instance = undefined;
		throw error;
	});
	instance = { loading, withUi };
	return loading;
}

/** The one page behind log-in that shows a Clerk screen: Email and password (Settings). */
const onAccountPage = () => location.pathname === resolve('app/settings/account');

/**
 * Clerk for app and admin pages: the session and its tokens, without Clerk's prebuilt screens.
 * Later callers share the same instance.
 *
 * Opened on Email and password, it loads with the screens. AuthGate and the API calls start
 * Clerk before the page does, and without this the page's getClerkUI would find Clerk loaded
 * without screens on every visit and reload without end. A load already under way keeps what it
 * started with.
 */
export function getClerk(): Promise<Clerk> {
	return instance?.loading ?? load(clerkLoad?.withUi ?? onAccountPage());
}

/**
 * Clerk with its prebuilt screens: the log-in and sign-up pages, and Email and password.
 *
 * Clerk takes its screens only when it first loads. If this page visit already loaded it
 * without them (an in-app link to one of these pages), a full reload starts again with them. That
 * includes a load without them that timed out but may still finish.
 */
export function getClerkUI(): Promise<Clerk> {
	if ((instance && !instance.withUi) || (clerkLoad && !clerkLoad.withUi)) {
		location.reload();
		return new Promise<never>(() => {});
	}
	return instance?.loading ?? load(true);
}
