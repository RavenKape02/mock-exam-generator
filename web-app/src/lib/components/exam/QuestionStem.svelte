<script lang="ts">
	// Question text plus its figure, if it has one. The figure opens full screen.
	import Maximize2 from '@lucide/svelte/icons/maximize-2';
	import { Button } from '#lib/components/ui/button/index.js';
	import type { Question } from '#lib/types.js';
	import FigureZoom from './FigureZoom.svelte';
	import RichText from './RichText.svelte';
	import { figureAlt, questionLang } from './exam.js';
	import { figureSizes, figureSrcset } from './figure.js';

	interface Props {
		question: Pick<Question, 'stem' | 'figure' | 'language'>;
		id?: string;
		/** The question's number, for the full-screen figure's title */
		n?: number;
		/**
		 * The figure is the page's main image (Take exam shows one question at a time), so it
		 * loads right away at high priority instead of lazily.
		 */
		priority?: boolean;
		/** The figure is open full screen. Bind it to know, or to close it. */
		zoomOpen?: boolean;
		/** The page's live announcement, read out while the figure is open full screen */
		announcement?: string;
	}

	let {
		question,
		id,
		n,
		priority = false,
		zoomOpen = $bindable(false),
		announcement
	}: Props = $props();

	const figure = $derived(question.figure);
	// Without stored alt text, the stem's first sentence, cleaned of markup, names what the
	// figure shows ("The chart below shows …").
	const alt = $derived(figure?.alt || figureAlt(question.stem));

	let image = $state<HTMLImageElement>();
	let zoomButton = $state<HTMLElement | null>(null);
	/** The copy the page already shows, to stand in while the full-screen one loads */
	let preview = $state<string>();
	/** Each opening mounts a fresh viewer. 0: never opened, so none of it is on the page. */
	let session = $state(0);

	function openZoom() {
		preview = image?.naturalWidth ? image.currentSrc : undefined;
		session += 1;
		zoomOpen = true;
	}

	function setZoomOpen(value: boolean) {
		zoomOpen = value;
		if (value) return;
		// The browser puts focus back where it was, which is nowhere after a tap on the picture (or,
		// in Safari, on the button). Not when another dialog (time up, log in) took over.
		requestAnimationFrame(() => {
			if (!document.querySelector('dialog[open]')) zoomButton?.focus({ preventScroll: true });
		});
	}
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
		<!-- The button sits beside the figure, or under one as wide as the card, never on it: on a
		     phone it would hide the end of a short, wide figure. -->
		<div class="flex w-fit max-w-full flex-wrap items-end gap-2">
			<figure class="w-fit max-w-full overflow-hidden rounded-xl border border-border bg-white p-2">
				<!-- The drawn width is worked out from the stored size, never left to the file: with an auto
				     width the picture is 0x0 until it loads, then pushes the answers down under the
				     student's finger. It is the stored width, or less where the tallest height (50dvh or
				     24rem; on laptops 30dvh or 20rem, as in figure.ts MAX_HEIGHT) is reached first. -->
				<!-- Tapping the picture is a shortcut for mouse and touch: it stays an image, read as part
				     of the question, and the button beside it does the same for everyone. -->
				<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
				<img
					bind:this={image}
					sizes={figureSizes(figure)}
					srcset={figureSrcset(figure)}
					src={figure.url}
					width={figure.width}
					height={figure.height}
					loading={priority ? undefined : 'lazy'}
					fetchpriority={priority ? 'high' : undefined}
					{alt}
					style="--fig-w: {figure.width}px; --fig-ratio: {figure.width / figure.height}"
					class="h-auto w-[min(var(--fig-w),50dvh*var(--fig-ratio),24rem*var(--fig-ratio))] max-w-full cursor-zoom-in lg:w-[min(var(--fig-w),30dvh*var(--fig-ratio),20rem*var(--fig-ratio))]"
					onclick={openZoom}
				/>
			</figure>
			<Button
				bind:ref={zoomButton}
				variant="secondary"
				aria-haspopup="dialog"
				class="ml-auto size-11 rounded-full print:hidden"
				onclick={openZoom}
			>
				<Maximize2 aria-hidden="true" />
				<span class="sr-only">Enlarge figure{n === undefined ? '' : ` for question ${n}`}</span>
			</Button>
		</div>
	{/if}
</div>

{#if figure && session}
	{#key session}
		<FigureZoom
			bind:open={() => zoomOpen, setZoomOpen}
			{figure}
			{alt}
			{preview}
			{announcement}
			title={n === undefined ? 'Figure' : `Figure for question ${n}`}
		/>
	{/key}
{/if}
