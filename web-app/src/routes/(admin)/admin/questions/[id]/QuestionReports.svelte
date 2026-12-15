<script lang="ts">
	// The question detail page's Reports panel: what students said about this question, with
	// Resolve and Dismiss for the open ones. Closing a report never changes the question; the
	// admin fixes it on the edit page.
	import LoadError from '#lib/components/common/LoadError.svelte';
	import Modal from '#lib/components/common/Modal.svelte';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Field from '#lib/components/ui/field/index.js';
	import { Textarea } from '#lib/components/ui/textarea/index.js';
	import { tick } from 'svelte';
	import { ApiError } from '#lib/api/client.js';
	import {
		RESOLUTION_NOTE_MAX,
		closeReport,
		getQuestionReports,
		type AdminReport
	} from '#lib/api/reports.js';
	import { resource } from '#lib/api/resource.svelte.js';
	import { REASON_LABELS, STATUS_LABELS } from '#lib/data/reports.js';
	import { refreshOpenReports } from '#lib/state/reports.svelte.js';
	import { formatDate } from '#lib/components/admin/format.js';

	interface Props {
		questionId: string;
		/** A report was resolved or dismissed (the page reloads the question's history) */
		onclosed?: () => void;
		/** Entrance stagger index */
		i?: number;
	}

	let { questionId, onclosed, i = 0 }: Props = $props();

	const reports = resource((signal) => getQuestionReports(questionId, signal));
	const items = $derived(reports.current?.items ?? []);
	const open = $derived(items.filter((r) => r.status === 'open'));
	const closed = $derived(items.filter((r) => r.status !== 'open'));

	// ---- Resolve or dismiss ----
	let closing = $state<{ report: AdminReport; action: 'resolve' | 'dismiss' } | null>(null);
	let dialogOpen = $state(false);
	let note = $state('');
	let busy = $state(false);
	let error = $state('');
	let announcement = $state('');
	/** The panel, to find where focus goes once a report is closed */
	let panel: HTMLElement | null = null;
	const keepPanel = (el: HTMLElement) => {
		panel = el;
		// The page loads before this panel exists, so the browser cannot scroll to #reports itself.
		if (location.hash === '#reports') requestAnimationFrame(() => el.scrollIntoView());
		return () => {
			panel = null;
		};
	};
	let confirmButton = $state<HTMLButtonElement | null>(null);

	// Closing a report moves it out of the open list, so the button that opened the dialog is
	// gone and the browser would drop focus on <body>. Move it to the next open report's Resolve
	// button, or to the panel heading, then say what happened: a status message written while the
	// modal is open is hidden from screen readers.
	function afterClose(message: string) {
		requestAnimationFrame(() => {
			const next =
				panel?.querySelector<HTMLElement>('[data-resolve]') ??
				panel?.querySelector<HTMLElement>('#reports-title');
			next?.focus({ preventScroll: true });
			next?.scrollIntoView({ block: 'nearest' });
			setTimeout(() => (announcement = message), 150);
		});
	}

	function ask(report: AdminReport, action: 'resolve' | 'dismiss') {
		closing = { report, action };
		note = '';
		error = '';
		announcement = '';
		dialogOpen = true;
	}

	async function confirm() {
		if (busy || !closing || !reports.current) return;
		const { report, action } = closing;
		busy = true;
		error = '';
		try {
			const updated = await closeReport(report.id, action, note);
			const base = reports.current;
			reports.set({ items: base.items.map((r) => (r.id === updated.id ? updated : r)) });
			// Other open reports on this question now count one fewer.
			reports.retry();
			dialogOpen = false;
			afterClose(action === 'resolve' ? 'Report resolved.' : 'Report dismissed.');
			void refreshOpenReports();
			onclosed?.();
		} catch (cause) {
			error =
				cause instanceof ApiError && cause.code === 'report_closed'
					? 'Someone already closed this report. Reload to see what changed.'
					: cause instanceof ApiError
						? cause.message
						: 'Something went wrong. Check your connection, then try again.';
			busy = false;
			// The note box was disabled while sending; keep focus in the dialog, on "Try again".
			await tick();
			confirmButton?.focus();
		} finally {
			busy = false;
		}
	}

	const verb = $derived(closing?.action === 'dismiss' ? 'Dismiss' : 'Resolve');
</script>

