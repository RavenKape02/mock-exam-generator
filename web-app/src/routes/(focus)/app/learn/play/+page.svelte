<script lang="ts">
	// The lesson player's page, for a lesson, a Quick 5 or a Daily review. One address for all three
	// on purpose: code that three pages share goes into the file every page loads.
	import { page } from '$app/state';
	import Message from './Message.svelte';
	import { readRequest, runKey, titleOf } from './request.js';
	import Run from './Run.svelte';

	const key = $derived(runKey(page.url.searchParams));
	const request = $derived(readRequest(key));
</script>

<svelte:head>
	<title>{request ? titleOf(request) : 'Learn'} · Oplan Aral</title>
</svelte:head>

<!-- "Try Quick 5" and the browser's Back stay on this page, so each run gets a fresh one. -->
{#key key}
	{#if request}
		<Run {request} />
	{:else}
		<Message
			icon="missing"
			title="We could not find that"
			text="The link may be wrong, or this lesson is not ready yet."
		/>
	{/if}
{/key}
