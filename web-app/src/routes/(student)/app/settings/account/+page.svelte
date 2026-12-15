<script lang="ts">
	// Email and password, from Settings: Clerk's own account screen inside the app's shell. Clerk
	// keeps the log-in details, so the email, the password and a linked Google account change there.
	import { resolve } from '$app/paths';
	import ArrowLeft from '@lucide/svelte/icons/arrow-left';
	import PageHeader from '#lib/components/common/PageHeader.svelte';
	import { Button } from '#lib/components/ui/button/index.js';
	import { pill } from '#lib/components/student/styles.js';
	import ClerkProfile from './ClerkProfile.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>Email and password · Oplan Aral</title>
</svelte:head>

<PageHeader title={data.head.title} description={data.head.description}>
	{#snippet actions()}
		<Button variant="secondary" class={pill} href={resolve('app/settings')}>
			<ArrowLeft data-icon="inline-start" /> Back to settings
		</Button>
	{/snippet}
</PageHeader>

<ClerkProfile />
