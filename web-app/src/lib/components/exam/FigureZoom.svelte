<script lang="ts">
	// A question's figure, full screen: fitted to the screen, or at its stored size in a box that
	// scrolls both ways (laptops have no pinch gesture). QuestionStem mounts a fresh one each time
	// the figure is opened, so a picture that failed to load is tried again.
	import ZoomIn from '@lucide/svelte/icons/zoom-in';
	import ZoomOut from '@lucide/svelte/icons/zoom-out';
	import Modal from '#lib/components/common/Modal.svelte';
	import { Button } from '#lib/components/ui/button/index.js';
	import type { FigureRef } from '#lib/types.js';
	import { cn } from '#lib/utils.js';
	import { figureSrcset } from './figure.js';

	interface Props {
		open: boolean;
		figure: FigureRef;
		/** The same text the question's own image has */
		alt: string;
		title: string;
		/**
		 * The copy the question already shows. It stands in while the larger one loads, and stays
		 * when that one can't load (offline in the middle of an exam).
		 */
		preview?: string;
		/** The page's live announcement (time warnings, saving): see Modal */
		announcement?: string;
	}

	let { open = $bindable(), figure, alt, title, preview, announcement }: Props = $props();

	let actual = $state(false);
	let loaded = $state(false);
	let usePreview = $state(false);
	let failed = $state(false);

	/** The picture's box on screen */
	let boxWidth = $state(0);
	let boxHeight = $state(0);
	// A small picture already fills a big screen at more than its stored size, so "actual size"
	// would only shrink it: the switch shows only when it makes the picture bigger.
	const canEnlarge = $derived(
		!failed &&
			boxWidth > 0 &&
			(actual || Math.min(boxWidth / figure.width, boxHeight / figure.height) < 1)
	);

	function onerror(event: Event) {
		const tried = (event.currentTarget as HTMLImageElement).currentSrc;
		if (preview && !usePreview && preview !== tried) usePreview = true;
		else failed = true;
	}
</script>

<Modal variant="full" {title} {announcement} bind:open>
	<!-- White in dark mode too: the figures are scans, black on white. In actual size the box takes
	     focus, so the arrow keys can scroll it in every browser. -->
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<div
		bind:clientWidth={boxWidth}
		bind:clientHeight={boxHeight}
		class={cn(
			'flex min-h-0 flex-1 overflow-auto overscroll-contain rounded-xl',
			failed ? 'bg-muted' : 'bg-white'
		)}
		role={actual && !failed ? 'region' : undefined}
		aria-label={actual && !failed ? `${title}, actual size` : undefined}
		tabindex={actual && !failed ? 0 : undefined}
	>
		{#if failed}
			<div
				role="alert"
				class="m-auto flex max-w-[60ch] flex-col gap-2 p-6 text-center text-sm text-muted-foreground"
			>
				<p>{alt}</p>
				<p class="font-medium text-foreground">
					The picture did not load. Close this and try again.
				</p>
			</div>
		{:else}
			<img
				sizes={usePreview
					? undefined
					: actual
						? `${figure.width}px`
						: '(min-width: 90rem) 90rem, 100vw'}
				srcset={usePreview ? undefined : figureSrcset(figure)}
				src={usePreview ? preview : figure.url}
				width={figure.width}
				height={figure.height}
				{alt}
				class={actual ? 'm-auto max-w-none flex-none' : 'size-full object-contain'}
				style:background={preview && !loaded
					? `url("${preview}") center / contain no-repeat`
					: undefined}
				onload={() => (loaded = true)}
				{onerror}
			/>
		{/if}
	</div>
	<div
		class={cn('flex-none items-center gap-3', canEnlarge ? 'flex' : 'hidden pointer-coarse:flex')}
	>
		{#if canEnlarge}
			<Button
				variant="secondary"
				class="h-11 rounded-full px-5 has-data-[icon=inline-start]:pl-4"
				onclick={() => (actual = !actual)}
			>
				{#if actual}
					<ZoomOut data-icon="inline-start" /> Fit to screen
				{:else}
					<ZoomIn data-icon="inline-start" /> Show actual size
				{/if}
			</Button>
		{/if}
		{#if !failed}
			<p class="hidden text-sm text-muted-foreground pointer-coarse:block">Pinch to zoom.</p>
		{/if}
	</div>
</Modal>
