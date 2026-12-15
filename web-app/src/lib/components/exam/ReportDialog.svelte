<script lang="ts">
	// The "Report a problem" form for one question, from Answer review or from an exam still in
	// progress. Both pages load this component only when a student first opens it, so neither page
	// ships any of it.
	import { onDestroy, tick, untrack } from 'svelte';
	import Modal from '#lib/components/common/Modal.svelte';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Field from '#lib/components/ui/field/index.js';
	import { Textarea } from '#lib/components/ui/textarea/index.js';
	import { ApiError } from '#lib/api/client.js';
	import { NOTE_MAX, reportItem, type MyReport, type ReportReason } from '#lib/api/reports.js';
	import type { PaperReport } from '#lib/api/taking.js';
	import { REASON_SENTENCES, REPORT_REASONS } from '#lib/data/reports.js';
	import { cn } from '#lib/utils.js';

	interface Props {
		open: boolean;
		examId: string;
		/** The question: its position in the exam, its number, and your open report on it */
		item: { index: number; n: number; report: PaperReport | null };
		/**
		 * Offer "The answer key is wrong". False while the key is still hidden (an exam in
		 * progress, unless it is a checked practice answer): the API refuses that reason then.
		 */
		keyReason?: boolean;
		/** A line said under the title, such as that the exam clock keeps running */
		note?: string;
		/**
		 * The page's live announcement (time warnings, offline, saving) while this dialog is open:
		 * the page around an open dialog is inert, so its own live region is not read then.
		 */
		announcement?: string;
		/**
		 * The log-in ended. Given (an exam in progress), the dialog stays on the page and says so
		 * instead of leaving for the log-in page, and calls this so the page can offer to log in.
		 */
		onsignedout?: () => void;
		/** The report was saved; the dialog closes itself */
		onsaved: (report: MyReport) => void;
	}

	let {
		open = $bindable(),
		examId,
		item,
		keyReason = true,
		note: line,
		announcement,
		onsignedout,
		onsaved
	}: Props = $props();

	const id = $props.id();
	// The page mounts a fresh dialog each time one opens, so it starts from the student's current
	// report on this question (if any).
	const start = untrack(() => item.report);
	let reason = $state<ReportReason | null>(start?.reason ?? null);
	// A report already saved as "the key is wrong" (from an earlier, submitted exam) keeps its own
	// option, so the dialog shows what was sent; sending it again before the key is shown is
	// refused, and the API's message says why.
	const choices = untrack(() =>
		REPORT_REASONS.filter(
			(value) => value !== 'answer_key_wrong' || keyReason || start?.reason === value
		)
	);
	let note = $state(start?.note ?? '');
	let pending = $state(false);
	let error = $state('');
	let missingReason = $state(false);
	/** The reason radios, to move focus to when none is picked */
	let reasons = $state<HTMLFieldSetElement | null>(null);
	/** Send report, to put focus back on ("Try again") when sending fails */
	let sendButton = $state<HTMLButtonElement | null>(null);

	const left = $derived(NOTE_MAX - note.length);
	// The count is read out only near the limit, once typing pauses, so a screen reader is not
	// interrupted on every key.
	let countMessage = $state('');
	let countTimer: ReturnType<typeof setTimeout> | undefined;
	function oninput() {
		clearTimeout(countTimer);
		countTimer = setTimeout(() => {
			const remaining = NOTE_MAX - note.length;
			countMessage =
				remaining <= 50 ? `${remaining} ${remaining === 1 ? 'character' : 'characters'} left` : '';
		}, 700);
	}
	onDestroy(() => clearTimeout(countTimer));

	function failure(cause: unknown): string {
		if (!(cause instanceof ApiError)) {
			return 'Something went wrong. Check your connection, then try again.';
		}
		if (cause.code === 'unauthenticated') {
			return "Your log-in ended, so we couldn't send your report. Log in again, then try again.";
		}
		if (cause.status === 404) {
			return 'We could not find this question any more. Reload the page, then try again.';
		}
		if (cause.status === 409) return "This exam was discarded, so its questions can't be reported.";
		if (cause.status === 429)
			return 'You sent a lot of reports just now. Wait a minute, then try again.';
		// A field the form checks (details.errors), or a rule with its own message, such as the
		// answer key reason before the key is shown.
		if (cause.status === 422 && Array.isArray(cause.details.errors)) {
			return `Check your note: it can be up to ${NOTE_MAX} characters.`;
		}
		return cause.message;
	}

	async function submit(event: SubmitEvent) {
		event.preventDefault();
		if (pending) return;
		if (!reason) {
			missingReason = true;
			reasons?.querySelector('input')?.focus();
			return;
		}
		pending = true;
		error = '';
		try {
			const saved = await reportItem(
				examId,
				item.index,
				{ reason, note: note.trim() || null },
				{ onSignedOut: onsignedout ? 'throw' : 'login' }
			);
			onsaved(saved);
			open = false;
		} catch (cause) {
			error = failure(cause);
			if (cause instanceof ApiError && cause.code === 'unauthenticated') onsignedout?.();
			pending = false;
			// Sending disabled the radios and the note, so focus may have dropped out of the
			// dialog (Enter on a radio sends too). Put it on "Try again".
			await tick();
			sendButton?.focus();
		} finally {
			pending = false;
		}
	}
