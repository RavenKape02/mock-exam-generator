<script lang="ts">
	// The exam date form, opened from Learn and from Settings. The day is only saved with the button.
	import { untrack } from 'svelte';
	import { ApiError } from '#lib/api/client.js';
	import { updateSettings } from '#lib/api/me.js';
	import Modal from '#lib/components/common/Modal.svelte';
	import { longDate } from '#lib/components/student/format.js';
	import { pill } from '#lib/components/student/styles.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import { daysUntil, examDateRange } from '#lib/data/exam-date.js';
	import { account, setMe } from '#lib/state/account.svelte.js';
	import Calendar from './Calendar.svelte';

	interface Props {
		open: boolean;
		/** The saved date, also one that has passed */
		saved: string | null;
		/** With the days left to it, before the server's own count comes */
		onsaved?: (examDate: string | null, daysLeft: number | null) => void;
	}

	let { open = $bindable(), saved, onsaved }: Props = $props();

	let range = $state(examDateRange());
	let value = $state('');
	let error = $state('');
	let saving = $state(false);
	/** A new calendar each time it opens, on the month of the saved date */
	let opened = $state(0);

	// One that has passed is not offered again.
	$effect.pre(() => {
		if (!open) return;
		const from = untrack(() => saved);
		const now = examDateRange();
		range = now;
		value = from && from >= now.min ? from : '';
		error = '';
		untrack(() => opened++);
	});

	const left = $derived(value ? daysUntil(value) : 0);

	async function save(examDate: string | null) {
		if (saving) return;
		saving = true;
		error = '';
		try {
			const settings = await updateSettings({ examDate });
			if (account.me) setMe({ ...account.me, settings });
			onsaved?.(settings.examDate, settings.examDate ? daysUntil(settings.examDate) : null);
			open = false;
		} catch (failure) {
			error =
				failure instanceof ApiError
					? failure.message
					: 'Something went wrong. Check your connection, then try again.';
		} finally {
			saving = false;
		}
	}
</script>

<Modal bind:open title="Your exam date" class="max-w-sm gap-4">
	{#key opened}
		<Calendar
			bind:value
			min={range.min}
			max={range.max}
			label="Exam date"
			onpick={() => (error = '')}
		/>
	{/key}
	<div class="text-sm">
		<p aria-live="polite" class="tabular">
			{#if value}
				<span class="font-medium">{longDate(value)}</span>
				<span class="text-muted-foreground">
					· {left ? `${left} ${left === 1 ? 'day' : 'days'} to go` : 'today'}
				</span>
			{:else}
				<span class="text-muted-foreground">Pick the day of your exam.</span>
			{/if}
		</p>
		<p class="mt-1 text-destructive empty:hidden" role="alert">{error}</p>
	</div>
	{#snippet actions()}
		{#if saved}
			<Button variant="ghost" class={pill} disabled={saving} onclick={() => save(null)}>
				Remove date
			</Button>
		{/if}
		<Button
			class={pill}
			disabled={saving}
			onclick={() => (value ? save(value) : (error = 'Pick a day first.'))}
		>
			{saving ? 'Saving…' : 'Save'}
		</Button>
	{/snippet}
</Modal>
