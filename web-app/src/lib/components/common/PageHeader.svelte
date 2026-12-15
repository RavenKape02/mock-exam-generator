<script lang="ts">
	import type { Snippet } from 'svelte';
	import { cn } from '#lib/utils.js';
	import { gateHeaderShownFor } from './page-header.js';

	interface Props {
		title: string;
		description?: string;
		/** Extra classes for the description line, e.g. `tabular` when it carries figures */
		descriptionClass?: string;
		/** Buttons or controls on the right */
		actions?: Snippet;
	}

	let { title, description, descriptionClass, actions }: Props = $props();

	// When the auth gate showed this heading while it checked the session, the entrance carries on
	// from where the gate's copy had got to (a negative delay starts it partway; once past its end
	// the heading simply shows).
	const shownFor = gateHeaderShownFor();
</script>

<header
	class="reveal mx-1 mt-2 mb-5 flex flex-wrap items-end justify-between gap-4 md:mb-6"
	style:animation-delay={shownFor === null ? undefined : `-${Math.round(shownFor)}ms`}
>
	<div class="min-w-0">
		<h1
			class="text-[clamp(1.5rem,3vw,2rem)] leading-tight font-semibold tracking-[-0.03em] text-balance"
		>
			{title}
		</h1>
		{#if description}
			<p class={cn('mt-1.5 max-w-[60ch] text-sm text-muted-foreground', descriptionClass)}>
				{description}
			</p>
		{/if}
	</div>
	{#if actions}
		<div class="flex flex-wrap items-center gap-2">{@render actions()}</div>
	{/if}
</header>