</script>

<Modal
	bind:open
	dismissable={!pending}
	{announcement}
	title={item.report ? 'Change your report' : 'Report a problem'}
	description="Question {item.n}. Tell us what looks wrong and we'll check it.{line
		? ` ${line}`
		: ''}"
>
	<form id="{id}-form" class="flex flex-col gap-5" onsubmit={submit} novalidate>
		<Field.Set
			bind:ref={reasons}
			class="gap-2"
			data-invalid={missingReason || undefined}
			aria-describedby={missingReason ? `${id}-missing` : undefined}
		>
			<Field.Legend variant="label" class="mb-2">What is wrong?</Field.Legend>
			{#each choices as value (value)}
				<label
					class={cn(
						'flex min-h-12 cursor-pointer items-center gap-3 rounded-2xl border px-3.5 py-2.5 text-[0.9375rem] leading-snug transition-colors duration-150',
						'has-[:focus-visible]:border-ring has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/50',
						reason === value ? 'border-primary/30 bg-primary/5' : 'border-border hover:bg-muted/60',
						pending && 'cursor-not-allowed opacity-60'
					)}
				>
					<input
						type="radio"
						name="{id}-reason"
						{value}
						bind:group={reason}
						disabled={pending}
						onchange={() => (missingReason = false)}
						class="radio"
					/>
					<span>{REASON_SENTENCES[value]}</span>
				</label>
			{/each}
			{#if missingReason}
				<Field.Error id="{id}-missing">Pick what is wrong with the question.</Field.Error>
			{/if}
		</Field.Set>

		<Field.Field>
			<Field.Label for="{id}-note">Anything else? (optional)</Field.Label>
			<Textarea
				id="{id}-note"
				name="note"
				bind:value={note}
				{oninput}
				maxlength={NOTE_MAX}
				rows={3}
				disabled={pending}
				aria-describedby="{id}-hint {id}-count"
				placeholder="For example, which option you think is right and why."
				class="min-h-24 rounded-xl px-3.5 py-2.5 text-base"
			/>
			<div class="flex items-start justify-between gap-3">
				<Field.Description id="{id}-hint" class="text-xs nth-last-2:mt-0">
					Please don't write your name or other personal details here.
				</Field.Description>
				<p
					id="{id}-count"
					class={cn(
						'flex-none text-xs text-muted-foreground tabular',
						left <= 50 && 'text-warning'
					)}
				>
					{note.length}/{NOTE_MAX}
				</p>
			</div>
			<span class="sr-only" aria-live="polite">{countMessage}</span>
		</Field.Field>

		{#if error}
			<p class="rounded-xl bg-danger-soft px-3.5 py-2.5 text-sm text-danger" role="alert">
				{error}
			</p>
		{/if}
	</form>

	{#snippet actions()}
		<Button
			type="button"
			variant="outline"
			class="h-11 rounded-full px-5"
			disabled={pending}
			onclick={() => (open = false)}
		>
			Cancel
		</Button>
		<!-- aria-disabled, not disabled, while sending: a disabled button drops keyboard focus -->
		<Button
			bind:ref={sendButton}
			type="submit"
			form="{id}-form"
			class="h-11 rounded-full px-5 aria-disabled:opacity-50"
			aria-disabled={pending || undefined}
		>
			{pending ? 'Sending…' : error ? 'Try again' : 'Send report'}
		</Button>
	{/snippet}
</Modal>

<style>
	/* The browser's own radio, drawn in the app's ink so it matches the option rows. */
	.radio {
		appearance: none;
		flex: none;
		inline-size: 1.125rem;
		block-size: 1.125rem;
		margin: 0;
		border-radius: 9999px;
		border: 1.5px solid var(--muted-foreground);
		background: transparent;
		transition:
			border-width 120ms ease-out,
			border-color 120ms;
	}
	.radio:checked {
		border: 5.5px solid var(--primary);
	}
	/* The option row draws the focus ring; a transparent outline stays for forced-colors mode,
	   which drops the row's box-shadow ring and paints outlines in the system colour. */
	.radio:focus-visible {
		outline: 2px solid transparent;
		outline-offset: 2px;
	}
</style>
