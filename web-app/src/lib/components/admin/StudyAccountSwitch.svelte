<script lang="ts">
	// Marks or unmarks a study (RQ3 test) account. The switch moves at once and saves; while the
	// save is in flight further presses are ignored, and a failed save flips it back and tells the
	// caller, which shows "Could not save. Try again." where it fits. Used by the Students list
	// and the account page.
	import { Switch } from '#lib/components/ui/switch/index.js';
	import { setTestAccount, type AdminUserRow } from '#lib/api/admin.js';
	import { cn } from '#lib/utils.js';

	interface Props {
		user: AdminUserRow;
		/** The row the server sent back after a save */
		onsaved: (row: AdminUserRow) => void;
		/** true when a save failed, false when a new save starts */
		onfailed: (failed: boolean) => void;
		class?: string;
	}

	let { user, onsaved, onfailed, class: className }: Props = $props();

	/** The value being saved; null when nothing is in flight */
	let pending = $state<boolean | null>(null);

	async function save(value: boolean) {
		if (pending !== null || value === user.isTestAccount) return;
		pending = value;
		onfailed(false);
		try {
			onsaved(await setTestAccount(user.clerkId, value));
		} catch {
			onfailed(true);
		} finally {
			pending = null;
		}
	}
</script>

<!-- aria-disabled, not disabled, while saving: a disabled button drops keyboard focus. The
     wider ::after keeps the tap target at 44px tall. -->
<Switch
	bind:checked={() => pending ?? user.isTestAccount, (value) => void save(value)}
	aria-label="Study account, {user.clerkId}"
	aria-disabled={pending !== null}
	class={cn('after:-inset-y-3.5 aria-disabled:opacity-60', className)}
/>
