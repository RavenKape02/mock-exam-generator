<script lang="ts">
	// One choice of a form as one line: its name on the left, its control on the right. The control goes
	// under the name when there is no room, and scrolls in its own box when it is wider than the card.
	import type { Snippet } from 'svelte';

	interface Props {
		label: string;
		/** The id of the control the label is for: a switch, a field, a select */
		for?: string;
		/** An id for the label, for a control that needs aria-labelledby */
		labelId?: string;
		/** A few words under the label. Most rows need none. */
		note?: string;
		noteId?: string;
		children: Snippet;
	}

	let { label, for: target, labelId, note, noteId, children }: Props = $props();
</script>

<div
	class="flex min-h-14 flex-wrap items-center justify-between gap-x-5 gap-y-1.5 border-t py-1.5 first:border-t-0"
>
	<div class="min-w-0 flex-1 basis-20 py-1">
		<svelte:element
			this={target ? 'label' : 'p'}
			for={target}
			id={labelId}
			class="block text-sm font-medium"
		>
			{label}
		</svelte:element>
		{#if note}
			<p id={noteId} class="text-xs leading-relaxed wrap-anywhere text-muted-foreground">{note}</p>
		{/if}
	</div>
	<!-- Not a scroll box around a switch: its tap area is larger than it looks and would add scrollbars. -->
	<div
		class="-m-1 flex max-w-[calc(100%+0.5rem)] overflow-x-auto p-1 has-[>[role=switch]]:overflow-visible [&>[role=switch]]:flex-none"
	>
		{@render children()}
	</div>
</div>
