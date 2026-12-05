<script lang="ts">
	import AppShell from '#lib/components/shell/AppShell.svelte';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	<meta
		name="description"
		content="Oplan Aral researcher view: the question bank, the ready pool of checked questions, and generation runs."
	/>
</svelte:head>

<AppShell variant="admin">
	{@render children()}
</AppShell>
