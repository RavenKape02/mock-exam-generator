<script lang="ts">
	// The Learn tab in grey, in the shape it will have. No pulse: nothing in Learn loops.
	import { cn } from '#lib/utils.js';
	import { AREAS, GRID } from './grid.js';
</script>

<div class={GRID} aria-busy="true">
	<div class={cn('card-surface flex flex-col p-4 sm:p-[18px]', AREAS.today)} aria-hidden="true">
		<div class="mb-4 h-5 w-16 rounded bg-track"></div>
		{#each ['w-32', 'w-48', 'w-40'] as width, i (width)}
			<div class="flex min-h-[4.3rem] items-center gap-3">
				<div class="size-7 flex-none rounded-full bg-track"></div>
				<div class="flex flex-1 flex-col gap-2">
					<div class={cn('h-4 max-w-full rounded bg-track', width)}></div>
					<div class="h-3 w-52 max-w-full rounded bg-track"></div>
				</div>
			</div>
			{#if i === 0}<div class="mb-3 h-11 w-full rounded-full bg-track md:hidden"></div>{/if}
		{/each}
	</div>
	<div
		class={cn('min-h-[9.8rem] rounded-card bg-board shadow-card', AREAS.board)}
		aria-hidden="true"
	></div>
	<div
		class={cn('card-surface flex flex-col gap-6 p-4 sm:p-[18px]', AREAS.topics)}
		aria-hidden="true"
	>
		<div class="h-5 w-40 rounded bg-track"></div>
		<div class="h-12 max-w-lg rounded-full bg-track"></div>
		{#each ['w-40', 'w-28', 'w-52'] as width (width)}
			<div class="flex items-center justify-between gap-3">
				<div class="flex flex-1 flex-col gap-2.5">
					<div class={cn('h-4 max-w-full rounded bg-track', width)}></div>
					<div class="h-5 w-44 max-w-full rounded-full bg-track"></div>
				</div>
				<div class="h-11 w-24 rounded-full bg-track"></div>
			</div>
		{/each}
	</div>
	<span class="sr-only" role="status">Loading your tasks</span>
</div>
