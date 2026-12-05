<script lang="ts">
	import { resolve } from '$app/paths';
	import ArrowRight from '@lucide/svelte/icons/arrow-right';
	import heroEndPortrait from '#lib/assets/landing/hero-end-portrait.webp';
	import heroEnd from '#lib/assets/landing/hero-end.webp';
	import { CLOSING, CTA } from '#lib/components/marketing/landing/content.js';
	import { reveal } from '#lib/components/marketing/landing/reveal.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import { cn } from '#lib/utils.js';

	let { class: className }: { class?: string } = $props();

	let copy = $state('');
</script>

<!-- Board world, always dark: the settled board with its chalk oval on the right,
     the copy on the calm left side over a scrim. -->
<section
	id="start"
	aria-labelledby="start-title"
	class={cn(
		'closing relative isolate mx-auto flex w-full max-w-[1200px] scroll-mt-24 overflow-hidden rounded-[28px] md:min-h-[30rem] md:items-center lg:min-h-[34rem]',
		className
	)}
>
	<picture>
		<source
			media="(max-width: 767px)"
			srcset={heroEndPortrait}
			type="image/webp"
			width="603"
			height="1072"
		/>
		<img
			data-oval-frame="closing"
			src={heroEnd}
			alt=""
			width="1920"
			height="1072"
			loading="lazy"
			decoding="async"
			class="absolute inset-0 -z-30 size-full object-cover object-center"
		/>
	</picture>
	<div class={['glow pointer-events-none absolute -z-20', copy]} aria-hidden="true"></div>
	<div class="scrim pointer-events-none absolute inset-0 -z-10" aria-hidden="true"></div>

	<div
		class={[
			'copy flex w-full flex-col items-start gap-4 px-6 pt-10 pb-[min(108vw,27rem)] sm:px-10 md:w-[54%] md:py-16 lg:w-[48%] lg:px-14',
			copy
		]}
		{@attach reveal((c) => (copy = c))}
	>
		<h2
			id="start-title"
			class="part max-w-[18ch] text-[clamp(1.85rem,4.2vw,3rem)] leading-[1.04] font-semibold tracking-[-0.045em] text-balance"
			style:--i={0}
		>
			{CLOSING.line}
		</h2>
		<p class="part max-w-[38ch] text-base leading-relaxed text-pretty sm:text-lg" style:--i={1}>
			{CLOSING.sub}
		</p>
		<div class="part mt-2 flex flex-wrap items-center gap-2.5" style:--i={2}>
			<Button
				href={resolve('signup')}
				class="h-12 rounded-full bg-[color:var(--chalk,#EDF2EF)] px-6 text-base text-[color:var(--board-scrim,#0F241D)] hover:bg-[color:var(--chalk-muted,#A9BFB4)] focus-visible:ring-[color:var(--lit-green,#4CC28A)]"
			>
				{CTA.primary}
				<ArrowRight data-icon="inline-end" />
			</Button>
			<Button
				href={resolve('login')}
				variant="ghost"
				class="h-12 rounded-full border-[color:var(--chalk-muted,#A9BFB4)]/40 px-6 text-base text-[color:var(--chalk,#EDF2EF)] hover:bg-[color:var(--board-panel,#21473A)] hover:text-[color:var(--chalk,#EDF2EF)] focus-visible:ring-[color:var(--lit-green,#4CC28A)] dark:hover:bg-[color:var(--board-panel,#21473A)]"
			>
				{CTA.logIn}
			</Button>
		</div>
	</div>
</section>

<style>
	.closing {
		--e: cubic-bezier(0.2, 0, 0, 1);
		background-color: var(--board, #18382d);
		color: var(--chalk, #edf2ef);
	}
	.copy p {
		color: var(--chalk-muted, #a9bfb4);
	}

	/* Phones: copy on top, the portrait crop's oval below it. */
	.scrim {
		background: linear-gradient(
			180deg,
			color-mix(in srgb, var(--board-scrim, #0f241d) 92%, transparent) 0%,
			color-mix(in srgb, var(--board-scrim, #0f241d) 78%, transparent) 42%,
			transparent 66%
		);
	}
	.glow {
		left: 15%;
		top: 52%;
		width: 70%;
		height: 40%;
		background: radial-gradient(
			closest-side,
			color-mix(in srgb, var(--chalk, #edf2ef) 14%, transparent),
			transparent
		);
		opacity: 0.4;
	}

	/* Wider: copy on the calm left, the oval at about 64% across stays clear. */
	@media (min-width: 768px) {
		.scrim {
			background: linear-gradient(
				90deg,
				color-mix(in srgb, var(--board-scrim, #0f241d) 90%, transparent) 0%,
				color-mix(in srgb, var(--board-scrim, #0f241d) 72%, transparent) 38%,
				transparent 60%
			);
		}
		.glow {
			left: 46%;
			top: 30%;
			width: 36%;
			height: 64%;
		}
	}

	/* Entrance: prefixed start and end states so they win the cascade. */
	.copy.arm .part {
		opacity: 0;
		transform: translateY(16px);
	}
	.copy.arm.in .part {
		opacity: 1;
		transform: none;
		transition:
			opacity 560ms var(--e),
			transform 760ms var(--e);
		transition-delay: calc(var(--i) * 130ms);
	}
	.copy.arm.in.done .part {
		transition-delay: 0ms;
	}

	/* Living element (whisper level): chalk light breathing over the oval, only while on screen. */
	@keyframes breathe {
		0%,
		100% {
			opacity: 0.4;
		}
		50% {
			opacity: 1;
		}
	}
	@media (prefers-reduced-motion: no-preference) {
		.glow.in {
			animation: breathe 7s ease-in-out infinite;
			animation-delay: -2.5s;
			animation-play-state: paused;
		}
		.glow.in.live {
			animation-play-state: running;
		}
	}
</style>
