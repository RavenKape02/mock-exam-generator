<script lang="ts">
	// An empty list in the admin pages: one line, and a button when there is something to do.
	import { Button } from '#lib/components/ui/button/index.js';

	interface Props {
		text: string;
		action?: string;
		onclick?: () => void;
	}

	let { text, action, onclick }: Props = $props();
</script>

<div class="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 px-4 py-6 text-center">
	<p class="text-sm text-muted-foreground">{text}</p>
	{#if action}
		<Button variant="outline" class="h-11 rounded-full px-4 pointer-fine:h-9" {onclick}>
			{action}
		</Button>
	{/if}
</div>
