<script lang="ts">
	// Clerk's account screen (email, password, linked accounts, devices), mounted the way
	// ClerkAuth mounts the log-in form. Clerk fetches the screen's code only once mounted, so the
	// skeleton stays until the screen is drawn.
	import type { Attachment } from 'svelte/attachments';
	import { replaceState } from '$app/navigation';
	import { page } from '$app/state';
	import LoadError from '#lib/components/common/LoadError.svelte';
	import { getClerkUI, LIVE_COLORS } from '#lib/auth/clerk.js';
	import { account } from '#lib/state/account.svelte.js';

	let status = $state<'loading' | 'ready' | 'error'>('loading');
	let error = $state.raw<unknown>(null);

	/** How long to wait for Clerk to draw its screen before offering Try again. */
	const DRAW_TIMEOUT_MS = 20_000;

	/**
	 * On top of the app's own Clerk styles (clerk.ts): the screen lies flat in this page's card
	 * instead of drawing a second one, and is as tall as its content.
	 *
	 * Left out: the photo and name (the app asks for an email and a password only), and Clerk's own
	 * Delete account, which would leave the exams behind. Settings deletes both.
	 */
	const appearance = {
		variables: LIVE_COLORS,
		elements: {
			cardBox: { '&&': { height: 'auto', minHeight: '20rem' } },
			// On phones this is a drawer over the page, so it needs its own ground.
			navbar: {
				'&&': { background: 'var(--card)', padding: '0.5rem 1rem 0.5rem 0' },
				// Clerk's "Account" heading: the page has its own.
				'& div:has(> h1)': { display: 'none' }
			},
			navbarButton: { minHeight: '2.75rem' },
			navbarMobileMenuRow: { '&&': { background: 'transparent', padding: '0 0 0.5rem' } },
			navbarMobileMenuButton: { minHeight: '2.75rem', minWidth: '2.75rem' },
			scrollBox: {
				'&&': { background: 'transparent', boxShadow: 'none', border: 'none', borderRadius: 0 }
			},
			pageScrollBox: { '&&': { padding: '0.25rem' } },
			profilePageContent: { '&&': { padding: '0.5rem clamp(0rem, 3vw, 2rem)' } },
			profileSection__profile: { display: 'none' },
			profileSection__danger: { display: 'none' },
			// Stacked on phones, where Clerk's fixed label width is wider than the card at 320px.
			profileSectionHeader: { maxWidth: '100%' },
			profileSectionItem__password: { flexWrap: 'wrap' },
			profileSectionPrimaryButton: { minHeight: '2.75rem' },
			// A long address wraps, and its "Primary" badge goes below it.
			profileSectionItem__emailAddresses: {
				'& > div': { flexWrap: 'wrap' },
				'& p': { whiteSpace: 'normal', overflowWrap: 'anywhere' }
			},
			menuButton: { minHeight: '2.75rem', minWidth: '2.75rem' },
			menuButtonEllipsis: { '&&': { color: 'var(--foreground)', opacity: 1 } },
			// The browser's own checkbox: the text-field styles in clerk.ts stretch Clerk's and hide
			// its tick.
			checkbox: {
				'&&&': {
					appearance: 'auto',
					accentColor: 'var(--primary)',
					minHeight: 0,
					width: '1.25rem',
					height: '1.25rem',
					padding: 0
				}
			},
			badge: { '&&': { background: 'var(--brand-soft)', color: 'var(--brand-strong)' } }
		}
	};

	/**
	 * Clerk opens its pages (Account, Security) by setting the address hash, which adds a history
	 * entry SvelteKit knows nothing about: coming Back to it from another page changed the address
	 * but left that page on screen. This marks the entry as one of this page's.
	 */
	function claimHistoryEntry() {
		if (history.state !== null) return;
		// The whole address, because '' would drop the hash and send Clerk back to its first page.
		// eslint-disable-next-line svelte/no-navigation-without-resolve -- the address it is already at
		void replaceState(location.href, page.state);
	}

	const clerkScreen: Attachment<HTMLDivElement> = (target) => {
		let cancelled = false;
		let cleanUp: (() => void) | undefined;

		getClerkUI()
			.then((clerk) => {
				if (cancelled) return;

				// Watched past the timeout too: a screen that is only late replaces the error.
				const observer = new MutationObserver(() => {
					if (!target.querySelector('.cl-cardBox')) return;
					observer.disconnect();
					clearTimeout(tooLong);
					status = 'ready';
				});
				observer.observe(target, { childList: true, subtree: true });
				const tooLong = setTimeout(() => (status = 'error'), DRAW_TIMEOUT_MS);

				// A new main email shows at once in Settings and the account menu.
				const stopListening = clerk.addListener(({ user }) => {
					if (user) account.email = user.primaryEmailAddress?.emailAddress ?? null;
				});

				cleanUp = () => {
					observer.disconnect();
					clearTimeout(tooLong);
					stopListening();
					clerk.unmountUserProfile(target);
				};
				clerk.mountUserProfile(target, { routing: 'hash', appearance });
			})
			.catch((cause: unknown) => {
				if (cancelled) return;
				error = cause;
				status = 'error';
			});

		return () => {
			cancelled = true;
			cleanUp?.();
		};
	};
</script>

<svelte:window onhashchange={claimHistoryEntry} />

{#if status === 'error'}
	<!-- A reload starts Clerk afresh; it is loaded only once per page visit. -->
	<LoadError
		{error}
		title="We could not load your account settings"
		onretry={() => location.reload()}
	/>
{/if}
<section
	class="card-surface p-4 sm:p-[18px]"
	hidden={status === 'error'}
	aria-label="Email and password"
	aria-busy={status === 'loading'}
>
	{#if status === 'loading'}
		<div class="flex flex-col gap-5" aria-hidden="true">
			<div class="h-5 w-40 rounded bg-muted motion-safe:animate-pulse"></div>
			{#each { length: 2 }, i (i)}
				<div class="flex flex-col gap-2">
					<div class="h-4 w-28 rounded bg-muted motion-safe:animate-pulse"></div>
					<div class="h-11 rounded-xl bg-muted motion-safe:animate-pulse"></div>
				</div>
			{/each}
		</div>
		<span class="sr-only" role="status">Loading your email and password settings</span>
	{/if}
	<div {@attach clerkScreen}></div>
</section>
