<!--
	The privacy policy and terms of use share this frame: a gradient masthead with the title and
	effective date, a contents card (sticky beside the text from 1024px), and the text on one white
	card at a reading measure. Each page passes its sections in order; each <section> in the page
	needs the same id, tabindex="-1" and an <h2>. The prose styles below reach into that markup.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import Bloom from '#lib/components/brand/Bloom.svelte';

	interface Props {
		title: string;
		summary: string;
		/** ISO date, e.g. 2026-12-06 */
		effective: string;
		/** The same date as people read it, e.g. 6 December 2026 */
		effectiveLabel: string;
		sections: readonly { id: string; title: string }[];
		children: Snippet;
	}

	let { title, summary, effective, effectiveLabel, sections, children }: Props = $props();

	// Smooth scrolling moves the page to the section; this also moves keyboard focus there, so the
	// next Tab continues inside the section instead of back in the contents list.
	function focusSection(id: string) {
		document.getElementById(id)?.focus({ preventScroll: true });
	}
</script>

<div class="mx-auto flex w-full max-w-[1200px] flex-col gap-4">
	<header
		class="relative overflow-hidden rounded-[28px] bg-(image:--hero-gradient) px-5 py-8 sm:px-8 sm:py-12 lg:px-12 lg:py-14"
	>
		<div class="relative flex max-w-[44rem] flex-col gap-3 md:pr-36">
			<h1
				class="text-[clamp(1.875rem,1.4rem+2.4vw,3rem)] leading-[1.08] font-semibold tracking-[-0.035em] text-balance"
			>
				{title}
			</h1>
			<p class="max-w-[60ch] text-base leading-relaxed text-pretty text-foreground/80 sm:text-lg">
				{summary}
			</p>
			<p class="text-sm text-foreground/75">
				Effective <time datetime={effective}>{effectiveLabel}</time>
			</p>
		</div>
		<Bloom size={132} class="absolute top-1/2 right-10 hidden -translate-y-1/2 md:block" />
	</header>

	<div class="flex flex-col gap-4 lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:items-start">
		<nav
			aria-labelledby="contents-heading"
			class="card-surface p-4 sm:p-5 lg:sticky lg:top-4 lg:max-h-[calc(100dvh-2rem)] lg:overflow-y-auto"
		>
			<h2 id="contents-heading" class="text-sm font-semibold tracking-[-0.01em]">Contents</h2>
			<ol class="mt-1.5 grid gap-x-4 sm:grid-cols-2 lg:grid-cols-1">
				{#each sections as section (section.id)}
					<li>
						<a
							href="#{section.id}"
							onclick={() => focusSection(section.id)}
							class="-mx-2 flex min-h-11 items-center rounded-xl px-2 py-1.5 text-[0.9375rem] leading-snug text-pretty text-muted-foreground transition-colors duration-150 hover:bg-muted hover:text-foreground"
						>
							{section.title}
						</a>
					</li>
				{/each}
			</ol>
		</nav>

		<article class="card-surface px-4 py-6 sm:px-8 sm:py-10 lg:px-12">
			<div class="prose">
				{@render children()}
			</div>
		</article>
	</div>
</div>

<style>
	.prose {
		max-width: 68ch;
		font-size: 1rem;
		line-height: 1.7;
		overflow-wrap: break-word;
	}

	.prose :global(section) {
		scroll-margin-top: 1rem;
		outline: none;
	}
	.prose :global(section + section) {
		margin-top: 2.5rem;
		padding-top: 2.5rem;
		border-top: 1px solid var(--border);
	}

	.prose :global(h2) {
		margin-bottom: 0.75rem;
		font-size: clamp(1.25rem, 1.1rem + 0.6vw, 1.5rem);
		font-weight: 600;
		line-height: 1.3;
		letter-spacing: -0.02em;
		text-wrap: balance;
	}
	.prose :global(h3) {
		margin-top: 1.75rem;
		margin-bottom: 0.5rem;
		font-size: 1.0625rem;
		font-weight: 600;
		line-height: 1.4;
		letter-spacing: -0.01em;
		text-wrap: balance;
	}

	.prose :global(p),
	.prose :global(li) {
		text-wrap: pretty;
	}
	.prose :global(:is(p, ul, ol) + :is(p, ul, ol)) {
		margin-top: 0.875rem;
	}

	.prose :global(ul) {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		padding-left: 1.25rem;
		list-style: disc;
	}
	.prose :global(li::marker) {
		color: var(--brand);
	}

	.prose :global(strong) {
		font-weight: 600;
	}

	.prose :global(code) {
		border-radius: var(--radius-sm);
		background: var(--muted);
		padding: 0.1em 0.35em;
		font-size: 0.9em;
	}

	.prose :global(a) {
		color: var(--brand-strong);
		text-decoration: underline;
		text-decoration-thickness: 1px;
		overflow-wrap: anywhere;
	}
	.prose :global(a:hover) {
		text-decoration-thickness: 2px;
	}
</style>