{#snippet entry(r: AdminReport)}
	<li
		class="flex flex-col gap-1.5 border-b border-border/70 py-3 first:pt-0 last:border-0 last:pb-0"
	>
		<div class="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
			<p class="text-[13px] font-medium">{REASON_LABELS[r.reason]}</p>
			<p class="text-xs text-muted-foreground tabular">{formatDate(r.createdAt)}</p>
		</div>
		{#if r.note}
			<p class="text-[13px] leading-relaxed break-words text-muted-foreground">“{r.note}”</p>
		{/if}
		{#if r.status !== 'open'}
			<p class="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
				<Badge variant="secondary">{STATUS_LABELS[r.status]}</Badge>
				{#if r.resolvedAt}<span class="tabular">{formatDate(r.resolvedAt)}</span>{/if}
				{#if r.resolutionNote}<span class="break-words">· {r.resolutionNote}</span>{/if}
			</p>
		{:else}
			<div class="-ml-3 flex flex-wrap gap-1">
				<Button
					variant="ghost"
					class="h-11 rounded-full px-3 text-[13px]"
					data-resolve
					onclick={() => ask(r, 'resolve')}
				>
					Resolve<span class="sr-only"> the report from {formatDate(r.createdAt)}</span>
				</Button>
				<Button
					variant="ghost"
					class="h-11 rounded-full px-3 text-[13px] text-muted-foreground hover:text-foreground"
					onclick={() => ask(r, 'dismiss')}
				>
					Dismiss<span class="sr-only"> the report from {formatDate(r.createdAt)}</span>
				</Button>
			</div>
		{/if}
	</li>
{/snippet}

<section
	{@attach keepPanel}
	id="reports"
	class="card-surface reveal scroll-mt-24 p-[18px]"
	style:--i={i}
	aria-labelledby="reports-title"
>
	<div class="mb-3 flex items-center justify-between gap-3">
		<h2 id="reports-title" tabindex="-1" class="text-sm font-semibold outline-none">Reports</h2>
		{#if open.length}
			<Badge variant="destructive" class="tabular">{open.length} open</Badge>
		{/if}
	</div>

	{#if reports.error}
		<LoadError
			class="py-6 shadow-none"
			error={reports.error}
			title="We could not load the reports"
			onretry={reports.retry}
		/>
	{:else if !reports.current}
		<div class="flex flex-col gap-2" aria-busy="true">
			<div class="h-4 w-1/2 rounded bg-muted motion-safe:animate-pulse" aria-hidden="true"></div>
			<div class="h-4 w-full rounded bg-muted motion-safe:animate-pulse" aria-hidden="true"></div>
			<span class="sr-only" role="status">Loading the reports</span>
		</div>
	{:else if items.length === 0}
		<p class="text-[13px] text-muted-foreground">No student has reported this question.</p>
	{:else}
		{#if open.length}
			<ul class="flex flex-col">
				{#each open as r (r.id)}
					{@render entry(r)}
				{/each}
			</ul>
			<p class="mt-3 text-xs leading-relaxed text-muted-foreground">
				Resolving a report does not change the question. Fix it with Edit first if it needs it.
			</p>
		{:else}
			<p class="text-[13px] text-muted-foreground">No open reports.</p>
		{/if}
		{#if closed.length}
			<details class="group mt-3 border-t pt-1">
				<summary
					class="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 text-[13px] font-medium [&::-webkit-details-marker]:hidden"
				>
					<span>Closed reports ({closed.length})</span>
					<span class="text-xs font-normal text-muted-foreground">
						<span class="group-open:hidden">Show</span><span class="hidden group-open:inline"
							>Hide</span
						>
					</span>
				</summary>
				<ul class="flex flex-col pt-1">
					{#each closed as r (r.id)}
						{@render entry(r)}
					{/each}
				</ul>
			</details>
		{/if}
	{/if}
	<p class="sr-only" role="status">{announcement}</p>
</section>

<Modal
	bind:open={dialogOpen}
	dismissable={!busy}
	title="{verb} this report?"
	description={closing?.action === 'dismiss'
		? "Dismiss it when nothing is wrong with the question. The student's review says it was checked and kept as it is."
		: "Resolve it once the question is fixed. Resolving does not change the question, so edit it first. The student's review says it was fixed."}
>
	<Field.Field>
		<Field.Label for="close-note">Note to the student (optional)</Field.Label>
		<Textarea
			id="close-note"
			bind:value={note}
			maxlength={RESOLUTION_NOTE_MAX}
			placeholder={closing?.action === 'dismiss'
				? 'For example, the key is right: the question asks for the smallest value.'
				: 'For example, fixed the typo in option C.'}
			class="min-h-20 rounded-xl px-3.5 py-2.5 md:text-base"
			disabled={busy}
		/>
		<Field.Description>The student sees this on their review, under the question.</Field.Description
		>
	</Field.Field>
	{#if error}
		<p class="text-sm text-destructive" role="alert">{error}</p>
	{/if}
	{#snippet actions()}
		<Button
			variant="outline"
			class="h-11 rounded-full px-5"
			onclick={() => (dialogOpen = false)}
			disabled={busy}
		>
			Cancel
		</Button>
		<!-- aria-disabled, not disabled, while saving: a disabled button drops keyboard focus -->
		<Button
			bind:ref={confirmButton}
			class="h-11 rounded-full px-5 aria-disabled:opacity-50"
			onclick={confirm}
			aria-disabled={busy || undefined}
		>
			{busy ? `${verb === 'Resolve' ? 'Resolving' : 'Dismissing'}…` : error ? 'Try again' : verb}
		</Button>
	{/snippet}
</Modal>
