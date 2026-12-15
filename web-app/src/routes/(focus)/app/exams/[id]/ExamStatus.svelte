<script lang="ts" module>
	/**
	 * What needs the student's attention: no connection, saves that keep failing, no log-in, or a
	 * time warning (five minutes and one minute left, shown for a few seconds).
	 */
	export type ExamStatusKind = 'offline' | 'unsaved' | 'signed-out' | 'time';
</script>

<script lang="ts">
	// A slim notice in the exam's sticky header. It shows only when something needs attention, so
	// a healthy exam stays calm. It is not a live region: the page's own announcer says each change
	// once, and this stays as text a screen reader can read when browsing the page.
	import CloudOff from '@lucide/svelte/icons/cloud-off';
	import LogIn from '@lucide/svelte/icons/log-in';
	import RefreshCw from '@lucide/svelte/icons/refresh-cw';
	import Timer from '@lucide/svelte/icons/timer';
	import { Button } from '#lib/components/ui/button/index.js';
	import { cn } from '#lib/utils.js';

	interface Props {
		kind: ExamStatusKind | null;
		/** False when the browser refused to keep the copy of the answers on this device. */
		backupOk: boolean;
		/** The words for `time`, e.g. "5 minutes left." The other kinds have their own. */
		text?: string;
		/** "Log in again", shown while the log-in has ended (`signed-out`). */
		onlogin?: () => void;
	}

	let { kind, backupOk, text: timeText, onlogin }: Props = $props();

	const text = $derived(
		kind === 'time'
			? (timeText ?? '')
			: kind === 'offline'
				? backupOk
					? "You're offline. Your answers are kept on this device."
					: "You're offline. Keep this page open until you're back online."
				: kind === 'signed-out'
					? backupOk
						? 'Not saved: your log-in ended. Your answers are kept on this device.'
						: 'Not saved: your log-in ended. Keep this page open until you log in again.'
					: backupOk
						? 'Not saved yet. Retrying. Your answers are kept on this device.'
						: 'Not saved yet. Retrying. Keep this page open.'
	);
</script>

{#if kind}
	<!-- `exam-status` and `data-kind` let app.css make room for the strip when scrolling to a
	     question (min-h-9 + pb-2 for one line; the log-in notice wraps under its button on phones) -->
	<div class="exam-status mx-auto max-w-[1440px] px-4 pb-2 lg:px-6" data-kind={kind}>
		<div
			class={cn(
				'flex min-h-9 translate-y-0 items-center gap-2 rounded-2xl bg-warning-soft px-3 text-xs text-warning transition-[opacity,translate] duration-150 ease-enter starting:opacity-0 motion-safe:starting:translate-y-1',
				// With its button the strip is a tap target tall, and the button drops under the
				// text when both don't fit on one line (phones).
				kind === 'signed-out' ? 'flex-wrap gap-y-0 py-0.5 pr-1' : 'py-1.5'
			)}
		>
			{#if kind === 'offline'}
				<CloudOff class="size-4 flex-none" aria-hidden="true" />
			{:else if kind === 'signed-out'}
				<LogIn class="size-4 flex-none" aria-hidden="true" />
			{:else if kind === 'time'}
				<Timer class="size-4 flex-none" aria-hidden="true" />
			{:else}
				<RefreshCw class="size-4 flex-none" aria-hidden="true" />
			{/if}
			<p class={cn('min-w-0', kind === 'signed-out' && 'flex-1 basis-48 py-1')}>{text}</p>
			{#if kind === 'signed-out' && onlogin}
				<Button
					variant="ghost"
					class="ml-auto h-11 rounded-full px-3 text-xs font-semibold text-warning hover:bg-warning/10 hover:text-warning"
					onclick={onlogin}
				>
					Log in again
				</Button>
			{/if}
		</div>
	</div>
{/if}
