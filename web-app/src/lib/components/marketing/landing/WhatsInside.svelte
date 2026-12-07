<script lang="ts">
	import { EXAMS, WHATS_INSIDE } from '#lib/components/marketing/landing/content.js';
	import type { ExamLevel } from '#lib/types.js';
	import { reveal } from '#lib/components/marketing/landing/reveal.js';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import { cn } from '#lib/utils.js';

	let { class: className }: { class?: string } = $props();

	const exams = (Object.keys(EXAMS) as ExamLevel[]).map((id) => ({ id, ...EXAMS[id] }));

	let head = $state('');
	let list = $state('');
</script>

<!-- The exams as admission tickets. Its own skeleton, so it never echoes the sections around it:
     a centred heading stack on top, then the two tickets side by side from lg (stacked below).
     Each ticket stands upright: the stub (badge, exam name, who it is for) on top, a perforation
     across with a notch at each edge, and the four subjects underneath. From lg the tickets share
     row tracks (subgrid), so both perforations sit on one line. -->
<section
	id="inside"
	aria-labelledby="inside-title"
	class={cn(
		'inside mx-auto flex w-full max-w-[1200px] scroll-mt-24 flex-col gap-8 pt-16 pb-8 sm:gap-12 sm:pt-24 sm:pb-10 lg:gap-14 lg:pb-6',
		className
	)}
