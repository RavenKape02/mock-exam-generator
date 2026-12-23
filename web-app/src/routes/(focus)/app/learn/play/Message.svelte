<script lang="ts">
	// What the page shows when there is nothing to play: it did not load, or there is nothing left.
	import type { Snippet } from 'svelte';
	import { resolve } from '$app/paths';
	import CircleCheck from '@lucide/svelte/icons/circle-check';
	import CloudOff from '@lucide/svelte/icons/cloud-off';
	import SearchX from '@lucide/svelte/icons/search-x';
	import * as Empty from '#lib/components/ui/empty/index.js';
	import { Button } from '#lib/components/ui/button/index.js';

	interface Props {
		icon: 'error' | 'missing' | 'done';
		title: string;
		text: string;
		/** The main button. Without one, the way back to Learn is the main button */
		action?: Snippet;
		/** Learn, on the subject the student came from */
		exitHref?: string;
	}

	let { icon, title, text, action, exitHref = resolve('app/learn') }: Props = $props();
</script>

<main
	data-learn
	class="mx-auto min-h-dvh w-full max-w-[38.75rem] px-4 pt-[max(1rem,env(safe-area-inset-top))]"
>
	<Empty.Root class="card-surface mt-3 py-16">
		<Empty.Header>
			<Empty.Media variant="icon">
				{#if icon === 'error'}<CloudOff />{:else if icon === 'missing'}<SearchX
					/>{:else}<CircleCheck />{/if}
			</Empty.Media>
			<Empty.Title>
				<!-- Focus moves here: what the student pressed is gone, and this is read out. -->
				<h1
					{@attach (node) => node.focus({ preventScroll: true })}
					tabindex="-1"
					class="outline-none"
				>
					{title}
				</h1>
			</Empty.Title>
			<Empty.Description>{text}</Empty.Description>
		</Empty.Header>
		<Empty.Content class="flex-row flex-wrap justify-center gap-2">
			{@render action?.()}
			<Button href={exitHref} variant={action ? 'ghost' : 'default'} class="h-11 rounded-full px-5"
				>Back to Learn</Button
			>
		</Empty.Content>
	</Empty.Root>
</main>
