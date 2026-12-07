<script lang="ts">
	import { resolve } from '$app/paths';
	import ArrowRight from '@lucide/svelte/icons/arrow-right';
	import { Button } from '#lib/components/ui/button/index.js';
	import ChalkSketch, {
		type SketchName
	} from '#lib/components/marketing/landing/ChalkSketch.svelte';
	import { CTA, HOW_IT_WORKS } from '#lib/components/marketing/landing/content.js';
	import { reveal } from '#lib/components/marketing/landing/reveal.js';
	import { cn } from '#lib/utils.js';

	let { class: className }: { class?: string } = $props();

	const sketches: SketchName[] = ['sheet', 'check', 'loop'];
	const bubbles = [0, 1, 2, 3];

	let head = $state('');
	let rows = $state(['', '', '']);
</script>

{#snippet cta(extra: string)}
	<div class={['flex flex-col items-start gap-3', extra]}>
		<Button href={resolve('signup')} class="h-12 rounded-full px-6 text-base">
			{CTA.primary}
			<ArrowRight data-icon="inline-end" />
		</Button>
		<p class="text-sm text-pretty text-muted-foreground">{CTA.micro}</p>
	</div>
{/snippet}

<!--
	Wide split: the answer-sheet strip on the left; on the right a column (heading, intro, then the
	primary CTA) that carries the reader from the steps to sign-up. From lg the column sits level
	with the middle of the strip, so no dead block opens under the CTA, and it is sticky (clearing
	the fixed header) for viewports shorter than the strip: it rides down to the strip's foot.
	Phones stack the heading first and put the CTA after the steps.
-->
<section
	id="how"
	aria-labelledby="how-title"
	class={cn(
		'how mx-auto grid w-full max-w-[1200px] scroll-mt-24 gap-8 py-16 sm:py-24 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:gap-14',
		className
	)}
>
	<div
		class={[
			'head flex flex-col gap-4 self-start lg:sticky lg:top-24 lg:col-start-2 lg:row-start-1 lg:self-center lg:py-4',
			head
		]}
		{@attach reveal((c) => (head = c))}
	>
		<h2
			id="how-title"
			class="part text-[clamp(1.75rem,3.8vw,2.75rem)] leading-[1.05] font-semibold tracking-[-0.045em] text-balance"
			style:--i={0}
		>
			<span class="relative inline-block pb-1">
				{HOW_IT_WORKS.heading}
				<svg
					class="rule absolute inset-x-0 -bottom-1.5 h-3 w-full text-brand"
					viewBox="0 0 200 12"
					preserveAspectRatio="none"
					aria-hidden="true"
					focusable="false"
				>
					<path d="M3 8C40 5 90 4.4 140 6C165 6.8 184 6 197 4" pathLength="1" />
				</svg>
			</span>
		</h2>
		<p
			class="part max-w-[34ch] text-base leading-relaxed text-pretty text-muted-foreground sm:text-lg"
			style:--i={1}
		>
			{HOW_IT_WORKS.intro}
		</p>
		<div class="part hidden lg:mt-6 lg:block" style:--i={2}>
			{@render cta('')}
		</div>
	</div>

	<!-- One answer-sheet strip: numbered rows, each shading one more bubble than the last. -->
	<ol class="card-surface flex flex-col divide-y lg:col-start-1 lg:row-start-1">
		{#each HOW_IT_WORKS.steps as step, i (step.title)}
			<li
				class={[
					'row grid grid-cols-[2rem_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-3 px-4 py-6 sm:grid-cols-[2.5rem_minmax(0,1fr)_7.5rem] sm:gap-x-6 sm:px-8 sm:py-8',
					rows[i]
				]}
				{@attach reveal((c) => (rows[i] = c), 1800)}
			>
				<span
					class="part text-xl leading-none font-semibold text-muted-foreground tabular"
					style:--i={0}
					aria-hidden="true"
				>
					{i + 1}.
				</span>
				<span class="flex gap-1.5 sm:gap-2" aria-hidden="true">
					{#each bubbles as b (b)}
						<span
							class="bubble relative h-5 w-7 rounded-[50%] border-[1.5px] border-foreground/30 sm:h-7 sm:w-10"
						>
							{#if b <= i}
								<span class="shade absolute -inset-px rounded-[50%] bg-brand" style:--b={b}></span>
							{/if}
						</span>
					{/each}
				</span>
				<ChalkSketch
					name={sketches[i]}
					delay={220}
					class="w-14 text-foreground/70 sm:row-span-2 sm:w-full sm:self-center"
				/>
				<div
					class="part col-span-3 flex flex-col gap-1.5 sm:col-span-1 sm:col-start-2"
					style:--i={1}
				>
					<h3 class="text-lg leading-snug font-semibold tracking-[-0.02em] text-balance sm:text-xl">
						<span class="sr-only">Step {i + 1}:</span>
						{step.title}
					</h3>
					<p
						class="max-w-[52ch] text-[0.9375rem] leading-relaxed text-pretty text-muted-foreground"
					>
						{step.text}
					</p>
				</div>
			</li>
		{/each}
	</ol>

	{@render cta('lg:hidden')}
</section>

<style>
	.how {
		--e: cubic-bezier(0.2, 0, 0, 1);
	}

	.rule {
		overflow: visible;
		fill: none;
		stroke: currentColor;
		stroke-width: 2.6;
		stroke-linecap: round;
		vector-effect: non-scaling-stroke;
	}
	.rule path {
		stroke-dasharray: 1 2;
		vector-effect: non-scaling-stroke;
	}

	/* Entrance: prefixed start and end states so they win the cascade. */
	.head.arm .part,
	.row.arm .part {
		opacity: 0;
		transform: translateY(14px);
	}
	.head.arm.in .part,
	.row.arm.in .part {
		opacity: 1;
		transform: none;
		transition:
			opacity 520ms var(--e),
			transform 720ms var(--e);
		transition-delay: calc(var(--i) * 110ms);
	}
	/* Retire the stagger once settled (one more class than the rule it retires). */
	.head.arm.in.done .part,
	.row.arm.in.done .part {
		transition-delay: 0ms;
	}

	/* The chalk underline draws itself under the heading. */
	.head.arm .rule path {
		stroke-dashoffset: 1.02;
		opacity: 0;
	}
	.head.arm.in .rule path {
		stroke-dashoffset: 0;
		opacity: 1;
		transition:
			stroke-dashoffset 900ms var(--e) 260ms,
			opacity 1ms linear 260ms;
	}

	/* Bubbles shade one after another as the row arrives. */
	.row.arm .shade {
		opacity: 0;
		transform: scale(0.4);
	}
	.row.arm.in .shade {
		opacity: 1;
		transform: none;
		transition:
			opacity 260ms var(--e),
			transform 520ms cubic-bezier(0.34, 1.45, 0.64, 1);
		transition-delay: calc(240ms + var(--b) * 130ms);
	}

	/* Living element (whisper level): the underline breathes while on screen. */
	@keyframes breathe {
		0%,
		100% {
			opacity: 1;
		}
		50% {
			opacity: 0.45;
		}
	}
	@media (prefers-reduced-motion: no-preference) {
		.head.done .rule {
			animation: breathe 6.5s ease-in-out infinite;
			animation-delay: -0.4s;
			animation-play-state: paused;
		}
		.head.done.live .rule {
			animation-play-state: running;
		}
	}
</style>
