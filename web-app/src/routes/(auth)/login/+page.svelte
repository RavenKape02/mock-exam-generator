<script lang="ts">
	import { resolve } from '$app/paths';
	import AuthHeading from '#lib/components/auth/AuthHeading.svelte';
	import ClerkAuth from '#lib/components/auth/ClerkAuth.svelte';
</script>

<svelte:head>
	<title>Log in · Oplan Aral</title>
	<meta
		name="description"
		content="Log in to Oplan Aral to take free entrance-test mock exams and see your weak topics."
	/>
</svelte:head>

<div class="flex flex-col gap-7">
	<AuthHeading title="Log in">Welcome back. Pick up where you left off.</AuthHeading>

	<ClerkAuth mode="sign-in" />

	<p class="text-center text-sm text-muted-foreground">
		<a
			href={resolve('admin')}
			class="inline-flex min-h-11 items-center rounded-md px-2 underline underline-offset-4 hover:text-foreground"
		>
			Prototype shortcut: view the admin screens
		</a>
	</p>
</div>
