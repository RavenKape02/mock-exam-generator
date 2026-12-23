<script lang="ts">
	// Account menu built on the browser's popover API: light dismiss, Escape to close and focus
	// return come for free, so no menu library ships on every app page.
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import Moon from '@lucide/svelte/icons/moon';
	import MessageCircle from '@lucide/svelte/icons/message-circle';
	import Sun from '@lucide/svelte/icons/sun';
	import Settings from '@lucide/svelte/icons/settings';
	import ArrowLeftRight from '@lucide/svelte/icons/arrow-left-right';
	import LogOut from '@lucide/svelte/icons/log-out';
	import { getClerk } from '#lib/auth/clerk.js';
	import { feedbackHref } from '#lib/data/contact.js';
	import { account, forgetAdmin, initialsOf } from '#lib/state/account.svelte.js';
	import { clearAllBackups } from '#lib/state/exam-backup.js';
	import { endLearn, settleLearn, wakeOutbox } from '#lib/state/learn-session.js';
	import { theme } from '#lib/state/theme.svelte.js';
	import type { ShellVariant } from './nav.js';
	import { cn } from '#lib/utils.js';

	interface Props {
		variant: ShellVariant;
		/** 'rail' sits on the dark sidebar, 'bar' on the phone top bar */
		placement?: 'rail' | 'bar';
	}

	let { variant, placement = 'rail' }: Props = $props();

	const id = $props.id();

	const email = $derived(account.email);
	const initials = $derived(initialsOf(account.email));
	// The admin link shows only to admins; the server checks admin access on every call anyway.
	const canSwitch = $derived(variant === 'admin' || account.me?.role === 'admin');

	let signingOut = $state(false);
	/** Some Learn answers could not be sent: the menu asks before it logs out and drops them. */
	let asking = $state(false);
	let menu: HTMLElement;

	// Learn answers left from an earlier visit go out on whatever page opens next. Once the gate
	// knows the account, Clerk has loaded, so this only reads who it is.
	$effect(() => {
		if (!account.email) return;
		getClerk().then(
			(clerk) => clerk.user && wakeOutbox(clerk.user.id),
			() => {}
		);
	});

	// Sign out of Clerk, then a full page load of the landing page, which also drops everything
	// this visit kept in memory (the user's /me, their exams). The copies of exam answers kept on
	// this device go too, in case it is a shared phone. Learn answers still waiting are sent
	// first: that needs the session Clerk is about to end. When they can't be, the student decides.
	async function signOut(anyway: boolean) {
		signingOut = true;
		const clerk = await getClerk().catch(() => null);
		const userId = clerk?.user?.id;
		if (userId && !anyway && !(await settleLearn(userId))) {
			signingOut = false;
			// The menu may have been closed meanwhile.
			if (!menu.matches(':popover-open')) menu.showPopover();
			asking = true;
			return;
		}
		forgetAdmin();
		clearAllBackups();
		try {
			if (userId) await endLearn(userId);
			await clerk?.signOut();
		} finally {
			location.assign(resolve(''));
		}
	}

	// Links navigate on the client, so close the menu ourselves.
	const close = (e: MouseEvent) =>
		(e.currentTarget as HTMLElement).closest<HTMLElement>('[popover]')?.hidePopover();

	const item =
		'flex min-h-11 w-full items-center gap-2.5 rounded-xl px-3 text-sm text-foreground transition-colors duration-150 hover:bg-accent hover:text-accent-foreground focus-visible:bg-accent [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-muted-foreground';
</script>

<button
	type="button"
	popovertarget="account-{id}"
	class={cn(
		'grid size-11 place-items-center rounded-full text-xs font-semibold transition-transform duration-150 ease-spring active:scale-95',
		'bg-sidebar-primary text-sidebar-primary-foreground',
		placement === 'rail' && 'ring-2 ring-sidebar-accent'
	)}
>
	<span class="sr-only">Account menu,</span>
	{initials}
</button>

<div
	bind:this={menu}
	id="account-{id}"
	popover="auto"
	ontoggle={(event) => {
		if (event.newState === 'closed') asking = false;
	}}
	class={cn(
		'm-0 w-64 rounded-2xl border bg-popover p-1.5 text-popover-foreground shadow-lift',
		'fixed inset-auto',
		placement === 'rail'
			? 'bottom-4 left-[5.75rem] max-h-[calc(100dvh-2rem)] origin-bottom-left'
			: 'top-[calc(max(0.75rem,env(safe-area-inset-top))+3.25rem)] right-4 max-h-[calc(100dvh-max(0.75rem,env(safe-area-inset-top))-4rem)] origin-top-right',
		'transition-[opacity,scale,display,overlay] transition-discrete duration-150 ease-enter',
		'scale-95 opacity-0 open:scale-100 open:opacity-100 starting:open:scale-95 starting:open:opacity-0'
	)}
>
	<div class="flex flex-col gap-0.5 px-3 pt-2 pb-2.5">
		<span class="text-xs text-muted-foreground"
			>{variant === 'admin' ? 'Researcher' : 'Student'}</span
		>
		{#if email}
			<span class="truncate text-sm font-medium">{email}</span>
		{:else}
			<span class="my-0.5 h-4 w-40 rounded bg-muted motion-safe:animate-pulse" aria-hidden="true"
			></span>
		{/if}
	</div>
	<hr class="my-1 border-border" />
	<ul class="flex flex-col">
		<li>
			<button type="button" class={item} onclick={() => theme.toggle()}>
				{#if theme.current === 'dark'}
					<Sun /> Light mode
				{:else}
					<Moon /> Dark mode
				{/if}
			</button>
		</li>
		{#if variant === 'student'}
			<li>
				<a href={resolve('app/settings')} class={item} onclick={close}><Settings /> Settings</a>
			</li>
		{/if}
		<li>
			<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- a mailto: link -->
			<a href={feedbackHref(page.url.pathname)} class={item}><MessageCircle /> Send feedback</a>
		</li>
		{#if canSwitch}
			<li>
				<a href={resolve(variant === 'admin' ? 'app' : 'admin')} class={item} onclick={close}>
					<ArrowLeftRight />
					{variant === 'admin' ? 'Switch to student view' : 'Switch to admin view'}
				</a>
			</li>
		{/if}
	</ul>
	<hr class="my-1 border-border" />
	{#if asking}
		<p id="unsaved-{id}" class="px-3 py-1.5 text-sm">
			Some answers are not saved yet. Log out and lose them?
		</p>
	{/if}
	<button type="button" class={item} onclick={() => signOut(asking)} disabled={signingOut}>
		<LogOut />
		{signingOut ? 'Logging out…' : 'Log out'}
	</button>
	{#if asking}
		<!-- Last, so that a second tap on "Log out" never lands on the same button again. -->
		<button
			{@attach (button) => button.focus()}
			type="button"
			class="{item} pl-[2.375rem]"
			aria-describedby="unsaved-{id}"
			onclick={close}
		>
			Stay
		</button>
	{/if}
</div>
