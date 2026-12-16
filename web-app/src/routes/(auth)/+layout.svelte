<script lang="ts">
	import { resolve } from '$app/paths';
	import Bloom from '#lib/components/brand/Bloom.svelte';
	import Logo from '#lib/components/brand/Logo.svelte';
	// Width-based sources, as <enhanced:img sizes> would make (imgSizes only switches them on).
	import art from '#lib/assets/art/auth-panel.png?imgSizes=50vw&enhanced';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	const ART_MEDIA = '(min-width: 768px)';
	const ART_SIZES = '(min-width: 1024px) 50vw, 40vw';
	// What phones load instead of the art: a 1x1 transparent GIF inlined, so no request at all.
	const NOTHING = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
</script>

<!--
	Split screen for log in and sign up (Clerk's own screens handle email codes and password
	resets). From 768px: art panel left (40% on tablets, 50% on laptops), form right. On phones:
	a short CSS-only band (gradient + Bloom, no image download) above the form. The art is the
	largest thing on screen from 768px, so it loads eagerly with high priority there; its sources
	only match from 768px, and phones get an inlined empty image, so they never fetch it.
-->
<div class="min-h-dvh bg-card md:grid md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:grid-cols-2">
	<!-- Phone band -->
	<div
		class="relative flex h-24 items-start overflow-hidden rounded-b-[var(--radius-card)] bg-(image:--hero-gradient) px-5 pt-[max(1.25rem,env(safe-area-inset-top))] md:hidden"
	>
		<a href={resolve('')} class="relative z-10 -m-1 rounded-xl p-1" aria-label="Oplan Aral home">
			<Logo wordmark size={32} />
		</a>
		<Bloom size={88} class="absolute -right-3 -bottom-8" />
		<Bloom size={40} hue="chalk" class="absolute right-24 bottom-2" />
	</div>

	<!-- Art panel (tablet and up) -->
	<aside class="hidden p-3 md:block" aria-label="About Oplan Aral">
		<div
			class="sticky top-3 h-[calc(100dvh-1.5rem)] overflow-hidden rounded-[var(--radius-card)] bg-(image:--hero-gradient)"
		>
			<picture>
				{#each Object.entries(art.sources) as [format, srcset] (format)}
					<source type="image/{format}" media={ART_MEDIA} {srcset} sizes={ART_SIZES} />
				{/each}
				<img
					src={NOTHING}
					alt=""
					width={art.img.w}
					height={art.img.h}
					fetchpriority="high"
					decoding="async"
					class="absolute inset-0 size-full object-cover object-[50%_65%]"
				/>
			</picture>
			<div
				class="card-surface absolute inset-x-5 top-5 flex max-w-sm flex-col gap-1.5 p-5 lg:inset-x-8 lg:top-8 lg:p-6 [@media(max-height:31rem)]:hidden"
			>
				<p class="text-lg leading-snug font-semibold tracking-[-0.02em] text-balance lg:text-xl">
					Practice like it's exam day.
				</p>
				<p class="text-base leading-relaxed text-pretty text-muted-foreground">
					Free college and high school entrance mock exams from a checked question bank. Each one
					starts with questions you haven't seen, and the next one leans on the topics you missed.
				</p>
			</div>
		</div>
	</aside>

	<!-- Form column -->
	<div
		class="flex min-h-[calc(100dvh-6rem)] flex-col px-5 pt-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-10 md:min-h-dvh md:py-8 lg:px-16"
	>
		<a
			href={resolve('')}
			class="-m-1 hidden w-fit rounded-xl p-1 md:inline-flex"
			aria-label="Oplan Aral home"
		>
			<Logo wordmark size={32} />
		</a>
		<main
			class="flex flex-1 flex-col justify-center py-4 md:py-10 [&_[data-slot=field-label]]:text-base"
		>
			<div class="mx-auto flex w-full max-w-sm flex-col">
				{@render children()}
			</div>
		</main>
		<div
			class="flex flex-col items-center gap-1 text-sm leading-relaxed text-muted-foreground md:flex-row md:flex-wrap md:items-center md:justify-between md:gap-x-4"
		>
			<p class="text-center text-pretty md:text-left">
				Oplan Aral is a free study tool. It is not affiliated with UP, PSHS or DOST.
			</p>
			<nav aria-label="Legal" class="-mx-3 flex">
				<a
					href={resolve('privacy')}
					class="inline-flex min-h-11 items-center rounded-md px-3 underline-offset-4 transition-colors duration-150 hover:text-foreground hover:underline"
				>
					Privacy
				</a>
				<a
					href={resolve('terms')}
					class="inline-flex min-h-11 items-center rounded-md px-3 underline-offset-4 transition-colors duration-150 hover:text-foreground hover:underline"
				>
					Terms
				</a>
			</nav>
		</div>
	</div>
</div>
