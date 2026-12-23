<script lang="ts">
	// Lesson text in one line of flow: the bank's markup, with Filipino words read as Filipino. A short
	// formula moves to the next line as one piece, which RichText does not do.
	import { parseText, type TextSegment } from '#lib/components/exam/exam.js';
	import Sup from '#lib/components/exam/Sup.svelte';
	import type { Txt } from '#lib/learn/types.js';
	import { withFormulas } from './formulas.js';

	interface Props {
		text: Txt;
		class?: string;
	}

	let { text, class: className }: Props = $props();

	const parts = $derived(
		(Array.isArray(text) ? text : [text]).map((part) => {
			const [words, lang] = typeof part === 'string' ? [part] : [part.fil, 'fil'];
			// One paragraph and no tables: the lesson check sees to that.
			const segments = parseText(words).flatMap((block) => (Array.isArray(block) ? block : []));
			return { lang, pieces: withFormulas(segments) };
		})
	);
</script>

{#snippet written(list: TextSegment[])}
	{#each list as seg, i (i)}
		{#if seg.sub}<sub>{seg.text}</sub>{:else if seg.sup}<Sup
				text={seg.text}
			/>{:else if seg.underline}<u class="decoration-brand decoration-2 underline-offset-[0.22em]"
				>{seg.text}</u
			>{:else}{seg.text}{/if}
	{/each}
{/snippet}

<!-- Nothing between the parts: a space here would show as one in the text. A formula is a box, not
     `nowrap`: with large text one that is wider than the line still breaks inside. -->
<span class={['whitespace-pre-line', className]}
	>{#each parts as { lang, pieces }, i (i)}<span {lang}
			>{#each pieces as { whole, list }, j (j)}{#if whole}<span class="inline-block"
						>{@render written(list)}</span
					>{:else}{@render written(list)}{/if}{/each}</span
		>{/each}</span
>
