<script lang="ts">
	// S8 Settings and D4 Delete account, one line per setting. Settings save to the API as soon as
	// they change, so New exam (S2) picks up the default count and timer, and Learn the exam date and
	// the buzz. "Your reports" lists the questions the student reported. Account links to Email and
	// password (Clerk's own screen) and downloads the student's data as a file. Delete removes the account, logs out and goes to the landing page; a study
	// account can't be deleted here, so it gets an email address to write to instead.
	import { resolve } from '$app/paths';
	import LoadError from '#lib/components/common/LoadError.svelte';
	import PageHeader from '#lib/components/common/PageHeader.svelte';
	import Segmented from '#lib/components/common/Segmented.svelte';
	import Modal from '#lib/components/common/Modal.svelte';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Field from '#lib/components/ui/field/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import { Switch } from '#lib/components/ui/switch/index.js';
	import Panel from '#lib/components/student/Panel.svelte';
	import OptionRow from '#lib/components/student/OptionRow.svelte';
	import { isoDay, longDate } from '#lib/components/student/format.js';
	import { pill } from '#lib/components/student/styles.js';
	import { getClerk } from '#lib/auth/clerk.js';
	import { ApiError } from '#lib/api/client.js';
	import { deleteAccount, exportMyData, updateSettings, type UserSettings } from '#lib/api/me.js';
	import { resource } from '#lib/api/resource.svelte.js';
	import { CONTACT_EMAIL, feedbackHref } from '#lib/data/contact.js';
	import { QUESTION_COUNTS } from '#lib/data/subjects.js';
	import { account, forgetAdmin, loadMe, setMe } from '#lib/state/account.svelte.js';
	import { clearAllBackups } from '#lib/state/exam-backup.js';
	import { endLearn } from '#lib/state/learn-session.js';
	import { theme } from '#lib/state/theme.svelte.js';
	import { cn } from '#lib/utils.js';
	import MyReports from './MyReports.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const CONFIRM_WORD = 'DELETE';

	const me = resource(() => loadMe());
	const settings = $derived(account.me?.settings);
	const examCount = $derived(account.me?.examCount);
	const studyAccount = $derived(account.me?.isTestAccount ?? false);

	/** The terms' list of sources. */
	const SOURCES_HREF = `${resolve('terms')}#sources`;

	const helpLink =
		'flex min-h-11 items-center text-sm font-medium underline-offset-4 hover:underline pointer-fine:min-h-9';

	const failure = (error: unknown) =>
		error instanceof ApiError
			? error.message
			: 'Something went wrong. Check your connection, then try again.';

	// ---- Settings: shown at once, saved in the background, put back if the save fails. One save at a
	// time, so the server gets them in order and a late answer can't bring back an older value. ----
	type SettingKey = keyof UserSettings;
	let saveState = $state<'idle' | 'saving' | 'saved'>('idle');
	/** The settings that were put back, and why */
	let saveErrors = $state.raw<Partial<Record<SettingKey, string>>>({});
	/** Changes not sent yet. Only the newest value of each setting is kept. */
	let waiting: Partial<UserSettings> = {};
	let sending = false;
	const saveError = $derived(Object.values(saveErrors)[0]);

	function save(changes: Partial<UserSettings>) {
		const current = account.me;
		if (!current) return;
		waiting = { ...waiting, ...changes };
		saveState = 'saving';
		saveErrors = {};
		if (!sending) void sendWaiting(current.settings);
		setMe({ ...current, settings: { ...current.settings, ...changes } });
	}

	/** `confirmed` is what the server has: a failed save goes back to it, not to an unsaved change. */
	async function sendWaiting(confirmed: UserSettings) {
		sending = true;
		// One setting per save, so a date the server refuses does not take another change with it.
		for (let key; (key = Object.keys(waiting)[0] as SettingKey | undefined);) {
			const { [key]: value, ...rest } = waiting;
			waiting = rest;
			let failed = '';
			try {
				confirmed = await updateSettings({ [key]: value });
			} catch (error) {
				failed = `${failure(error)} Your change was not saved.`;
			}
			// A newer value of the same setting is next, and says how it went itself.
			if (failed && !(key in waiting)) saveErrors = { ...saveErrors, [key]: failed };
			if (account.me) setMe({ ...account.me, settings: { ...confirmed, ...waiting } });
		}
		sending = false;
		saveState = Object.keys(saveErrors).length ? 'idle' : 'saved';
	}

	// ---- Exam date: its own form, which saves it. It loads when it is asked for. ----
	let ExamDate = $state.raw<typeof import('#lib/components/learn/ExamDate.svelte').default>();
	let dateOpen = $state(false);
	let dateFailed = $state(false);

	async function openDate() {
		dateFailed = false;
		// Another setting on its way would come back with the old date.
		if (saveState === 'saving') return;
		try {
			ExamDate ??= (await import('#lib/components/learn/ExamDate.svelte')).default;
			dateOpen = true;
		} catch {
			dateFailed = true;
		}
	}

	// ---- Download my data: the API's answer, saved as a file from the browser ----
	let download = $state<'idle' | 'preparing' | 'done' | 'error'>('idle');
	let downloadedFile = $state('');
	let downloadError = $state('');

	async function downloadMyData() {
		if (download === 'preparing') return;
		download = 'preparing';
		try {
			const mine = await exportMyData();
			const name = `oplan-aral-my-data-${isoDay(mine.exportedAt)}.json`;
			const file = new Blob([JSON.stringify(mine, null, 2)], { type: 'application/json' });
			const url = URL.createObjectURL(file);
			const link = document.createElement('a');
			link.href = url;
			link.download = name;
			document.body.append(link);
			link.click();
			link.remove();
			// Some phone browsers read the file only after the click, so it is kept a little longer.
			setTimeout(() => URL.revokeObjectURL(url), 60_000);
			downloadedFile = name;
			download = 'done';
		} catch (error) {
			downloadError =
				error instanceof ApiError
					? error.message
					: 'We could not prepare your file. Check your connection, then try again.';
			download = 'error';
		}
	}

	// ---- Delete account ----
	let deleteOpen = $state(false);
	let confirmText = $state('');
	let deleting = $state(false);
	let deleteError = $state('');
	const confirmed = $derived(confirmText.trim() === CONFIRM_WORD);

	function askToDelete() {
		confirmText = '';
		deleteError = '';
		deleteOpen = true;
	}

	async function removeAccount() {
		deleting = true;
		deleteError = '';
		let userId: string | undefined;
		try {
			userId = (await getClerk()).user?.id;
			await deleteAccount();
		} catch (error) {
			deleting = false;
			deleteError = failure(error);
			// Marked as a study account since this page loaded: trying again can't work.
			if (error instanceof ApiError && error.code === 'study_account' && account.me) {
				setMe({ ...account.me, isTestAccount: true });
			}
			return;
		}
		forgetAdmin();
		// The account's exams are gone, so the copies of their answers on this device go too, and
		// what Learn kept here.
		clearAllBackups();
		if (userId) await endLearn(userId);
		try {
			// The Clerk user is gone already; this clears the session in this browser.
			await (await getClerk()).signOut();
		} catch {
			// Nothing to sign out of: carry on to the landing page.
		}
		location.assign(resolve(''));
	}

	const examsText = $derived(
		examCount === undefined
			? 'all your exams'
			: `your ${examCount} exam${examCount === 1 ? '' : 's'}`
	);
