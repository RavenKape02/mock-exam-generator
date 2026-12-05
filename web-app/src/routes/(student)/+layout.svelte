<script lang="ts">
	import AppShell from '#lib/components/shell/AppShell.svelte';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	<meta
		name="description"
		content="Your Oplan Aral study space: free UPCAT mock exams, results by topic, and progress over time."
	/>
</svelte:head>

<AppShell variant="student">
	{@render children()}
</AppShell>
