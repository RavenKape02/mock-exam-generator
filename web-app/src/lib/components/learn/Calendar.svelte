<script lang="ts">
	// One month on a chalkboard, to pick a day from. The picked day is circled in chalk. Days are plain
	// calendar days (YYYY-MM-DD) and are counted in UTC, so no time zone can move one.
	import { tick, untrack } from 'svelte';
	import ChevronLeft from '@lucide/svelte/icons/chevron-left';
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import { cn } from '#lib/utils.js';

	interface Props {
		/** The picked day, or '' */
		value: string;
		/** The first and the last day that can be picked. The first one is today. */
		min: string;
		max: string;
		/** What the day is for, for screen readers */
		label: string;
		onpick?: () => void;
	}

	let { value = $bindable(), min, max, label, onpick }: Props = $props();

	const id = $props.id();
	const DAY_MS = 86_400_000;
	const WEEK = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

	const words = (options: Intl.DateTimeFormatOptions) => {
		const format = new Intl.DateTimeFormat('en-US', { ...options, timeZone: 'UTC' });
		return (day: string) => format.format(Date.parse(day));
	};
	const monthName = words({ month: 'long', year: 'numeric' });
	const fullDay = words({ weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });

	const iso = (ms: number) => new Date(ms).toISOString().slice(0, 10);
	const plusDays = (day: string, n: number) => iso(Date.parse(day) + n * DAY_MS);
	/** The same day `n` months on, or that month's last day when it is shorter */
	function plusMonths(day: string, n: number) {
		const [y, m, d] = day.split('-').map(Number);
		const last = new Date(Date.UTC(y, m + n, 0)).getUTCDate();
		return iso(Date.UTC(y, m - 1 + n, Math.min(d, last)));
	}
	const within = (day: string) => (day < min ? min : day > max ? max : day);

	/** The one day Tab stops at. Its month is the one shown. */
	let active = $state(untrack(() => within(value || min)));
	const month = $derived(active.slice(0, 7));
	/** The weeks of the month; null is a day of the month before or after */
	const weeks = $derived.by(() => {
		const first = `${month}-01`;
		const blank = new Date(Date.parse(first)).getUTCDay();
		const count = Number(plusDays(plusMonths(first, 1), -1).slice(8));
		return Array.from({ length: Math.ceil((blank + count) / 7) }, (_, week) =>
			Array.from({ length: 7 }, (_, i) => {
				const n = week * 7 + i - blank;
				return n < 0 || n >= count ? null : plusDays(first, n);
			})
		);
	});

	let grid = $state<HTMLElement>();

	function pick(day: string) {
		value = active = day;
		onpick?.();
	}

	const move = (n: number) => (active = within(plusMonths(active, n)));

	async function onkeydown(event: KeyboardEvent) {
		if (event.ctrlKey || event.altKey || event.metaKey) return;
		const weekday = new Date(Date.parse(active)).getUTCDay();
		const months = event.shiftKey ? 12 : 1;
		const keys: Record<string, () => string> = {
			ArrowLeft: () => plusDays(active, -1),
			ArrowRight: () => plusDays(active, 1),
			ArrowUp: () => plusDays(active, -7),
			ArrowDown: () => plusDays(active, 7),
			Home: () => plusDays(active, -weekday),
			End: () => plusDays(active, 6 - weekday),
			PageUp: () => plusMonths(active, -months),
			PageDown: () => plusMonths(active, months)
		};
		const to = keys[event.key]?.();
		if (!to) return;
		// An arrow past the last day does nothing here, so the page can still scroll with it.
		const next = event.key.startsWith('Arrow') && within(to) !== to ? active : within(to);
		if (next === active) return;
		event.preventDefault();
		active = next;
		await tick();
		grid?.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
	}

	const arrow =
		'grid size-11 touch-manipulation place-items-center rounded-full transition-colors duration-150 hover:bg-chalk-line focus-visible:outline-chalk aria-disabled:cursor-default aria-disabled:opacity-35 aria-disabled:hover:bg-transparent';
</script>

{#snippet turn(n: 1 | -1)}
	<!-- aria-disabled, not disabled: a disabled button would drop the keyboard's place. -->
	{@const off = n < 0 ? month === min.slice(0, 7) : month === max.slice(0, 7)}
	<button
		type="button"
		class={arrow}
		aria-label={n < 0 ? 'Previous month' : 'Next month'}
		aria-disabled={off || undefined}
		onclick={() => !off && move(n)}
	>
		{#if n < 0}<ChevronLeft class="size-5" />{:else}<ChevronRight class="size-5" />{/if}
	</button>
{/snippet}

<div class="rounded-card bg-board p-2 text-chalk sm:p-3">
	<div class="flex items-center justify-between">
		{@render turn(-1)}
		<p id="{id}-month" class="text-[0.9375rem] font-semibold" aria-live="polite">
			{monthName(active)}
		</p>
		{@render turn(1)}
	</div>
	<table
		bind:this={grid}
		role="grid"
		aria-label={label}
		aria-describedby="{id}-month"
		class="w-full table-fixed border-collapse text-center text-sm tabular"
		{onkeydown}
	>
		<thead>
			<tr>
				{#each WEEK as day (day)}
					<th scope="col" abbr={day} class="h-8 text-xs font-medium text-chalk-soft">
						{day.slice(0, 2)}
					</th>
				{/each}
			</tr>
		</thead>
		<tbody>
			{#each weeks as week, w (w)}
				<tr>
					{#each week as day, i (i)}
						{#if day}
							{@const off = day < min || day > max}
							{@const picked = day === value}
							<td role="gridcell" aria-selected={picked} class="p-0">
								<button
									type="button"
									tabindex={day === active ? 0 : -1}
									disabled={off}
									aria-label={fullDay(day)}
									aria-current={day === min ? 'date' : undefined}
									onclick={() => pick(day)}
									class={cn(
										'relative grid h-11 w-full touch-manipulation place-items-center rounded-full focus-visible:outline-chalk disabled:text-chalk-axis disabled:opacity-50 pointer-fine:h-10',
										!off && 'transition-colors duration-150 hover:bg-chalk-line',
										picked && 'font-semibold'
									)}
								>
									{Number(day.slice(8))}
									{#if picked}
										<!-- Circled by hand, in the one yellow of the board -->
										<svg
											viewBox="0 0 44 44"
											fill="none"
											stroke="currentColor"
											stroke-width="2.6"
											stroke-linecap="round"
											class="absolute inset-0 m-auto size-10 text-sidebar-primary"
											aria-hidden="true"
										>
											<path
												pathLength="1"
												class="animate-chalk [stroke-dasharray:1]"
												d="M27 5.5C15 1.5 4.6 9.5 4.4 21.6 4.2 33 13 40.2 23 39.8 33.4 39.4 40.4 31.4 39.8 21 39.2 11 30.6 3.6 18.4 6.2"
											/>
										</svg>
									{:else if day === min}
										<span
											class="absolute bottom-1.5 h-0.5 w-4 rounded-full bg-chalk-soft"
											aria-hidden="true"
										></span>
									{/if}
								</button>
							</td>
						{:else}
							<td role="gridcell" class="p-0"></td>
						{/if}
					{/each}
				</tr>
			{/each}
			<!-- Always six rows, so the arrows above stay under the finger. -->
			{#each { length: 6 - weeks.length }, k (k)}
				<tr aria-hidden="true"><td colspan="7" class="h-11 p-0 pointer-fine:h-10"></td></tr>
			{/each}
		</tbody>
	</table>
</div>
