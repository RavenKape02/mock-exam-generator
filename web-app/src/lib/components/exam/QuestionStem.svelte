<script lang="ts">
	// Question text plus its figure, if it has one.
	import type { Question } from '#lib/types.js';
	import RichText from './RichText.svelte';
	import { figureAlt, questionLang } from './exam.js';
	import { figureSizes, figureSrcset } from './figure.js';

	interface Props {
		question: Pick<Question, 'stem' | 'figure' | 'language'>;
		id?: string;
		/**
		 * The figure is the page's main image (Take exam shows one question at a time), so it
		 * loads right away at high priority instead of lazily.
		 */
		priority?: boolean;
	}

	let { question, id, priority = false }: Props = $props();

	const figure = $derived(question.figure);
	// Without stored alt text, the stem's first sentence, cleaned of markup, names what the
	// figure shows ("The chart below shows …").
	const alt = $derived(figure?.alt || figureAlt(question.stem));
</script>

<div class="flex flex-col gap-3">
	<div {id}>
		<RichText
			text={question.stem}
			lang={questionLang(question)}
			class="max-w-[68ch] text-[clamp(1rem,0.95rem+0.3vw,1.125rem)] leading-normal font-medium tracking-[-0.01em]"
		/>
	</div>
	{#if figure}
		<figure class="w-fit max-w-full overflow-hidden rounded-xl border border-border bg-white p-2">
			<!-- Width and height are the stored pixel size, so the image keeps its space while it loads.
			     The max-h classes are mirrored in figure.ts (MAX_HEIGHT), which sizes the srcset. -->
			<img
				sizes={figureSizes(figure)}
				srcset={figureSrcset(figure)}
				src={figure.url}
				width={figure.width}
				height={figure.height}
				loading={priority ? undefined : 'lazy'}
				fetchpriority={priority ? 'high' : undefined}
				{alt}
				class="h-auto max-h-[300px] w-auto max-w-full object-contain lg:max-h-[min(26dvh,300px)]"
			/>
		</figure>
	{/if}
</div>
