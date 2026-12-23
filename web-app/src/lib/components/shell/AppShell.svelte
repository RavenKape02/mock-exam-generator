<script lang="ts">
	import type { Snippet } from 'svelte';
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { afterNavigate } from '$app/navigation';
	import type Lenis from 'lenis';
	import { smoothElement } from '#lib/motion/smooth-scroll.js';
	import { resolve } from '$app/paths';
	import Settings from '@lucide/svelte/icons/settings';
	import Logo from '#lib/components/brand/Logo.svelte';
	import AccountMenu from './AccountMenu.svelte';
	import { NAV, activeIndex, type NavItem, type ShellVariant } from './nav.js';
	import { theme } from '#lib/state/theme.svelte.js';
	import { account } from '#lib/state/account.svelte.js';
	import { loadOpenReports } from '#lib/state/reports.svelte.js';
	import { cn } from '#lib/utils.js';

	interface Props {
		variant: ShellVariant;
		children: Snippet;
	}

	let { variant, children }: Props = $props();

	const items = $derived(NAV[variant]);
	const active = $derived(activeIndex(items, page.url.pathname));
	const home = $derived(variant === 'admin' ? 'admin' : 'app');
	// Settings has its own button below the nav; it stays lit on its sub-pages too.
	const onSettings = $derived(page.url.pathname.includes('/app/settings'));

	onMount(() => theme.sync());

	// The admin rail shows how many reports are open; ask once the account is known to be an admin.
	$effect(() => {
		if (variant === 'admin' && account.me?.role === 'admin') void loadOpenReports();
	});

	/** An item's count when there is one to show (never 0). */
	const countOf = (item: NavItem) => {
		const n = item.badge?.() ?? null;
		return n ? n : null;
	};
	const countText = (n: number) => (n > 99 ? '99+' : String(n));

	// From the md breakpoint (48rem) the main area scrolls on its own: smooth it with Lenis where
	// there is one, and start each new page at the top (SvelteKit only resets the window).
	// Lenis only runs with a mouse or trackpad, and starts a moment after the first paint, so the
	// reset does not wait for it. Back/forward keeps the browser's position, and so does a page that
	// writes its own choice in the address (Learn's level and subject).
	let mainEl: HTMLElement | undefined = $state();
	let mainLenis: Lenis | null = null;
	const smoothMain = smoothElement('(min-width: 48rem)', (l) => (mainLenis = l));
	afterNavigate(({ type, from, to }) => {
		if (type === 'popstate') return;
		if (type === 'goto' && from?.url.pathname === to?.url.pathname) return;
		if (mainLenis) mainLenis.scrollTo(0, { immediate: true, force: true });
		else if (mainEl) mainEl.scrollTop = 0;
	});

	// The skip link: focus and scroll move by hand, and the address keeps its hash, which Clerk's
	// screen on Email and password uses to say which of its pages is open. The next Tab then lands
	// on the page's first control, past the rail or top bar.
	// Its padding is a focus: class because Tailwind's not-sr-only sets padding back to 0.
	function skipToMain(event: MouseEvent) {
		if (!mainEl) return;
		event.preventDefault();
		mainEl.focus({ preventScroll: true });
		mainEl.scrollIntoView({ block: 'start' });
	}
</script>

<!-- eslint-disable svelte/no-navigation-without-resolve -- every href here comes pre-resolved from nav.ts or resolve() -->

<!--
	Phone (< 768px): top bar + page scrolls + bottom tab bar.
	Tablet and up: the reference's dark icon rail, and the main area scrolls on its own.
	`data-bars` tells app.css how much room the phone bars take, so a focused item is never
	scrolled under them (scroll-padding).
-->
<div
	data-bars="shell"
	class="min-h-dvh md:flex md:h-dvh md:gap-4 md:overflow-hidden md:p-3.5 print:block print:h-auto print:overflow-visible print:p-0"
