<script lang="ts">
	import type { Attachment } from 'svelte/attachments';
	import { resolve } from '$app/paths';
	import { Button } from '#lib/components/ui/button/index.js';
	import { ApiError } from '#lib/api/client.js';
	import { getClerkUI } from '#lib/auth/clerk.js';
	import { preloadAllPages } from '#lib/navigation/preload.js';

	let { mode }: { mode: 'sign-in' | 'sign-up' } = $props();

	let status = $state<'loading' | 'ready' | 'error'>('loading');

	/**
	 * Where to go after logging in: the page that sent the student here (`?redirect_url=`, set by
	 * sendToLogin), or the dashboard. Only a page on this site counts, so the link cannot send
	 * anyone elsewhere.
	 */
	function returnTo(): string | undefined {
		const raw = new URLSearchParams(location.search).get('redirect_url');
		if (!raw) return undefined;
		try {
			const target = new URL(raw, location.origin);
			// A path that starts with // would be read as another site's address
			if (target.origin !== location.origin || target.pathname.startsWith('//')) return undefined;
			return target.pathname + target.search + target.hash;
		} catch {
			return undefined;
		}
	}

	/** The other form, going back to the same page afterwards: Clerk's own link forgets it. */
	const otherForm = (path: 'login' | 'signup', back: string) =>
		`${resolve(path)}?redirect_url=${encodeURIComponent(back)}`;

	let message = $state('');

	/** Each try mounts Clerk's screen into a fresh element. */
	let attempt = $state(0);

	/**
	 * Load the form again. After a timeout this waits on the same scripts and the same Clerk load
	 * (see clerk.ts), so a slow download that has arrived, or is about to, shows the form at once.
	 */
	function retry() {
		status = 'loading';
		attempt += 1;
	}

	// Mounts Clerk's prebuilt screen into this element and removes it again when the page leaves.
	// Clerk fetches the screen's code only once mounted, so the skeleton stays until its card is
	// actually drawn (or 10 s have passed), instead of leaving an empty box that then grows.
	const clerkScreen: Attachment<HTMLDivElement> = (target) => {
		let cancelled = false;
		let unmount: (() => void) | undefined;
		let observer: MutationObserver | undefined;
		let fallback: ReturnType<typeof setTimeout> | undefined;

		function whenDrawn() {
			const drawn = () => !!target.querySelector('.cl-card');
			const done = () => {
				observer?.disconnect();
				clearTimeout(fallback);
				if (cancelled) return;
				status = 'ready';
				preloadAllPages();
			};
			if (drawn()) return done();
			observer = new MutationObserver(() => {
				if (drawn()) done();
			});
			observer.observe(target, { childList: true, subtree: true });
			fallback = setTimeout(done, 10_000);
		}

		getClerkUI()
			.then((clerk) => {
				if (cancelled) return;
				const back = returnTo();
				if (mode === 'sign-in') {
					clerk.mountSignIn(target, {
						routing: 'hash',
						...(back && {
							fallbackRedirectUrl: back,
							signUpFallbackRedirectUrl: back,
							signUpUrl: otherForm('signup', back)
						})
					});
					unmount = () => clerk.unmountSignIn(target);
				} else {
					clerk.mountSignUp(target, {
						routing: 'hash',
						...(back && {
							fallbackRedirectUrl: back,
							signInFallbackRedirectUrl: back,
							signInUrl: otherForm('login', back)
						})
					});
					unmount = () => clerk.unmountSignUp(target);
				}
				whenDrawn();
			})
			.catch((error: unknown) => {
				if (cancelled) return;
				status = 'error';
				// API errors (the keys come from /api/public-config) already say what to do.
				message =
					error instanceof ApiError
						? error.message
						: `${error instanceof Error ? error.message : 'Something went wrong.'} Check your connection, then try again.`;
			});

		return () => {
			cancelled = true;
			observer?.disconnect();
			clearTimeout(fallback);
			unmount?.();
		};
	};

	// Skeleton rows mirror the Clerk form: Google button, divider, then the fields and button.
	const fields = $derived(mode === 'sign-in' ? 1 : 2);
</script>

<!-- Room for the drawn form, so the text below does not jump: the sign-up form is taller.
     (Each is a little under the form's height without Clerk's development-mode footer.) -->
<div class={mode === 'sign-in' ? 'min-h-80' : 'min-h-[26rem]'} aria-busy={status === 'loading'}>
	{#if status === 'loading'}
		<div class="flex flex-col gap-5" aria-hidden="true">
			<div class="h-11 rounded-full bg-muted motion-safe:animate-pulse"></div>
			<div class="flex items-center gap-3">
				<div class="h-px flex-1 bg-border"></div>
				<div class="h-3 w-5 rounded bg-muted motion-safe:animate-pulse"></div>
				<div class="h-px flex-1 bg-border"></div>
			</div>
			{#each { length: fields }, i (i)}
				<div class="flex flex-col gap-2">
					<div class="h-4 w-28 rounded bg-muted motion-safe:animate-pulse"></div>
					<div class="h-11 rounded-xl bg-muted motion-safe:animate-pulse"></div>
				</div>
			{/each}
			<div class="h-11 rounded-full bg-muted motion-safe:animate-pulse"></div>
			<div class="mx-auto h-4 w-48 rounded bg-muted motion-safe:animate-pulse"></div>
		</div>
		<span class="sr-only" role="status"
			>Loading the {mode === 'sign-in' ? 'log-in' : 'sign-up'} form</span
		>
	{:else if status === 'error'}
		<div class="flex flex-col items-start gap-4">
			<p class="text-base text-danger" role="alert">
				{message}
			</p>
			<Button onclick={retry} class="h-11 rounded-full px-5 text-base">Try again</Button>
		</div>
	{/if}
	{#key attempt}
		<div {@attach clerkScreen}></div>
	{/key}
</div>
