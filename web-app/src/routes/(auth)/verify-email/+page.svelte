<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import ArrowLeft from '@lucide/svelte/icons/arrow-left';
	import Check from '@lucide/svelte/icons/check';
	import MailCheck from '@lucide/svelte/icons/mail-check';
	import AuthHeading from '#lib/components/auth/AuthHeading.svelte';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Field from '#lib/components/ui/field/index.js';
	import { Input } from '#lib/components/ui/input/index.js';

	let code = $state('');

	// One native field: pasting, autofill from the email app and the phone's number pad all
	// work without a library. Anything that is not a digit is dropped as the student types.
	function oninput(event: Event & { currentTarget: HTMLInputElement }) {
		code = event.currentTarget.value.replace(/\D/g, '').slice(0, 6);
		event.currentTarget.value = code;
	}
	let resent = $state(false);

	// Prototype: any code works.
	function onsubmit(event: SubmitEvent) {
		event.preventDefault();
		goto(resolve('app'));
	}
</script>

<svelte:head>
	<title>Verify your email · Oplan Aral</title>
	<meta name="description" content="Enter the 6-digit code we sent to your email." />
</svelte:head>

<div class="flex flex-col gap-7">
	<AuthHeading title="Check your email">
		{#snippet icon()}<MailCheck class="size-6" />{/snippet}
		We sent a 6-digit code to the email you signed up with. It may take a minute to arrive.
	</AuthHeading>

	<form {onsubmit} novalidate>
		<Field.Group>
			<Field.Field>
				<Field.Label for="code">6-digit code</Field.Label>
				<Input
					id="code"
					name="code"
					value={code}
					{oninput}
					inputmode="numeric"
					autocomplete="one-time-code"
					maxlength={6}
					spellcheck={false}
					class="h-14 rounded-xl bg-card pl-[0.6em] text-center text-2xl font-medium tracking-[0.6em] tabular-nums md:text-2xl"
				/>
			</Field.Field>

			<Button type="submit" class="h-11 w-full rounded-full text-base">Verify email</Button>

			<div
				class="flex min-h-11 flex-wrap items-center justify-center gap-x-1 text-base text-muted-foreground"
			>
				{#if resent}
					<span class="inline-flex items-center gap-1.5 text-success" role="status">
						<Check class="size-4" aria-hidden="true" />
						Code sent. Check your inbox and spam folder.
					</span>
				{:else}
					Didn't get a code?
					<button
						type="button"
						class="inline-flex min-h-11 items-center rounded-md px-1 font-medium text-foreground underline decoration-brand/50 underline-offset-4 hover:decoration-brand"
						onclick={() => (resent = true)}
					>
						Resend code
					</button>
				{/if}
			</div>
		</Field.Group>
	</form>

	<Button href={resolve('signup')} variant="ghost" class="-ml-2.5 h-11 w-fit rounded-full px-3">
		<ArrowLeft data-icon="inline-start" />
		Back to sign up
	</Button>
</div>
