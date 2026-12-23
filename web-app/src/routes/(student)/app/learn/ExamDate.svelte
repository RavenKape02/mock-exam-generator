<script lang="ts">
	// The small form behind "Add your exam date". The date is only saved with the button, and only
	// when it is a whole date in range: a date field reports 0002 while 2027 is being typed.
	import { tick, untrack } from 'svelte';
	import { ApiError } from '#lib/api/client.js';
	import { updateSettings } from '#lib/api/me.js';
	import Modal from '#lib/components/common/Modal.svelte';
	import { pill } from '#lib/components/student/styles.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Field from '#lib/components/ui/field/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import { DATE_FIELD, EXAM_DATE_HELP, daysUntil, examDateRange } from '#lib/data/exam-date.js';
	import { account, setMe } from '#lib/state/account.svelte.js';

	interface Props {
		open: boolean;
		/** The saved date, also one that has passed */
		saved: string | null;
		/** With the days left to it, before the server's own count comes */
		onsaved: (examDate: string | null, daysLeft: number | null) => void;
	}

	let { open = $bindable(), saved, onsaved }: Props = $props();

	const id = $props.id();

	let range = $state(examDateRange());
	let value = $state('');
	let error = $state('');
	let saving = $state(false);
	let input = $state<HTMLInputElement | null>(null);

	// Each time it opens, it starts from the saved date. One that has passed is not offered again.
	$effect.pre(() => {
		if (!open) return;
		const from = untrack(() => saved);
		const now = examDateRange();
		range = now;
		value = from && from >= now.min ? from : '';
		error = '';
	});

	async function fail(message: string) {
		error = message;
		await tick(); // the field is described by the message before it is read out
		input?.focus();
	}

	async function save(examDate: string | null) {
		if (saving) return;
		saving = true;
		error = '';
		try {
			const settings = await updateSettings({ examDate });
			if (account.me) setMe({ ...account.me, settings });
			onsaved(settings.examDate, settings.examDate ? daysUntil(settings.examDate) : null);
			open = false;
		} catch (failure) {
			await fail(
				failure instanceof ApiError
					? failure.message
					: 'Something went wrong. Check your connection, then try again.'
			);
		} finally {
			saving = false;
		}
	}

	function onsubmit(event: SubmitEvent) {
		event.preventDefault();
		if (!value || !input?.validity.valid) return void fail(EXAM_DATE_HELP);
		void save(value);
	}
</script>

<Modal
	bind:open
	variant="sheet"
	title="Your exam date"
	description="Learn counts the days, and plans mock exams more often in the last month."
	class="max-w-md"
>
	<form id="{id}-form" novalidate {onsubmit}>
		<Field.Field data-invalid={error ? true : undefined}>
			<Field.Label for="{id}-date">Exam date</Field.Label>
			<Input
				bind:ref={input}
				bind:value
				id="{id}-date"
				type="date"
				min={range.min}
				max={range.max}
				class={DATE_FIELD}
				aria-invalid={error ? true : undefined}
				aria-describedby={error ? `${id}-error` : undefined}
				oninput={() => (error = '')}
			/>
			{#if error}
				<Field.Error id="{id}-error">{error}</Field.Error>
			{/if}
		</Field.Field>
	</form>
	{#snippet actions()}
		{#if saved}
			<Button variant="ghost" class={pill} disabled={saving} onclick={() => save(null)}>
				Remove date
			</Button>
		{/if}
		<Button type="submit" form="{id}-form" class={pill} disabled={saving}>
			{saving ? 'Saving…' : 'Save'}
		</Button>
	{/snippet}
</Modal>
