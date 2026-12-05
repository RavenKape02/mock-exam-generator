<script lang="ts">
	import AuthGate from '#lib/components/auth/AuthGate.svelte';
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
	<AuthGate admin>
		{@render children()}
	</AuthGate>
</AppShell>
