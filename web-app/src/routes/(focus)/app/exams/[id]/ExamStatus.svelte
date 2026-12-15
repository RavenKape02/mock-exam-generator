<script lang="ts" module>
	/** What needs the student's attention: no connection, or saves that keep failing. */
	export type ExamStatusKind = 'offline' | 'unsaved';
</script>

<script lang="ts">
	// A slim notice in the exam's sticky header. It shows only when something needs attention, so
	// a healthy exam stays calm. It is not a live region: the page's own announcer says each change
	// once, and this stays as text a screen reader can read when browsing the page.
	import CloudOff from '@lucide/svelte/icons/cloud-off';
	import RefreshCw from '@lucide/svelte/icons/refresh-cw';

	interface Props {
		kind: ExamStatusKind | null;
		/** False when the browser refused to keep the copy of the answers on this device. */
		backupOk: boolean;
	}

	let { kind, backupOk }: Props = $props();

	const text = $derived(
		kind === 'offline'
			? backupOk
				? "You're offline. Your answers are kept on this device."
				: "You're offline. Keep this page open until you're back online."
			: backupOk
				? 'Not saved yet. Retrying. Your answers are kept on this device.'
				: 'Not saved yet. Retrying. Keep this page open.'
	);
</script>

{#if kind}
	<!-- `exam-status` lets page CSS make room for the strip when scrolling to a question -->
	<div class="exam-status mx-auto max-w-[1440px] px-4 pb-2 lg:px-6">
		<p
			class="flex min-h-9 translate-y-0 items-center gap-2 rounded-2xl bg-warning-soft px-3 py-1.5 text-xs text-warning transition-[opacity,translate] duration-150 ease-enter starting:opacity-0 motion-safe:starting:translate-y-1"
		>
			{#if kind === 'offline'}
				<CloudOff class="size-4 flex-none" aria-hidden="true" />
			{:else}
				<RefreshCw class="size-4 flex-none" aria-hidden="true" />
			{/if}
			<span class="min-w-0">{text}</span>
		</p>
	</div>
{/if}
