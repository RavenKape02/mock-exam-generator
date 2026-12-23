<script lang="ts">
	// Shows its page only to a signed-in user, and with `admin` only to an admin. A signed-out
	// visitor goes to the log-in page. The server checks every API call on its own; this gate
	// only keeps people off screens they cannot use.
	//
	// While it checks, it draws the page's fixed heading (`head` from the page's +page.ts) above a
	// skeleton, so the page's top paints at once instead of after Clerk and /api/me. That heading
	// is the same for everyone; nothing from the account shows until the check has passed. Admin
	// pages draw it only where an admin last signed in (see below).
	import type { Snippet } from 'svelte';
	import { onMount, tick } from 'svelte';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import ShieldX from '@lucide/svelte/icons/shield-x';
	import CloudOff from '@lucide/svelte/icons/cloud-off';
	import * as Empty from '#lib/components/ui/empty/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import { ApiError } from '#lib/api/client.js';
	import { loadCatalog } from '#lib/api/catalog.svelte.js';
	import { account, lastSignedInAsAdmin, loadMe } from '#lib/state/account.svelte.js';
	import { getClerk } from '#lib/auth/clerk.js';
	import { sendToLogin } from '#lib/auth/login.js';
	import { preloadAllPages } from '#lib/navigation/preload.js';
	import PageHeader from '#lib/components/common/PageHeader.svelte';
	import { setGateHeader } from '#lib/components/common/page-header.js';
	import { cn } from '#lib/utils.js';

	interface Props {
		/** Only admins may see the page. */
		admin?: boolean;
		/** Classes for the loading, forbidden and error states (the page itself is unwrapped). */
		class?: string;
		children: Snippet;
	}

	let { admin = false, class: className, children }: Props = $props();

	let status = $state<'checking' | 'ready' | 'forbidden' | 'error'>('checking');
	let message = $state('');

	// An admin page draws its heading early only on a browser an admin last signed in on, so a
	// student or a signed-out visitor never sees one (they get the skeleton, then the no-access
	// card or the log-in page).
	const adminHint = lastSignedInAsAdmin();
	const head = $derived(!admin || adminHint ? page.data.head : undefined);
	// When the heading below was drawn, and, only while the page renders in its place, how long
	// it had been on screen: the page's own heading carries on its entrance from there.
	let headShownAt = performance.now();
	let headShownFor: number | null = null;
	setGateHeader({
		get shownFor() {
			return headShownFor;
		}
	});

	async function check() {
		if (status !== 'checking') headShownAt = performance.now();
		status = 'checking';
		// Pages read topic names from the catalog while they render (high school has no built-in
		// list), so it loads before the page shows. It is public, so it loads alongside Clerk.
		const catalogReady = loadCatalog();
		// Awaited below; this only keeps a signed-out visit from logging an unhandled rejection.
		catalogReady.catch(() => {});
		try {
			const clerk = await getClerk();
			if (!clerk.user) {
				sendToLogin();
				return;
			}
			account.email = clerk.user.primaryEmailAddress?.emailAddress ?? null;
			// The account menu shows the admin link from /me. Students need not wait for it.
			const me = loadMe();
			if (!admin) me.catch(() => {});
			if (admin && (await me).role !== 'admin') {
				status = 'forbidden';
				return;
			}
			await catalogReady;
			headShownFor = head ? performance.now() - headShownAt : null;
			status = 'ready';
			preloadAllPages();
			await tick();
			headShownFor = null;
		} catch (error) {
			// No session: already on its way to the log-in page. (A token the server refused is
			// `session_rejected` and shows as an error, since logging in again would loop.)
			if (error instanceof ApiError && error.code === 'unauthenticated') return;
			// API errors are whole sentences that already say what to do; others get the advice added.
			message =
				error instanceof ApiError
					? error.message
					: `${error instanceof Error ? error.message : 'Something went wrong.'} Check your connection, then try again.`;
			status = 'error';
		}
	}

	onMount(() => {
		check();
	});
</script>

<!-- Without the page (and the title it sets), the gate names the tab; its card has the h1. Also while
     it checks: SvelteKit reads the title out as soon as it has changed page, before the check ends,
     and would say the name of the page the student just left. -->
<svelte:head>
	{#if status === 'checking'}
		<title>{head ? `${head.title} · ` : ''}Oplan Aral</title>
	{:else if status === 'forbidden'}
		<title>No access · Oplan Aral</title>
	{:else if status === 'error'}
		<title>Could not open this page · Oplan Aral</title>
	{/if}
</svelte:head>

{#if status === 'ready'}
	{@render children()}
{:else if status === 'forbidden'}
	<div class={className}>
		<Empty.Root class="card-surface mt-3 py-16">
			<Empty.Header>
				<Empty.Media variant="icon"><ShieldX /></Empty.Media>
				<Empty.Title><h1>This page is for the research team</h1></Empty.Title>
				<Empty.Description>
					Your account does not have admin access. If it should, ask the study team to add it.
				</Empty.Description>
			</Empty.Header>
			<Empty.Content>
				<Button href={resolve('app')} class="h-11 rounded-full px-5">Go to your dashboard</Button>
			</Empty.Content>
		</Empty.Root>
	</div>
{:else if status === 'error'}
	<div class={className}>
		<Empty.Root class="card-surface mt-3 py-16">
			<Empty.Header>
				<Empty.Media variant="icon"><CloudOff /></Empty.Media>
				<Empty.Title><h1>We could not open this page</h1></Empty.Title>
				<Empty.Description>{message}</Empty.Description>
			</Empty.Header>
			<Empty.Content>
				<Button onclick={check} class="h-11 rounded-full px-5">Try again</Button>
			</Empty.Content>
		</Empty.Root>
	</div>
{:else}
	<!-- The page's heading (or a skeleton of one), then content blocks in the shape of a page. -->
	<div class={cn('flex flex-col', className)} aria-busy="true">
		{#if head}
			<PageHeader title={head.title} description={head.description} />
		{:else}
			<div class="mx-1 mt-2 mb-5 flex flex-col gap-2.5 md:mb-6" aria-hidden="true">
				<div class="h-8 w-56 max-w-[70%] rounded-lg bg-muted motion-safe:animate-pulse"></div>
				<div class="h-4 w-80 max-w-[90%] rounded bg-muted motion-safe:animate-pulse"></div>
			</div>
		{/if}
		<div class="grid grid-cols-1 gap-3.5 lg:grid-cols-12" aria-hidden="true">
			<div class="card-surface flex flex-col gap-3 p-[18px] lg:col-span-8">
				<div class="h-5 w-40 rounded bg-muted motion-safe:animate-pulse"></div>
				<div class="h-4 w-full rounded bg-muted motion-safe:animate-pulse"></div>
				<div class="h-4 w-11/12 rounded bg-muted motion-safe:animate-pulse"></div>
				<div class="h-4 w-2/3 rounded bg-muted motion-safe:animate-pulse"></div>
			</div>
			<div class="card-surface flex flex-col gap-3 p-[18px] lg:col-span-4">
				<div class="h-5 w-28 rounded bg-muted motion-safe:animate-pulse"></div>
				<div class="h-24 rounded-xl bg-muted motion-safe:animate-pulse"></div>
			</div>
		</div>
		<span class="sr-only" role="status">Loading your page</span>
	</div>
{/if}
