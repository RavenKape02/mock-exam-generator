<script lang="ts">
	import '../app.css';
	import 'lenis/dist/lenis.css';
	import { onMount } from 'svelte';
	import favicon from '#lib/assets/favicon.svg';
	import { afterNavigate, onNavigate } from '$app/navigation';
	import { asset } from '$app/paths';
	import { page } from '$app/state';
	import { smoothWindow } from '#lib/motion/smooth-scroll.js';
	import { preloadAllPages } from '#lib/navigation/preload.js';
	import type Lenis from 'lenis';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	// Smooth page scrolling (Lenis), on devices with a mouse or trackpad once the page is idle.
	// SvelteKit moves the page itself on navigation, so Lenis is told where the page now is
	// instead of gliding back from the old position.
	let lenis: Lenis | null = null;
	onMount(() => {
		const stopSmoothing = smoothWindow((l) => (lenis = l));
		// Pages behind log-in, and the log-in pages, start this once they have their content.
		if (page.route.id === '/(marketing)') preloadAllPages();
		return stopSmoothing;
	});
	afterNavigate(() => {
		lenis?.resize();
		lenis?.scrollTo(window.scrollY, { immediate: true, force: true });
	});

	// Cross-fade between pages with the browser's View Transitions API.
	// Browsers without it just change page.
	// Not into or out of the lesson player: taps can be blocked while the fade runs, and its first
	// step has a slide of its own.
	// Not between two pages with the navigation bar either: the fade takes a picture of the whole
	// screen, so the bar's highlight showed twice while it slid, over two pages of text.
	const PLAYER = '/(focus)/app/learn/play';
	const hasBar = (id?: string | null) => /^\/\((student|admin)\)/.test(id ?? '');
	onNavigate(({ from, to, complete }) => {
		if (from?.route.id === PLAYER || to?.route.id === PLAYER) return;
		if (hasBar(from?.route.id) && hasBar(to?.route.id)) return;
		if (!document.startViewTransition || from?.url.pathname === to?.url.pathname) return;
		return new Promise((resolve) => {
			document.startViewTransition(async () => {
				resolve();
				await complete;
			});
		});
	});
</script>

<svelte:head>
	<!-- The SVG for modern browsers, the ICO for old ones, the PNG for phone home screens. -->
	<link rel="icon" href={asset('favicon.ico')} sizes="32x32" />
	<link rel="icon" href={favicon} type="image/svg+xml" />
	<link rel="apple-touch-icon" href={asset('apple-touch-icon.png')} />
</svelte:head>

{@render children()}