</script>

<svelte:head>
	<title>Settings · Oplan Aral</title>
</svelte:head>

<!-- Where a control will be, while the settings load -->
{#snippet grey(size: string)}
	<div class={cn('rounded-full bg-muted motion-safe:animate-pulse', size)} aria-hidden="true"></div>
{/snippet}

<PageHeader title={data.head.title} />

<div class="grid grid-cols-1 items-start gap-3.5 lg:grid-cols-2">
	<div class="flex min-w-0 flex-col gap-3.5">
		<Panel title="Preferences">
			{#snippet action()}
				<span class="text-xs text-muted-foreground" role="status">
					{!settings && !me.error
						? 'Loading…'
						: saveState === 'saving'
							? 'Saving…'
							: saveState === 'saved'
								? 'Saved'
								: ''}
				</span>
			{/snippet}
			{#if me.error && !settings}
				<LoadError
					class="py-8 shadow-none"
					error={me.error}
					title="We could not load your settings"
					onretry={me.retry}
				/>
			{:else}
				{#if saveError}
					<p class="mb-2 text-sm text-destructive" role="alert">{saveError}</p>
				{/if}
				<div class="-mt-2 -mb-1.5" aria-busy={!settings || undefined}>
					<OptionRow label="Questions per subject">
						{#if settings}
							<Segmented
								label="Default questions per subject"
								bind:value={() => settings.defaultCount, (v) => save({ defaultCount: v })}
								options={QUESTION_COUNTS.map((n) => ({ value: n, label: String(n) }))}
							/>
						{:else}{@render grey('h-10 w-64')}{/if}
					</OptionRow>
					<OptionRow label="Timer on by default" for="timer-default" labelId="timer-default-label">
						{#if settings}
							<Switch
								id="timer-default"
								aria-labelledby="timer-default-label"
								bind:checked={() => settings.timerOnByDefault, (v) => save({ timerOnByDefault: v })}
							/>
						{:else}{@render grey('h-[18.4px] w-8')}{/if}
					</OptionRow>
					<OptionRow label="Exam date">
						{#if settings}
							<Button
								variant="secondary"
								class={cn(pill, 'tabular aria-disabled:opacity-50 pointer-fine:min-h-9')}
								aria-disabled={saveState === 'saving' || undefined}
								onclick={openDate}
							>
								{#if settings.examDate}
									{longDate(settings.examDate)}<span class="sr-only">, change it</span>
								{:else}
									Add date
								{/if}
							</Button>
						{:else}{@render grey('h-9 w-28')}{/if}
					</OptionRow>
					<OptionRow
						label="Buzz on Check"
						for="buzz"
						labelId="buzz-label"
						note="In Learn, on Android phones"
					>
						{#if settings}
							<Switch
								id="buzz"
								aria-labelledby="buzz-label"
								bind:checked={() => settings.buzz, (v) => save({ buzz: v })}
							/>
						{:else}{@render grey('h-[18.4px] w-8')}{/if}
					</OptionRow>
					<OptionRow label="Theme">
						<Segmented
							label="Theme"
							bind:value={() => theme.current, (v) => theme.set(v)}
							options={[
								{ value: 'light', label: 'Light' },
								{ value: 'dark', label: 'Dark' }
							]}
						/>
					</OptionRow>
				</div>
				<p class="mt-2 text-sm text-destructive empty:hidden" role="alert">
					{dateFailed ? 'The date form did not load. Check your connection, then try again.' : ''}
				</p>
			{/if}
		</Panel>

		<!-- The questions this student reported, and what happened to each -->
		<MyReports />
	</div>

	<div class="flex min-w-0 flex-col gap-3.5">
		<Panel title="Account">
			<div class="-mt-2 -mb-1.5">
				<!-- A full page load: Clerk takes its screens only as it starts, so an in-app visit would
				     open the page and then reload it (getClerkUI). -->
				<OptionRow label="Email and password" note={account.email ?? 'Loading…'}>
					<Button
						variant="secondary"
						class={cn(pill, 'pointer-fine:min-h-9')}
						href={resolve('app/settings/account')}
						data-sveltekit-reload
					>
						Change<span class="sr-only"> your email or password</span>
					</Button>
				</OptionRow>
				<OptionRow
					label="My data"
					note="One file with your exams, answers, scores, Learn work and daily use"
					noteId="download-help"
				>
					<!-- aria-disabled, not disabled, while preparing: a disabled button drops keyboard focus -->
					<Button
						variant="secondary"
						class={cn(pill, 'aria-disabled:opacity-50 pointer-fine:min-h-9')}
						aria-disabled={download === 'preparing' || undefined}
						aria-describedby="download-help"
						onclick={downloadMyData}
					>
						{#if download === 'preparing'}
							Preparing…
						{:else}
							{download === 'error' ? 'Try again' : 'Download'}<span class="sr-only"> my data</span>
						{/if}
					</Button>
				</OptionRow>
				<p class="text-sm wrap-anywhere text-foreground" role="status">
					{#if download === 'preparing'}
						<!-- Heard, not shown: the button says it, but screen readers may skip its new name -->
						<span class="sr-only">Preparing your file…</span>
					{:else if download === 'done'}
						<span class="mb-3 block">Downloaded {downloadedFile}.</span>
					{/if}
				</p>
				{#if download === 'error'}
					<p class="mb-3 text-sm text-destructive" role="alert">{downloadError}</p>
				{/if}
				{#if studyAccount}
					<p class="border-t py-3 text-sm leading-relaxed text-muted-foreground">
						This is a study account, so it can't be deleted here. To leave the study and delete it,
						email <a
							href="mailto:{CONTACT_EMAIL}"
							class="font-medium text-foreground underline underline-offset-4">{CONTACT_EMAIL}</a
						>.
					</p>
				{:else}
					<OptionRow label="Delete account" note="Your exams and scores go with it">
						{#if !account.me && !me.error}
							<!-- Until the account loads, no button: it may be a study account. (If loading fails,
							     the button shows; the API checks again.) -->
							{@render grey('h-9 w-20')}
						{:else}
							<Button
								variant="destructive"
								class={cn(pill, 'pointer-fine:min-h-9')}
								onclick={askToDelete}
							>
								Delete<span class="sr-only"> account</span>
							</Button>
						{/if}
					</OptionRow>
				{/if}
			</div>
		</Panel>

		<Panel title="Help">
			<!-- The address is written out: many phones have no mail app set up, so a student can copy it -->
			<!-- eslint-disable svelte/no-navigation-without-resolve -- a mailto: link, and resolve() plus a hash -->
			<p class="text-sm leading-relaxed text-muted-foreground">
				Questions or feedback? Email
				<a
					href={feedbackHref('Settings')}
					class="font-medium wrap-anywhere text-foreground underline underline-offset-4"
					>{CONTACT_EMAIL}</a
				>.
			</p>
			<ul class="mt-1 -mb-2 flex flex-wrap gap-x-5">
				<li><a href={resolve('privacy')} class={helpLink}>Privacy policy</a></li>
				<li><a href={resolve('terms')} class={helpLink}>Terms of use</a></li>
				<li>
					<a href={SOURCES_HREF} class={helpLink}>Where the questions come from</a>
				</li>
			</ul>
		</Panel>
	</div>
</div>

{#if ExamDate}
	<ExamDate bind:open={dateOpen} saved={settings?.examDate ?? null} />
{/if}

<!-- D4: centred from 640px; on phones it slides up from the bottom. -->
<Modal
	bind:open={deleteOpen}
	dismissable={!deleting}
	title="Delete your account?"
	description={studyAccount
		? undefined
		: `Your account, ${examsText}, every score and everything you did in Learn will be deleted for good. You can't undo this.`}
>
	{#if !studyAccount}
		<Field.Field>
			<Field.Label for="confirm-delete">Type {CONFIRM_WORD} to confirm</Field.Label>
			<Input
				id="confirm-delete"
				bind:value={confirmText}
				autocomplete="off"
				autocapitalize="characters"
				spellcheck={false}
				class="h-11"
				disabled={deleting}
			/>
		</Field.Field>
	{/if}
	{#if deleteError}
		<p class="text-sm text-destructive" role="alert">{deleteError}</p>
	{/if}
	{#snippet actions()}
		<Button variant="outline" class={pill} onclick={() => (deleteOpen = false)} disabled={deleting}>
			{studyAccount ? 'Close' : 'Cancel'}
		</Button>
		{#if !studyAccount}
			<Button
				variant="destructive"
				class={pill}
				disabled={!confirmed || deleting}
				onclick={removeAccount}
			>
				{deleting ? 'Deleting…' : deleteError ? 'Try again' : 'Delete account'}
			</Button>
		{/if}
	{/snippet}
</Modal>
