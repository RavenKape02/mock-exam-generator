<script lang="ts">
	import AuthHeading from '#lib/components/auth/AuthHeading.svelte';
	import ClerkAuth from '#lib/components/auth/ClerkAuth.svelte';
	import SocialMeta from '#lib/components/common/SocialMeta.svelte';
</script>

<svelte:head>
	<title>Log in · Oplan Aral</title>
	<meta
		name="description"
		content="Log in to Oplan Aral to take free entrance-test mock exams and see your weak topics."
	/>
</svelte:head>

<SocialMeta
	title="Log in to Oplan Aral"
	description="Free college and high school entrance mock exams for Filipino students."
	path="/login"
/>

<div class="flex flex-col gap-7">
	<AuthHeading title="Log in">Welcome back. Pick up where you left off.</AuthHeading>

	<ClerkAuth mode="sign-in" />
</div>
