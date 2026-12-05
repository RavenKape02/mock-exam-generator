import type { Clerk } from '@clerk/clerk-js';
import { resolve } from '$app/paths';

declare global {
	interface Window {
		__internal_ClerkUICtor?: unknown;
	}
}

let loading: Promise<Clerk> | undefined;

/** Read a colour token from app.css so Clerk matches the current theme (light or dark). */
function token(name: string, fallback: string) {
	const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
	return value || fallback;
}

/** Clerk's prebuilt screens ship as a separate bundle served from the app's Clerk domain. */
function loadUiBundle(domain: string) {
	if (window.__internal_ClerkUICtor) return Promise.resolve();
	return new Promise<void>((done, fail) => {
		const script = document.createElement('script');
		script.src = `https://${domain}/npm/@clerk/ui@1/dist/ui.browser.js`;
		script.async = true;
		script.crossOrigin = 'anonymous';
		script.onload = () => done();
		script.onerror = () => fail(new Error('Could not load the sign-in screen.'));
		document.head.appendChild(script);
	});
}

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
			// The page already shows its own heading; Clerk's card blends into the form column.
			header: { display: 'none' },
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
		}
	};
}

async function start(): Promise<Clerk> {
	const publishableKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY as string | undefined;
	if (!publishableKey)
		throw new Error('VITE_CLERK_PUBLISHABLE_KEY is missing from web-app/.env.local');
	const domain = atob(publishableKey.split('_')[2]).slice(0, -1);
	const [{ Clerk }] = await Promise.all([import('@clerk/clerk-js'), loadUiBundle(domain)]);
	const clerk = new Clerk(publishableKey);
	await clerk.load({
		ui: { ClerkUI: window.__internal_ClerkUICtor },
		signInUrl: resolve('login'),
		signUpUrl: resolve('signup'),
		signInFallbackRedirectUrl: resolve('app'),
		signUpFallbackRedirectUrl: resolve('app'),
		appearance: appearance()
	} as Parameters<Clerk['load']>[0]);
	return clerk;
}

/** Load Clerk once per page visit; later callers share the same instance. */
export function getClerk(): Promise<Clerk> {
	loading ??= start().catch((error: unknown) => {
		loading = undefined;
		throw error;
	});
	return loading;
}
