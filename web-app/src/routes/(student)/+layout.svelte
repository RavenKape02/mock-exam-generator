<script lang="ts">
	import AuthGate from '#lib/components/auth/AuthGate.svelte';
	import AppShell from '#lib/components/shell/AppShell.svelte';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	<meta
		name="description"
		content="Your Oplan Aral study space: free college and high school entrance mock exams, results by topic, and progress over time."
	/>
</svelte:head>

<AppShell variant="student">
	<AuthGate>
		{@render children()}
	</AuthGate>
</AppShell>
