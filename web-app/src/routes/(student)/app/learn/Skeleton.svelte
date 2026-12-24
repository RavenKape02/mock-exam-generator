<script lang="ts">
	// The Learn tab in grey, in the shape it will have. No pulse: nothing in Learn loops.
	import { cn } from '#lib/utils.js';
	import { GRID } from './grid.js';
</script>

<div class={GRID} aria-busy="true">
	<div class="flex flex-col gap-3.5" aria-hidden="true">
		<div class="card-surface flex flex-col p-4 sm:p-[18px]">
			<div class="mb-3 h-5 w-12 rounded bg-track"></div>
			{#each ['w-32', 'w-40'] as width (width)}
				<div class="flex min-h-14 items-center gap-3">
					<div class="size-5 flex-none rounded-full bg-track"></div>
					<div class="flex flex-1 flex-col gap-2">
						<div class={cn('h-3.5 max-w-full rounded bg-track', width)}></div>
						<div class="h-3 w-44 max-w-full rounded bg-track"></div>
					</div>
				</div>
			{/each}
		</div>
		<div class="h-14 rounded-card bg-board shadow-card pointer-fine:h-11"></div>
	</div>
	<div class="card-surface flex flex-col p-4 sm:p-[18px]" aria-hidden="true">
		<div class="mb-3 flex flex-wrap items-center justify-between gap-2">
			<div class="h-5 w-14 rounded bg-track"></div>
			<div class="h-11 w-72 max-w-full rounded-full bg-track"></div>
		</div>
		{#each ['w-48', 'w-28', 'w-32', 'w-52', 'w-36'] as width (width)}
			<div class="flex min-h-[3.3rem] items-center justify-between gap-3">
				<div class={cn('h-4 rounded bg-track', width)}></div>
				<div class="h-3 w-14 rounded bg-track"></div>
			</div>
		{/each}
	</div>
	<span class="sr-only" role="status">Loading your tasks</span>
</div>