>
	<div
		class={['head flex flex-col gap-4 lg:items-center lg:text-center', head]}
		{@attach reveal((c) => (head = c))}
	>
		<h2
			id="inside-title"
			class="part text-[clamp(2rem,5vw,3.75rem)] leading-[1] font-semibold tracking-[-0.05em] text-balance"
			style:--i={0}
		>
			{WHATS_INSIDE.heading}
		</h2>
		<p
			class="part max-w-[56ch] text-base leading-relaxed text-pretty text-muted-foreground sm:text-lg"
			style:--i={1}
		>
			{WHATS_INSIDE.intro}
		</p>
	</div>

	<div
		class={[
			'list flex flex-col gap-4 sm:gap-5 lg:grid lg:grid-cols-2 lg:grid-rows-[auto_auto] lg:gap-x-6 lg:gap-y-0',
			list
		]}
		{@attach reveal((c) => (list = c))}
	>
		{#each exams as exam, i (exam.id)}
			<!-- No drop-shadow: it pooled inside the notches. The open ticket lifts by fill and a
			     hairline rim instead (paper white in light, a raised board panel in dark). The fill
			     and rim live on two masked plates (stub, body), so the notches cut them while the
			     words and the redrawn notch arcs stay unmasked. -->
			<article
				class={[
					'part ticket relative flex flex-col lg:row-span-2 lg:grid lg:grid-rows-subgrid lg:gap-0',
					exam.open
						? 'open text-card-foreground [--rim:rgb(24_23_29/0.11)] dark:text-[var(--chalk,#edf2ef)] dark:[--border:rgb(237_242_239/0.14)] dark:[--muted-foreground:var(--chalk-muted,#a9bfb4)] dark:[--rim:rgb(237_242_239/0.16)]'
						: 'soon text-muted-foreground'
				]}
				style:--i={i}
			>
				{#snippet plate()}
					<span
						class={[
							'plate',
							exam.open
								? 'border border-[var(--rim)] bg-card dark:bg-[var(--board-panel,#21473a)]'
								: 'border-[1.5px] border-dashed border-muted-foreground/45'
						]}
						aria-hidden="true"
					></span>
				{/snippet}

				<div class="stub relative flex flex-col items-start gap-4 p-6 pb-7 sm:p-8 sm:pb-9">
					{@render plate()}
					<Badge class="relative" variant={exam.open ? 'default' : 'secondary'}>
						{#if exam.open}
							<span class="pulse relative size-1.5 rounded-full bg-brand" aria-hidden="true"></span>
						{/if}
						{WHATS_INSIDE.badge(exam.open)}
					</Badge>
					<!-- From lg the stubs share a row; mt-auto puts any spare height above the name,
					     so the words sit on the perforation instead of over an empty band. -->
					<h3
						class="relative text-[clamp(2.25rem,4vw,3.25rem)] leading-[0.95] font-semibold tracking-[-0.05em] text-balance lg:mt-auto"
					>
						{exam.name}
					</h3>
					<p
						class="relative max-w-[40ch] text-[0.9375rem] leading-relaxed text-pretty text-muted-foreground"
					>
						{exam.audience}
						{#if exam.note}
							{exam.note}
						{/if}
					</p>
					<!-- The notch cut-outs remove the rim there; these redraw it, a quarter per side. -->
					<span class="arc arc-l" aria-hidden="true"></span>
					<span class="arc arc-r" aria-hidden="true"></span>
				</div>

				<div class="body relative p-6 pt-5 sm:p-8 sm:pt-6">
					{@render plate()}
					<ul class="relative grid w-full grid-cols-1 gap-x-6 min-[440px]:grid-cols-2">
						{#each exam.subjects as subject (subject)}
							<li class="rule flex min-h-12 items-center gap-3 py-2 text-[0.9375rem]">
								<!-- A printed answer-sheet ring, not the subject colour: keeps amber off the
								     screen the yellow oval is on, and pink out of the page. -->
								<span
									class={[
										'h-2.5 w-3.5 shrink-0 rounded-full border-[1.5px] border-current text-muted-foreground',
										!exam.open && 'opacity-70'
									]}
									aria-hidden="true"
								></span>
								{subject}
							</li>
						{/each}
					</ul>
					<span class="arc arc-l" aria-hidden="true"></span>
					<span class="arc arc-r" aria-hidden="true"></span>
				</div>
			</article>
		{/each}
	</div>
</section>

<style>
	.inside {
		--e: cubic-bezier(0.2, 0, 0, 1);
	}

	.ticket {
		--notch: 11px;
		--arc-w: 1px;
		--arc-s: solid;
		--arc-c: var(--rim);
		--plate-r: var(--radius-card, 1rem);
	}
	.soon {
		--arc-w: 1.5px;
		--arc-s: dashed;
		--arc-c: color-mix(in oklab, currentColor 45%, transparent);
	}

	/* The ticket's fill and rim, split at the perforation. Each half has no rim on the shared
	   edge, and a quarter-circle bite at both ends of it; together the bites make the notches.
	   The stub plate runs 1px under the body so no seam shows between the fills. */
	.plate {
		position: absolute;
		inset: 0;
		pointer-events: none;
	}
	.stub .plate {
		bottom: -1px;
		border-bottom-width: 0;
		border-radius: var(--plate-r) var(--plate-r) 0 0;
		mask:
			radial-gradient(
				circle at 0 calc(100% - 1px),
				transparent var(--notch),
				#000 calc(var(--notch) + 0.5px)
			),
			radial-gradient(
				circle at 100% calc(100% - 1px),
				transparent var(--notch),
				#000 calc(var(--notch) + 0.5px)
			);
		mask-composite: intersect;
	}
	.body .plate {
		border-top-width: 0;
		border-radius: 0 0 var(--plate-r) var(--plate-r);
		mask:
			radial-gradient(circle at 0 0, transparent var(--notch), #000 calc(var(--notch) + 0.5px)),
			radial-gradient(circle at 100% 0, transparent var(--notch), #000 calc(var(--notch) + 0.5px));
		mask-composite: intersect;
	}

	/* Perforation along the top of the body: a row of punched holes from notch to notch.
	   ::after so it paints over the body plate. */
	.body::after {
		content: '';
		position: absolute;
		top: -1px;
		inset-inline: calc(var(--notch) + 0.625rem);
		height: 2px;
		background-image: radial-gradient(circle, currentColor 0 1px, transparent 1.5px);
		background-size: 8px 2px;
		background-repeat: repeat-x;
		opacity: 0.35;
		pointer-events: none;
	}
	.soon .body::after {
		opacity: 0.55;
	}

	/* Subject rows: a thin printed rule above each. */
	.rule {
		border-top: 1px solid var(--border, #e3e8e5);
	}
	.soon .rule {
		border-top-color: color-mix(in oklab, var(--muted-foreground, #5c6862) 25%, transparent);
	}

	/* Notch rims: each is a quarter circle centred on the perforation line at the ticket edge. */
	.arc {
		position: absolute;
		width: var(--notch);
		height: var(--notch);
		border: 0 var(--arc-s) var(--arc-c);
		pointer-events: none;
	}
	.stub .arc {
		bottom: 0;
		border-top-width: var(--arc-w);
	}
	.stub .arc-l {
		left: 0;
		border-right-width: var(--arc-w);
		border-top-right-radius: var(--notch);
	}
	.stub .arc-r {
		right: 0;
		border-left-width: var(--arc-w);
		border-top-left-radius: var(--notch);
	}
	.body .arc {
		top: 0;
		border-bottom-width: var(--arc-w);
	}
	.body .arc-l {
		left: 0;
		border-right-width: var(--arc-w);
		border-bottom-right-radius: var(--notch);
	}
	.body .arc-r {
		right: 0;
		border-left-width: var(--arc-w);
		border-bottom-left-radius: var(--notch);
	}

	/* Entrance: prefixed start and end states so they win the cascade. */
	.head.arm .part,
	.list.arm .part {
		opacity: 0;
		transform: translateY(16px);
	}
	.head.arm.in .part,
	.list.arm.in .part {
		opacity: 1;
		transform: none;
		transition:
			opacity 520ms var(--e),
			transform 720ms var(--e);
		transition-delay: calc(var(--i) * 140ms);
	}
	.head.arm.in.done .part,
	.list.arm.in.done .part {
		transition-delay: 0ms;
	}

	/* Living element (whisper level): the "open" dot gives off a slow halo while on screen.
	   The halo is a pseudo-element at full strength; only its opacity and scale move. */
	.pulse::after {
		content: '';
		position: absolute;
		inset: 0;
		border-radius: inherit;
		background: inherit;
		opacity: 0;
	}
	@keyframes halo {
		0% {
			opacity: 0.7;
			transform: scale(1);
		}
		70%,
		100% {
			opacity: 0;
			transform: scale(2.4);
		}
	}
	@media (prefers-reduced-motion: no-preference) {
		.list.in .pulse::after {
			animation: halo 4.8s var(--e) infinite;
			animation-delay: -1.6s;
			animation-play-state: paused;
		}
		.list.in.live .pulse::after {
			animation-play-state: running;
		}
	}
</style>
