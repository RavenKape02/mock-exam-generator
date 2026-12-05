<script lang="ts">
	// Take exam has no app shell, but it is still only for signed-in students.
	import AuthGate from '#lib/components/auth/AuthGate.svelte';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<AuthGate class="mx-auto min-h-dvh w-full max-w-5xl px-4 pt-[max(1rem,env(safe-area-inset-top))]">
	{@render children()}
</AuthGate>
