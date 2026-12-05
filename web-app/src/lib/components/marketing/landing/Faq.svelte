<script lang="ts">
	import { FAQ } from '#lib/components/marketing/landing/content.js';
	import { reveal } from '#lib/components/marketing/landing/reveal.js';
	import { cn } from '#lib/utils.js';

	let { class: className }: { class?: string } = $props();

	let head = $state('');
	let list = $state('');

	/** One printed oval per question; it shades while that question is open. */
	let opened = $state(FAQ.items.map(() => false));
	const num = (i: number) => String(i + 1).padStart(2, '0');
</script>

<!-- Narrow sticky column (heading and an answer row, one oval per question, shaded as each
     is opened), wide accordion beside it. -->
<section
	id="faq"
	aria-labelledby="faq-title"
	class={cn(
		'faq mx-auto grid w-full max-w-[1200px] scroll-mt-24 gap-8 py-16 sm:py-24 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.6fr)] lg:gap-16',
		className
	)}
>
	<div
		class={['head flex flex-col gap-6 self-start lg:sticky lg:top-28', head]}
		{@attach reveal((c) => (head = c))}
	>
		<h2
			id="faq-title"
			class="part text-[clamp(1.75rem,3.8vw,2.75rem)] leading-[1.05] font-semibold tracking-[-0.045em] text-balance"
			style:--i={0}
		>
			{FAQ.heading}
		</h2>
		<div class="part flex flex-wrap items-center gap-x-2 gap-y-3" style:--i={1} aria-hidden="true">
			{#each FAQ.items as item, i (item.q)}
				<span class="fo" data-on={opened[i] || undefined}>
					<span class="ink"></span>
					<span class="num">{i + 1}</span>
				</span>
			{/each}
		</div>
	</div>

	<div class={['list', list]} {@attach reveal((c) => (list = c), 1800)}>
		{#each FAQ.items as item, i (item.q)}
			<details
				class="qa part relative"
				style:--i={i}
				ontoggle={(e) => (opened[i] = e.currentTarget.open)}
			>
				<summary
					class="flex min-h-14 cursor-pointer items-center justify-between gap-5 rounded-md py-4 text-base font-semibold tracking-[-0.01em] text-balance sm:text-lg"
				>
					<span class="flex items-baseline gap-3">
						<span
							class="w-6 shrink-0 text-[0.8125rem] font-medium text-muted-foreground tabular-nums"
							aria-hidden="true">{num(i)}</span
						>
						<span>{item.q}</span>
					</span>
					<span class="pm relative size-4 shrink-0 text-muted-foreground" aria-hidden="true"></span>
				</summary>
				<p
					class="max-w-[62ch] pr-9 pb-6 pl-9 text-[0.9375rem] leading-relaxed text-pretty text-muted-foreground"
				>
					{item.a}
				</p>
			</details>
		{/each}
	</div>
</section>

<style>
	.faq {
		--e: cubic-bezier(0.2, 0, 0, 1);
	}

	summary {
		list-style: none;
	}
	summary::-webkit-details-marker {
		display: none;
	}

	/* Separators: one quiet solid hairline, the same tone in both themes. */
	.qa::before,
	.qa:last-child::after {
		content: '';
		position: absolute;
		inset-inline: 0;
		height: 1px;
		background: color-mix(in oklab, var(--foreground, #18171d) 13%, transparent);
		pointer-events: none;
	}
	.qa::before {
		top: 0;
	}
	.qa:last-child::after {
		bottom: 0;
	}

	/* The answer row: printed ovals (36 x 26, 1.5px ring) with the question number inside.
	   Opening a question shades its oval; only opacity and transform move. */
	.fo {
		position: relative;
		display: grid;
		place-items: center;
		width: 2.25rem;
		height: 1.625rem;
		border: 1.5px solid var(--muted-foreground, #5c6862);
		border-radius: 50%;
	}
	.fo .num {
		position: relative;
		font-size: 0.6875rem;
		font-weight: 500;
		line-height: 1;
		font-variant-numeric: tabular-nums;
		color: var(--muted-foreground, #5c6862);
	}
	.fo .ink {
		position: absolute;
		inset: 1.5px;
		border-radius: 50%;
		background: var(--foreground, #18171d);
		opacity: 0;
		transform: rotate(-4deg) scale(0.4);
	}
	.fo[data-on] .ink {
		opacity: 1;
		transform: rotate(-4deg) scale(1);
	}
	.fo[data-on] .num {
		color: var(--background, #ffffff);
	}
	@media (prefers-reduced-motion: no-preference) {
		.fo .ink {
			transition:
				opacity 140ms var(--e),
				transform 220ms var(--e);
		}
	}

	/* Plus that becomes a minus: the vertical stroke folds away. */
	.pm::before,
	.pm::after {
		content: '';
		position: absolute;
		inset: 50% 0 auto;
		height: 2px;
		margin-top: -1px;
		border-radius: 2px;
		background: currentColor;
		transition: transform 280ms var(--e);
	}
	.pm::after {
		transform: rotate(90deg);
	}
	.qa[open] .pm::after {
		transform: rotate(90deg) scaleX(0);
	}

	/* Open: the height changes at once; only the answer moves (opacity and transform). */
	@media (prefers-reduced-motion: no-preference) {
		.qa[open] > p {
			animation: answer-in 280ms var(--e);
		}
	}
	@keyframes answer-in {
		from {
			opacity: 0;
			transform: translateY(-6px);
		}
	}

	/* Entrance: prefixed start and end states so they win the cascade. */
	.head.arm .part,
	.list.arm .part {
		opacity: 0;
		transform: translateY(14px);
	}
	.head.arm.in .part,
	.list.arm.in .part {
		opacity: 1;
		transform: none;
		transition:
			opacity 480ms var(--e),
			transform 680ms var(--e);
		transition-delay: calc(var(--i) * 70ms);
	}
	.head.arm.in.done .part,
	.list.arm.in.done .part {
		transition-delay: 0ms;
	}
</style>
