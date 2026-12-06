<script lang="ts">
	import AuthGate from '#lib/components/auth/AuthGate.svelte';
	import AppShell from '#lib/components/shell/AppShell.svelte';
	import { account } from '#lib/state/account.svelte.js';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	// A student who opens an admin link sees the gate's "no access" card in the student shell,
	// not the admin navigation, whose every link leads back to that card.
	const variant = $derived(account.me && account.me.role !== 'admin' ? 'student' : 'admin');
</script>

<svelte:head>
	<meta
		name="description"
		content="Oplan Aral researcher view: the question bank, the ready pool of checked questions, generation runs and students' question reports."
	/>
</svelte:head>

<AppShell {variant}>
	<AuthGate admin>
		{@render children()}
	</AuthGate>
</AppShell>
