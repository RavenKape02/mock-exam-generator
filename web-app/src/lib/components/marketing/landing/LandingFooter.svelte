<script lang="ts">
	import { resolve } from '$app/paths';
	import Logo from '#lib/components/brand/Logo.svelte';
	import { CTA, FOOTER } from '#lib/components/marketing/landing/content.js';
	import { cn } from '#lib/utils.js';

	let { class: className }: { class?: string } = $props();

	const link =
		'inline-flex min-h-11 items-center rounded-md px-3 transition-colors duration-150 hover:text-foreground';
</script>

<footer
	class={cn(
		'mx-auto flex w-full max-w-[1200px] flex-col gap-5 border-t pt-8 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-sm text-muted-foreground sm:flex-row sm:items-start sm:justify-between',
		className
	)}
>
	<div class="flex flex-col gap-3">
		<Logo wordmark size={28} />
		<p class="max-w-[46ch] leading-relaxed text-pretty">{FOOTER.blurb}</p>
	</div>
	<nav aria-label="Footer" class="-ml-3 flex flex-wrap gap-x-1 sm:-mr-3 sm:ml-0 sm:justify-end">
		<a href={resolve('login')} class={link}>{CTA.logIn}</a>
		<a href={resolve('signup')} class={link}>{CTA.signUp}</a>
		<a href={resolve('privacy')} class={link}>Privacy</a>
		<a href={resolve('terms')} class={link}>Terms</a>
	</nav>
</footer>
