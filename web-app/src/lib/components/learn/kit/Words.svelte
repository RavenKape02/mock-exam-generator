<script lang="ts">
	// Lesson text in one line of flow: the bank's markup, with Filipino words read as Filipino.
	import RichText from '#lib/components/exam/RichText.svelte';
	import type { Txt } from '#lib/learn/types.js';

	interface Props {
		text: Txt;
		class?: string;
	}

	let { text, class: className }: Props = $props();

	const parts = $derived(Array.isArray(text) ? text : [text]);
</script>

<!-- Nothing between the parts: a space here would show as one in the text. -->
<span class={className}
	>{#each parts as part, i (i)}{#if typeof part === 'string'}<RichText
				text={part}
				inline
			/>{:else}<RichText text={part.fil} lang="fil" inline />{/if}{/each}</span
>
