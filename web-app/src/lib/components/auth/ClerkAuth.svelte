<script lang="ts">
	import type { Attachment } from 'svelte/attachments';
	import { ApiError } from '#lib/api/client.js';
	import { getClerkUI } from '#lib/auth/clerk.js';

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
			if (target.origin !== location.origin) return undefined;
			return target.pathname + target.search + target.hash;
		} catch {
			return undefined;
		}
	}
	let message = $state('');

	// Mounts Clerk's prebuilt screen into this element and removes it again when the page leaves.
	const clerkScreen: Attachment<HTMLDivElement> = (target) => {
		let cancelled = false;
		let unmount: (() => void) | undefined;

		getClerkUI()
			.then((clerk) => {
				if (cancelled) return;
				const back = returnTo();
				if (mode === 'sign-in') {
					clerk.mountSignIn(target, {
						routing: 'hash',
						...(back && { fallbackRedirectUrl: back, signUpFallbackRedirectUrl: back })
					});
					unmount = () => clerk.unmountSignIn(target);
				} else {
					clerk.mountSignUp(target, {
						routing: 'hash',
						...(back && { fallbackRedirectUrl: back, signInFallbackRedirectUrl: back })
					});
					unmount = () => clerk.unmountSignUp(target);
				}
				status = 'ready';
			})
			.catch((error: unknown) => {
				if (cancelled) return;
				status = 'error';
				// API errors (the keys come from /api/public-config) already say what to do.
				message =
					error instanceof ApiError
						? error.message
						: `${error instanceof Error ? error.message : 'Something went wrong.'} Check your connection, then refresh the page.`;
			});

		return () => {
			cancelled = true;
			unmount?.();
		};
	};

	// Skeleton rows mirror the Clerk form: Google button, divider, then the fields and button.
	const fields = $derived(mode === 'sign-in' ? 1 : 2);
</script>

<div class="min-h-80" aria-busy={status === 'loading'}>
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
		<p class="text-base text-danger" role="alert">
			{message}
		</p>
	{/if}
	<div {@attach clerkScreen}></div>
</div>
