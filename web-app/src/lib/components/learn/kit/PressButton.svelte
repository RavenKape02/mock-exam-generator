<script lang="ts">
	// The button you can press down: a face on an edge (`.key` in app.css). It is centred; for a row
	// of text pass class="justify-start text-left". A smaller one takes class="min-h-11".
	import type { Snippet } from 'svelte';
	import type { HTMLButtonAttributes } from 'svelte/elements';
	import { cn } from '#lib/utils.js';
	import ChalkMark from '../ChalkMark.svelte';
	import { press } from './press.js';

	interface Props extends Omit<HTMLButtonAttributes, 'class' | 'onclick' | 'children'> {
		children: Snippet;
		onclick?: (event: MouseEvent) => void;
		variant?: 'go' | 'plain' | 'danger';
		/** Can't be pressed now. It keeps its focus and is still read out, unlike `disabled` */
		off?: boolean;
		/** Selected. Leave it out for a button that is not a choice */
		on?: boolean;
		/** Its colour, chalk mark and screen reader words. An `aria-label` would hide those words */
		mark?: 'right' | 'wrong' | null;
		shake?: boolean;
		class?: string;
		el?: HTMLButtonElement;
	}

	let {
		children,
		onclick,
		variant = 'go',
		off = false,
		on,
		mark = null,
		shake = false,
		class: className,
		el = $bindable(),
		...rest
	}: Props = $props();
</script>

<button
	type="button"
	aria-pressed={on}
	{...rest}
	bind:this={el}
	{@attach press}
	aria-disabled={off || undefined}
	data-tone={variant === 'plain' ? undefined : variant}
	data-on={on ? '' : undefined}
	data-mark={mark ?? undefined}
	onclick={(event) => {
		if (off) {
			event.preventDefault();
			event.stopPropagation();
		} else onclick?.(event);
	}}
	class={cn('key w-full', shake && 'animate-shake', className)}
>
	<span class="key-face">
		{@render children()}
		{#if mark}
			<ChalkMark kind={mark} />
			<span class="sr-only">{mark === 'right' ? 'Right answer' : 'Your answer, wrong'}</span>
		{/if}
	</span>
</button>
