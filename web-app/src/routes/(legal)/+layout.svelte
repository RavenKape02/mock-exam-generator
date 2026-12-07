<!--
	Public reading pages (privacy policy, terms of use). Prerendered like the landing page (the root
	+layout.ts), with the landing's footer, but a plain header: no board hero to sit over here.
-->
<script lang="ts">
	import { resolve } from '$app/paths';
	import Logo from '#lib/components/brand/Logo.svelte';
	import { CTA } from '#lib/components/marketing/landing/content.js';
	import LandingFooter from '#lib/components/marketing/landing/LandingFooter.svelte';
	import { Button } from '#lib/components/ui/button/index.js';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	// Smooth scrolling handles in-page links itself, so the skip link moves focus by hand.
	function skipToMain() {
		document.getElementById('main')?.focus({ preventScroll: true });
	}
</script>

<div class="flex min-h-dvh flex-col overflow-x-clip bg-background text-foreground">
	<a
		href="#main"
		onclick={skipToMain}
		class="sr-only z-50 rounded-full bg-foreground px-5 text-background focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:inline-flex focus:min-h-11 focus:items-center"
	>
		Skip to content
	</a>

	<header
		class="mx-auto flex w-full max-w-[1200px] items-center justify-between gap-3 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 sm:px-6 lg:px-8"
	>
		<a href={resolve('')} class="-m-1 rounded-xl p-1" aria-label="Oplan Aral home">
			<Logo wordmark size={32} />
		</a>
		<nav aria-label="Account" class="flex items-center gap-1.5">
			<Button
				href={resolve('login')}
				variant="ghost"
				class="h-11 rounded-full px-4 text-[0.9375rem]"
			>
				{CTA.logIn}
			</Button>
			<Button
				href={resolve('signup')}
				class="hidden h-11 rounded-full px-5 text-[0.9375rem] min-[360px]:inline-flex"
			>
				{CTA.signUp}
			</Button>
		</nav>
	</header>

	<main id="main" tabindex="-1" class="flex-1 px-3 pt-1 outline-none sm:px-6 lg:px-8">
		{@render children()}
	</main>

	<div class="px-4 sm:px-6 lg:px-8">
		<LandingFooter class="mt-16" />
	</div>
</div>
