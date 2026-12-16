<script lang="ts">
	// Modal built on the native <dialog>: focus trap, Escape, top layer and backdrop come from the
	// browser, so no dialog library ships. 'dialog' is centred on larger screens and slides up from
	// the bottom on phones; 'sheet' is always a bottom sheet; 'full' fills the screen (the figure
	// viewer), so it fades in place instead of sliding up, and its content scrolls, not the dialog.
	import type { Snippet } from 'svelte';
	import X from '@lucide/svelte/icons/x';
	import { cn } from '#lib/utils.js';

	interface Props {
		open: boolean;
		title: string;
		description?: string;
		/** Escape, the backdrop and the close button close it (false for must-answer dialogs) */
		dismissable?: boolean;
		variant?: 'dialog' | 'sheet' | 'full';
		/**
		 * Status text to read out while the dialog is open. A modal dialog makes the rest of the
		 * page inert, so the page's own live region is not read meanwhile: pass the same text here.
		 */
		announcement?: string;
		/** Buttons, primary last */
		actions?: Snippet;
		children?: Snippet;
		class?: string;
	}

	let {
		open = $bindable(),
		title,
		description,
		dismissable = true,
		variant = 'dialog',
		announcement,
		actions,
		children,
		class: className
	}: Props = $props();

	const id = $props.id();

	// Keep the element in step with `open`; closing by Escape or the backdrop flows back through onclose.
	function sync(dialog: HTMLDialogElement) {
		if (open && !dialog.open) dialog.showModal();
		else if (!open && dialog.open) dialog.close();
	}

	// A click whose target is the <dialog> itself may be on the backdrop or on the dialog's own
	// padding or the gaps between its children. Only a press and release both outside the box
	// close it, so a click beside a field, or a text selection dragged out of an input, does not.
	let pressedOutside = false;
	function isOutside(dialog: HTMLDialogElement, e: MouseEvent) {
		const box = dialog.getBoundingClientRect();
		return (
			e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom
		);
	}
</script>

<dialog
	{@attach sync}
	data-lenis-prevent
	aria-labelledby="{id}-title"
	aria-describedby={description ? `${id}-desc` : undefined}
	onclose={(e) => {
		// A second Escape can't be cancelled (browser close-watcher), so a must-answer dialog reopens.
		if (!dismissable && open) e.currentTarget.showModal();
		else open = false;
	}}
	oncancel={(e) => {
		if (!dismissable) e.preventDefault();
	}}
	onpointerdown={(e) => {
		pressedOutside = e.target === e.currentTarget && isOutside(e.currentTarget, e);
	}}
	onclick={(e) => {
		const outside = e.target === e.currentTarget && isOutside(e.currentTarget, e);
		if (dismissable && pressedOutside && outside) e.currentTarget.close();
		pressedOutside = false;
	}}
	class={cn(
		'flex-col gap-5 overflow-y-auto bg-card p-6 text-card-foreground shadow-lift open:flex',
		'transition-[opacity,translate,scale,display,overlay] transition-discrete duration-200 ease-enter',
		'opacity-0 open:opacity-100 starting:open:opacity-0',
		'backdrop:bg-[rgb(18_17_24/0.45)] backdrop:opacity-0 backdrop:transition-[opacity,display,overlay] backdrop:transition-discrete backdrop:duration-200 open:backdrop:opacity-100 starting:open:backdrop:opacity-0',
		variant === 'dialog'
			? [
					'm-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md rounded-[var(--radius-card)]',
					'scale-96 open:scale-100 starting:open:scale-96',
					'max-sm:mb-0 max-sm:w-full max-sm:max-w-none max-sm:scale-100 max-sm:rounded-b-none max-sm:pb-[max(1.5rem,env(safe-area-inset-bottom))]',
					'max-sm:translate-y-8 max-sm:open:translate-y-0 max-sm:starting:open:translate-y-8'
				]
			: variant === 'sheet'
				? [
						'mx-auto mt-auto mb-0 max-h-[85dvh] w-full max-w-2xl rounded-t-[var(--radius-card)] pb-[max(1.5rem,env(safe-area-inset-bottom))]',
						'translate-y-8 open:translate-y-0 starting:open:translate-y-8'
					]
				: [
						'm-auto h-[calc(100dvh-1rem)] max-h-none w-[calc(100%-1rem)] max-w-[90rem] gap-3 rounded-[var(--radius-card)] [--pad:0.75rem] sm:[--pad:1rem]',
						// A phone held sideways: keep clear of the camera cut-out and the home bar.
						'pt-[max(var(--pad),env(safe-area-inset-top,0px))] pr-[max(var(--pad),env(safe-area-inset-right,0px))] pb-[max(var(--pad),env(safe-area-inset-bottom,0px))] pl-[max(var(--pad),env(safe-area-inset-left,0px))]',
						'scale-96 open:scale-100 starting:open:scale-96'
					],
		className
	)}
>
	<header class={cn('flex gap-3', variant === 'full' ? 'items-center' : 'items-start')}>
		<div class="flex min-w-0 flex-1 flex-col gap-1.5">
			<h2 id="{id}-title" class="text-lg font-semibold tracking-[-0.02em] text-balance">{title}</h2>
			{#if description}
				<p id="{id}-desc" class="text-sm text-muted-foreground">{description}</p>
			{/if}
		</div>
		{#if dismissable && variant !== 'dialog'}
			<button
				type="button"
				class={cn(
					'grid size-11 flex-none place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground',
					variant === 'sheet' && '-mt-1 -mr-2'
				)}
				aria-label="Close"
				onclick={() => (open = false)}
			>
				<X class="size-4" />
			</button>
		{/if}
	</header>
	{@render children?.()}
	{#if announcement !== undefined}
		<p class="sr-only" aria-live="polite">{announcement}</p>
	{/if}
	{#if actions}
		<div class="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
			{@render actions()}
		</div>
	{/if}
</dialog>
