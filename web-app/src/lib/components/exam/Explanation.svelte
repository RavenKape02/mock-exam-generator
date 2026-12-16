<script lang="ts">
	// The explanation under a question: a heading, then the bank's text, or a short note when the
	// question has none yet. Review uses it; practice mode and the admin preview reuse it.
	import RichText from './RichText.svelte';

	interface Props {
		/** The question's explanation; null or empty shows `empty` instead */
		text: string | null;
		/** Heading level, so the block fits the page's outline */
		level?: 2 | 3;
		title?: string;
		/** Shown when there is no explanation */
		empty?: string;
	}

	let { text, level = 2, title = 'Explanation', empty = 'No explanation yet.' }: Props = $props();
</script>

<section class="rounded-2xl bg-muted p-4">
	<svelte:element this={`h${level}`} class="mb-1.5 text-sm font-semibold">{title}</svelte:element>
	{#if text}
		<RichText {text} class="max-w-[68ch] text-sm leading-relaxed text-foreground/85" />
	{:else}
		<p class="text-sm text-muted-foreground">{empty}</p>
	{/if}
</section>
