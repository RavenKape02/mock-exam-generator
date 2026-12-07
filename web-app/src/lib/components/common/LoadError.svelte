<script lang="ts">
	// What a page shows when its data did not load: the API's own sentence (it already says
	// what to do) and a button to try again. A 404 gets the not-found wording instead.
	import type { Snippet } from 'svelte';
	import CloudOff from '@lucide/svelte/icons/cloud-off';
	import SearchX from '@lucide/svelte/icons/search-x';
	import * as Empty from '#lib/components/ui/empty/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import { ApiError } from '#lib/api/client.js';
	import { cn } from '#lib/utils.js';

	interface Props {
		error: unknown;
		/** Shown as the title, e.g. "We could not load your dashboard" */
		title: string;
		/** Title and text for a 404; leave out where a 404 cannot happen */
		notFound?: { title: string; description: string };
		onretry: () => void;
		/** Extra actions, e.g. a link back */
		actions?: Snippet;
		/** Make the title the page's h1, when this message is all the page shows */
		heading?: boolean;
		class?: string;
	}

	let {
		error,
		title,
		notFound,
		onretry,
		actions,
		heading = false,
		class: className
	}: Props = $props();

	const missing = $derived(
		notFound !== undefined && error instanceof ApiError && error.status === 404
	);
	const message = $derived(
		error instanceof ApiError
			? error.message
			: 'Something went wrong. Check your connection, then try again.'
	);
</script>

<Empty.Root class={cn('card-surface py-14', className)}>
	<Empty.Header>
		<Empty.Media variant="icon">
			{#if missing}<SearchX />{:else}<CloudOff />{/if}
		</Empty.Media>
		<Empty.Title>
			{#if heading}
				<h1>{missing ? notFound?.title : title}</h1>
			{:else}
				{missing ? notFound?.title : title}
			{/if}
		</Empty.Title>
		<Empty.Description>{missing ? notFound?.description : message}</Empty.Description>
	</Empty.Header>
	<Empty.Content class="flex-row flex-wrap justify-center gap-2">
		{#if !missing}
			<Button onclick={onretry} class="h-11 rounded-full px-5">Try again</Button>
		{/if}
		{@render actions?.()}
	</Empty.Content>
</Empty.Root>
