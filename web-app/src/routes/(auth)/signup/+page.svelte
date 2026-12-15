<script lang="ts">
	import { resolve } from '$app/paths';
	import AuthHeading from '#lib/components/auth/AuthHeading.svelte';
	import ClerkAuth from '#lib/components/auth/ClerkAuth.svelte';
	import SocialMeta from '#lib/components/common/SocialMeta.svelte';
</script>

<svelte:head>
	<title>Sign up · Oplan Aral</title>
	<meta
		name="description"
		content="Create a free Oplan Aral account to take entrance-test mock exams. We only ask for your email and a password."
	/>
</svelte:head>

<SocialMeta
	title="Sign up for Oplan Aral"
	description="Free college and high school entrance mock exams for Filipino students."
	path="/signup"
/>

<div class="flex flex-col gap-7">
	<AuthHeading title="Create your free account">
		Only your email and a password. Nothing else.
	</AuthHeading>

	<ClerkAuth mode="sign-up" />

	<p class="text-sm leading-relaxed text-pretty text-muted-foreground">
		By signing up, you agree to the
		<a href={resolve('terms')} class="font-medium text-foreground underline underline-offset-4"
			>terms of use</a
		>
		and the
		<a href={resolve('privacy')} class="font-medium text-foreground underline underline-offset-4"
			>privacy policy</a
		>.
	</p>

	<p class="text-sm leading-relaxed text-pretty text-muted-foreground">
		We only ask for your email and a password, nothing else. Many of our students are under 18, so
		we keep it that way, following the Data Privacy Act of 2012.
	</p>
</div>
