<script lang="ts">
	import AuthHeading from '#lib/components/auth/AuthHeading.svelte';
	import ClerkAuth from '#lib/components/auth/ClerkAuth.svelte';
</script>

<svelte:head>
	<title>Sign up · Oplan Aral</title>
	<meta
		name="description"
		content="Create a free Oplan Aral account to take entrance-test mock exams. We only ask for your email and a password."
	/>
</svelte:head>

<div class="flex flex-col gap-7">
	<AuthHeading title="Create your free account">
		Only your email and a password. Nothing else.
	</AuthHeading>

	<ClerkAuth mode="sign-up" />

	<p class="text-sm leading-relaxed text-pretty text-muted-foreground">
		We only collect your email and password, nothing else. Many of our students are under 18, so we
		keep it that way, following the Data Privacy Act of 2012.
	</p>
</div>