>
	<a
		href="#main"
		onclick={skipToMain}
		class="sr-only z-50 rounded-full bg-foreground text-background focus:not-sr-only focus:fixed focus:top-[max(0.75rem,env(safe-area-inset-top))] focus:left-3 focus:inline-flex focus:min-h-11 focus:items-center focus:px-5 print:hidden"
	>
		Skip to content
	</a>

	<!-- Icon rail. app.css (.rail) makes it fit a low screen, such as a phone on its side. -->
	<aside
		class="rail hidden w-16 flex-none flex-col items-center rounded-[26px] bg-sidebar md:flex print:hidden"
		aria-label="Main"
	>
		<a href={resolve(home)} class="rounded-[13px]" aria-label="Oplan Aral home">
			<Logo size={38} />
		</a>
		<nav class="relative flex flex-col gap-2">
			{#if active >= 0}
				<span
					class="nav-indicator pointer-events-none absolute top-0 left-0 size-11 rounded-full bg-sidebar-primary transition-transform duration-[380ms] ease-spring"
					style:--at={active}
					aria-hidden="true"
				></span>
			{/if}
			{#each items as item, i (item.path)}
				{@const Icon = item.icon}
				{@const count = countOf(item)}
				<a
					href={item.href}
					class={cn(
						'group relative grid size-11 place-items-center rounded-full transition-colors duration-150',
						i === active
							? 'text-sidebar-primary-foreground'
							: 'text-sidebar-foreground hover:text-sidebar-accent-foreground'
					)}
					aria-label={count ? `${item.label}, ${item.badgeLabel?.(count) ?? count}` : item.label}
					aria-current={i === active ? 'page' : undefined}
				>
					<Icon class="relative z-10 size-[18px]" strokeWidth={1.8} />
					{#if count}
						<span
							class="absolute -top-0.5 -right-1 z-20 grid h-5 min-w-5 place-items-center rounded-full bg-danger px-1 text-xs leading-none font-semibold text-background tabular ring-2 ring-sidebar"
							aria-hidden="true">{countText(count)}</span
						>
					{/if}
					<span
						class="pointer-events-none absolute top-1/2 left-[calc(100%+20px)] z-50 -translate-x-1.5 -translate-y-1/2 rounded-lg bg-sidebar px-2.5 py-1.5 text-xs font-medium whitespace-nowrap text-white opacity-0 shadow-lg transition duration-150 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100"
					>
						{item.label}{count ? ` · ${item.badgeLabel?.(count) ?? count}` : ''}
					</span>
				</a>
			{/each}
		</nav>
		<div class="mt-auto flex flex-col items-center gap-3.5">
			{#if variant === 'student'}
				<a
					href={resolve('app/settings')}
					class={cn(
						'group relative grid size-11 place-items-center rounded-full transition-colors duration-150',
						onSettings
							? 'bg-sidebar-accent text-sidebar-accent-foreground'
							: 'text-sidebar-foreground hover:text-sidebar-accent-foreground'
					)}
					aria-label="Settings"
					aria-current={onSettings ? 'page' : undefined}
				>
					<Settings class="size-[18px]" strokeWidth={1.8} />
					<span
						class="pointer-events-none absolute top-1/2 left-[calc(100%+20px)] z-50 -translate-x-1.5 -translate-y-1/2 rounded-lg bg-sidebar px-2.5 py-1.5 text-xs font-medium whitespace-nowrap text-white opacity-0 shadow-lg transition duration-150 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100"
					>
						Settings
					</span>
				</a>
			{/if}
			<AccountMenu {variant} placement="rail" />
		</div>
	</aside>

	<!-- Phone top bar: solid ground, no blur. Its height (max(0.75rem, safe area) + the 2.75rem
	     account button + pb-3) is mirrored in app.css's scroll-padding rules: change both together. -->
	<header
		class="sticky top-0 z-30 flex items-center justify-between bg-background px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 md:hidden print:hidden"
	>
		<a href={resolve(home)} aria-label="Oplan Aral home">
			<Logo size={32} wordmark />
		</a>
		<AccountMenu {variant} placement="bar" />
	</header>

	<!-- relative: hidden (sr-only) text inside is absolutely positioned, and must scroll with <main>,
	     not stretch the document -->
	<main
		id="main"
		tabindex="-1"
		bind:this={mainEl}
		{@attach smoothMain}
		class="relative mx-auto w-full max-w-[1440px] px-4 pb-[calc(5.5rem+env(safe-area-inset-bottom))] outline-none md:min-w-0 md:flex-1 md:overflow-x-hidden md:overflow-y-auto md:px-0.5 md:pt-0.5 md:pb-7 print:max-w-none print:overflow-visible print:p-0"
	>
		<!-- flow-root keeps the page's top margin inside, as AuthGate's flex skeleton does: otherwise
		     it collapses through <main> on phones and moves it 8px when the page replaces the gate. -->
		<div class="flow-root">{@render children()}</div>
	</main>

	<!-- Phone tab bar: solid ground, no blur. Its height (min-h-14 tabs + hairline + safe area) is
	     mirrored in app.css's scroll-padding rules: change both together. -->
	<nav
		class="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card pb-[env(safe-area-inset-bottom)] md:hidden print:hidden"
		aria-label="Main"
	>
		<!-- --label-fit keeps the longest label on one line inside its tab on the narrowest phones, and
		     when the student asks for larger text: "New exam" is about 4.9 times as wide as its font
		     size, "Overview" 4.4 times, and five or six tabs share 100vw. -->
		<ul
			class="mx-auto grid max-w-md"
			style:grid-template-columns="repeat({items.length}, minmax(0, 1fr))"
			style:--label-fit={items.length > 5 ? '3.5vw' : '3.9vw'}
		>
			{#each items as item, i (item.path)}
				{@const Icon = item.icon}
				{@const count = countOf(item)}
				<li>
					<a
						href={item.href}
						class={cn(
							'flex min-h-14 flex-col items-center justify-center gap-1 text-[length:min(var(--text-xs),var(--label-fit))] font-medium transition-colors duration-150',
							i === active ? 'text-brand-strong' : 'text-muted-foreground'
						)}
						aria-current={i === active ? 'page' : undefined}
					>
						<span
							class={cn(
								'relative grid h-7 w-12 max-w-full place-items-center rounded-full transition-colors duration-150',
								i === active && 'bg-brand-soft'
							)}
						>
							<Icon class="size-[18px]" strokeWidth={1.9} />
							{#if count}
								<span
									class="absolute -top-1 right-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-danger px-1 text-xs leading-none font-semibold text-background tabular ring-2 ring-card"
									aria-hidden="true">{countText(count)}</span
								>
							{/if}
						</span>
						<span>
							{item.short}{#if count}<span class="sr-only"
									>, {item.badgeLabel?.(count) ?? count}</span
								>{/if}
						</span>
					</a>
				</li>
			{/each}
		</ul>
	</nav>
</div>
