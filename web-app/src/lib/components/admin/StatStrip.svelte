<script lang="ts">
	// A few numbers on one line, split by hairlines. A number with an href opens its page. The cells
	// wrap and grow, so every row is full at any width.
	interface Stat {
		label: string;
		value: string | number;
		/** A few words after the label, e.g. "+2 test" */
		note?: string;
		/** Already resolved link */
		href?: string;
	}

	let { stats, label }: { stats: Stat[]; label: string } = $props();
</script>

<!-- eslint-disable svelte/no-navigation-without-resolve -- callers pass a resolved href -->
<section class="card-surface reveal overflow-hidden" aria-label={label}>
	<dl class="flex flex-wrap gap-px bg-border">
		{#each stats as stat (stat.label)}
			<div
				class="relative flex min-w-0 flex-1 basis-28 flex-col gap-0.5 bg-card px-4 py-3 has-[a:focus-visible]:outline-2 has-[a:focus-visible]:-outline-offset-2 has-[a:focus-visible]:outline-ring has-[a:hover]:bg-muted"
			>
				<dt class="order-2 text-xs text-muted-foreground">
					{#if stat.href}
						<a
							href={stat.href}
							class="underline decoration-input underline-offset-2 after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
							>{stat.label}</a
						>
					{:else}
						{stat.label}
					{/if}
					{#if stat.note}<span class="whitespace-nowrap">{stat.note}</span>{/if}
				</dt>
				<dd class="order-1 text-lg leading-tight font-semibold tracking-[-0.02em] tabular">
					{typeof stat.value === 'number' ? stat.value.toLocaleString('en-US') : stat.value}
				</dd>
			</div>
		{/each}
	</dl>
</section>
