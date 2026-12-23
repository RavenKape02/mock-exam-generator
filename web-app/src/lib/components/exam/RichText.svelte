<script lang="ts">
	// Question, option and explanation text from the bank: paragraphs, underlined words, sub- and
	// superscripts, and tables.
	import { cn } from '#lib/utils.js';
	import { parseText, type TextSegment } from './exam.js';
	import Sup from './Sup.svelte';

	interface Props {
		text: string;
		class?: string;
		/** Render inline (no paragraphs), for option text */
		inline?: boolean;
		/** Language of the text when it differs from the page's, e.g. `fil` for a Filipino question */
		lang?: string;
	}

	let { text, class: className, inline = false, lang }: Props = $props();

	const blocks = $derived(parseText(text));
	// Inline text (no tables there) joins its paragraphs with a space.
	const joined = $derived(
		blocks
			.filter((block) => Array.isArray(block))
			.flatMap((p, i) => (i ? [{ text: ' ' }, ...p] : p))
	);
</script>

{#snippet segments(list: TextSegment[])}
	{#each list as seg, i (i)}
		{#if seg.sub}<sub>{seg.text}</sub>{:else if seg.sup}<Sup
				text={seg.text}
			/>{:else if seg.underline}<u class="decoration-brand decoration-2 underline-offset-[0.22em]"
				>{seg.text}</u
			>{:else}{seg.text}{/if}
	{/each}
{/snippet}

{#if inline}
	<span {lang} class={cn('whitespace-pre-line', className)}>{@render segments(joined)}</span>
{:else}
	<div {lang} class={cn('flex flex-col gap-3 whitespace-pre-line', className)}>
		{#each blocks as block, i (i)}
			{#if Array.isArray(block)}
				<p>{@render segments(block)}</p>
			{:else}
				<!-- A wide table scrolls inside its own box. The box takes focus so the keyboard can
				     scroll it too (Safari doesn't do that by itself). -->
				<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
				<div
					class="max-w-full self-start overflow-x-auto rounded-xl border border-border"
					role="region"
					aria-label="Table"
					tabindex="0"
				>
					<table
						class="text-left text-sm leading-snug font-normal tracking-normal whitespace-normal"
					>
						<thead class="bg-muted">
							<tr>
								{#each block.head as cell, c (c)}
									{#if cell.length}
										<th scope="col" class="px-3 py-2 align-bottom font-semibold">
											{@render segments(cell)}
										</th>
									{:else}
										<td></td>
									{/if}
								{/each}
							</tr>
						</thead>
						<tbody>
							{#each block.rows as row, r (r)}
								<tr class="border-t border-border">
									{#each row as cell, c (c)}
										<td class="px-3 py-2 align-top tabular">{@render segments(cell)}</td>
									{/each}
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
			{/if}
		{/each}
	</div>
{/if}
