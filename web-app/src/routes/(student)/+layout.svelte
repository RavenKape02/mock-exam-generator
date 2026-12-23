<script lang="ts">
	import { onMount } from 'svelte';
	import { getClerk } from '#lib/auth/clerk.js';
	import AuthGate from '#lib/components/auth/AuthGate.svelte';
	import AppShell from '#lib/components/shell/AppShell.svelte';
	import { hasLearnKeys } from '#lib/state/learn-storage.js';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	// What Learn left on this device over a week ago goes, also another student's on a shared phone.
	onMount(() => {
		getClerk()
			.then(async ({ user }) => {
				if (!user || !hasLearnKeys()) return;
				const { sweepLearnStorage } = await import('#lib/state/learn-sweep.js');
				sweepLearnStorage(user.id);
			})
			.catch(() => {}); // The next visit tries again.
	});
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
