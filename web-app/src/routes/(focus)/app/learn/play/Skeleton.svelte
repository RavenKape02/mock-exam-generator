<script lang="ts">
	// The player in grey while a run loads. Leaving already works.
	import X from '@lucide/svelte/icons/x';

	interface Props {
		title: string;
		exitHref: string;
	}

	let { title, exitHref }: Props = $props();
</script>

<div
	data-learn
	aria-busy="true"
	class="mx-auto grid h-dvh w-full max-w-[38.75rem] grid-rows-[auto_minmax(0,1fr)_auto] overflow-hidden"
>
	<header class="flex items-center gap-2 px-4 pt-[max(0.5rem,env(safe-area-inset-top))] pb-1">
		<h1 class="sr-only">{title}</h1>
		<!-- eslint-disable svelte/no-navigation-without-resolve -- the caller passes a resolved href -->
		<a
			href={exitHref}
			aria-label="Leave"
			class="-ml-2.5 grid size-11 flex-none touch-manipulation place-items-center rounded-full hover:bg-track"
		>
			<X class="size-6" aria-hidden="true" />
		</a>
		<!-- eslint-enable svelte/no-navigation-without-resolve -->
		<div class="h-3 w-full rounded-full bg-track"></div>
	</header>
	<main class="grid content-start gap-4 overflow-hidden px-4 pt-3">
		<div class="h-7 w-3/4 rounded-lg bg-track"></div>
		<div class="h-32 rounded-card bg-track"></div>
		<div class="grid gap-2">
			{#each [0, 1, 2, 3] as row (row)}
				<div class="h-14.5 rounded-[1.125rem] bg-track"></div>
			{/each}
		</div>
		<span class="sr-only" role="status">Loading</span>
	</main>
	<div class="px-4 pt-2 pb-[max(1rem,env(safe-area-inset-bottom))]" aria-hidden="true">
		<div class="h-14.5 rounded-[1.125rem] bg-track"></div>
	</div>
</div>
