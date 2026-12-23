<script lang="ts">
	// S8 Settings and D4 Delete account. Settings save to the API as soon as they change, so New
	// exam (S2) picks up the default count and timer, and Learn the exam date and the buzz.
	// "Your reports" lists the questions the
	// student reported. Help and legal has the feedback email and the privacy and terms pages.
	// Account links to Email and password (Clerk's own screen) and downloads the
	// student's data as a file. Delete removes the account, logs out and goes to the landing page; a study
	// account can't be deleted here, so it gets an email address to write to instead.
	import { resolve } from '$app/paths';
	import ArrowRight from '@lucide/svelte/icons/arrow-right';
	import Download from '@lucide/svelte/icons/download';
	import KeyRound from '@lucide/svelte/icons/key-round';
	import Mail from '@lucide/svelte/icons/mail';
	import Trash from '@lucide/svelte/icons/trash-2';
	import LoadError from '#lib/components/common/LoadError.svelte';
	import PageHeader from '#lib/components/common/PageHeader.svelte';
	import Segmented from '#lib/components/common/Segmented.svelte';
	import Modal from '#lib/components/common/Modal.svelte';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Field from '#lib/components/ui/field/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import { Switch } from '#lib/components/ui/switch/index.js';
	import Panel from '#lib/components/student/Panel.svelte';
	import { isoDay } from '#lib/components/student/format.js';
	import { pill } from '#lib/components/student/styles.js';
	import { getClerk } from '#lib/auth/clerk.js';
	import { ApiError } from '#lib/api/client.js';
	import { deleteAccount, exportMyData, updateSettings, type UserSettings } from '#lib/api/me.js';
	import { resource } from '#lib/api/resource.svelte.js';
	import { CONTACT_EMAIL, feedbackHref } from '#lib/data/contact.js';
	import { DATE_FIELD, EXAM_DATE_HELP, examDateRange } from '#lib/data/exam-date.js';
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

	// The settings' words, shared with their loading skeleton so it wraps the same way.
	const COUNT_LABEL = 'Questions per subject';
	const COUNT_HELP = 'New exams start with this many. You can still change it for each exam.';
	const TIMER_LABEL = 'Timer on by default';
	const TIMER_HELP =
		'New exams start timed. You can turn the timer off when you set up an exam or during it.';
	const DATE_LABEL = 'Exam date';
	const DATE_HELP = 'Learn counts the days, and plans mock exams more often in the last month.';
	const BUZZ_LABEL = 'Buzz on Check';
	const BUZZ_HELP = "A tiny buzz on Android phones. iPhones don't support it.";

	/** The terms' list of sources. */
	const SOURCES_HREF = `${resolve('terms')}#sources`;

	// Help and legal: rows with lines between them on phones. From 640px the page links share a row
	// under the feedback link, or beside it when the card is wide enough for all four.
	const helpRow = 'py-1 first:pt-0 last:pb-0 sm:py-0';
	const helpLink =
		'flex min-h-11 items-center justify-between gap-2 text-sm font-medium underline-offset-4 hover:underline sm:w-fit sm:justify-start [&_svg]:size-4 [&_svg]:flex-none [&_svg]:text-muted-foreground';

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
	/** What the last save changed: its card shows how it went */
	let saveKey = $state<SettingKey>();
	/** Changes not sent yet. Only the newest value of each setting is kept. */
	let waiting: Partial<UserSettings> = {};
	let sending = false;
	const inLearn = (key?: SettingKey) => key === 'examDate' || key === 'buzz';

	function save(changes: Partial<UserSettings>) {
		const current = account.me;
		if (!current) return;
		waiting = { ...waiting, ...changes };
		saveState = 'saving';
		saveErrors = {};
		saveKey = Object.keys(changes)[0] as SettingKey;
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

	// ---- Exam date: saved when it is a whole date in range. While 2027 is typed, the field already
	// reports the years 0002, 0020 and 0202, so what is wrong with a date shows only on leaving it. ----
	const dateRange = examDateRange();
	/**
	 * What the student put in the field, until they leave it. An answer to a save that comes while
	 * they are still typing changes the setting, but never the field under their fingers.
	 */
	let typedDate = $state<string | null>(null);
	const examDate = $derived(typedDate ?? settings?.examDate ?? '');
	let dateWrong = $state(false);
	let dateInput = $state<HTMLInputElement | null>(null);
	const dateError = $derived(dateWrong ? EXAM_DATE_HELP : (saveErrors.examDate ?? ''));

	function saveDate() {
		if (!examDate || !dateInput?.validity.valid) return;
		dateWrong = false;
		if (examDate !== settings?.examDate) save({ examDate });
	}

	function leaveDate() {
		dateWrong = !dateInput?.validity.valid;
		// Back to the setting: the date just saved, or the old one if the save failed or the field was
		// emptied (only "Remove date" removes it).
		if (!dateWrong) typedDate = null;
	}

	function removeDate() {
		dateWrong = false;
		typedDate = null;
		save({ examDate: null });
		// A date with a part missing already counts as empty, so its other parts have to go by hand.
		if (dateInput) dateInput.value = '';
		// The button goes away with the date.
		dateInput?.focus();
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
	const deleteText = $derived(
		`This removes your account, ${examsText}, every score and everything you did in Learn. It can't be undone.`
	);
</script>

<!-- Words shown in grey while the settings load: each line gets a grey bar of its own length -->
{#snippet grey(text: string)}
	<span class="rounded bg-muted box-decoration-clone text-transparent motion-safe:animate-pulse"
		>{text}</span
	>
{/snippet}

{#snippet saveStatus(shown: boolean)}
	<span class="text-xs text-muted-foreground" role="status">
		{shown && saveState === 'saving' ? 'Saving…' : shown && saveState === 'saved' ? 'Saved' : ''}
	</span>
{/snippet}
{#snippet saveFailed(error: string)}
	<p class="mb-4 text-sm text-destructive" role="alert">{error}</p>
{/snippet}

<svelte:head>
	<title>Settings · Oplan Aral</title>
</svelte:head>

<PageHeader title={data.head.title} description={data.head.description} />

<div class="grid grid-cols-1 gap-3.5 md:grid-cols-2 lg:grid-cols-12">
	<!-- Exam defaults -->
	<Panel title="Exam defaults" i={1} class="md:col-span-2 lg:col-span-7">
		{#snippet action()}{@render saveStatus(!inLearn(saveKey))}{/snippet}
		{#if me.error && !settings}
			<LoadError
				class="py-8 shadow-none"
				error={me.error}
				title="We could not load your settings"
				onretry={me.retry}
			/>
		{:else if !settings}
			<!-- Loading: the two settings laid out as they will be, their words and controls in grey,
			     so the cards below stay put when they arrive (the descriptions wrap the same way). -->
			<div aria-busy="true">
				<div aria-hidden="true">
					<Field.Group class="gap-6">
						<Field.Set>
							<Field.Legend variant="label">{@render grey(COUNT_LABEL)}</Field.Legend>
							<Field.Description>{@render grey(COUNT_HELP)}</Field.Description>
							<div
								class="flex w-full max-w-md rounded-full bg-muted p-[3px] motion-safe:animate-pulse"
							>
								{#each QUESTION_COUNTS as n (n)}
									<span
										class="invisible min-h-11 flex-1 px-1.5 text-xs font-medium pointer-fine:min-h-9"
										>{n}</span
									>
								{/each}
							</div>
						</Field.Set>
						<Field.Separator />
						<Field.Field orientation="horizontal">
							<Field.Content>
								<Field.Label>{@render grey(TIMER_LABEL)}</Field.Label>
								<Field.Description>{@render grey(TIMER_HELP)}</Field.Description>
							</Field.Content>
							<div
								class="h-[18.4px] w-8 shrink-0 rounded-full bg-muted motion-safe:animate-pulse"
							></div>
						</Field.Field>
					</Field.Group>
				</div>
				<span class="sr-only" role="status">Loading your settings</span>
			</div>
		{:else}
			{@const error = saveErrors.defaultCount ?? saveErrors.timerOnByDefault}
			{#if error}{@render saveFailed(error)}{/if}
			<Field.Group class="gap-6">
				<Field.Set>
					<Field.Legend variant="label">{COUNT_LABEL}</Field.Legend>
					<Field.Description>{COUNT_HELP}</Field.Description>
					<!-- With large text the counts scroll sideways in their own row, not the page. -->
					<div class="-m-1 overflow-x-auto p-1">
						<Segmented
							label="Default questions per subject"
							bind:value={() => settings.defaultCount, (v) => save({ defaultCount: v })}
							stretch
							class="max-w-md min-w-max"
							options={QUESTION_COUNTS.map((n) => ({ value: n, label: String(n) }))}
						/>
					</div>
				</Field.Set>
				<Field.Separator />
				<Field.Field orientation="horizontal">
					<Field.Content>
						<Field.Label for="timer-default" id="timer-default-label">{TIMER_LABEL}</Field.Label>
						<Field.Description>{TIMER_HELP}</Field.Description>
					</Field.Content>
					<Switch
						id="timer-default"
						aria-labelledby="timer-default-label"
						bind:checked={() => settings.timerOnByDefault, (v) => save({ timerOnByDefault: v })}
					/>
				</Field.Field>
			</Field.Group>
		{/if}
	</Panel>

	<!-- Learn. When the settings fail to load, the card above says so and tries again. -->
	{#if settings || !me.error}
		<Panel title="Learn" i={2} class="lg:col-span-5">
			{#snippet action()}{@render saveStatus(inLearn(saveKey))}{/snippet}
			{#if !settings}
				<div aria-busy="true" aria-hidden="true">
					<Field.Group class="gap-6">
						<Field.Field>
							<Field.Label>{@render grey(DATE_LABEL)}</Field.Label>
							<Field.Description>{@render grey(DATE_HELP)}</Field.Description>
							<div class="h-11 max-w-56 rounded-lg bg-muted motion-safe:animate-pulse"></div>
						</Field.Field>
						<Field.Separator />
						<Field.Field orientation="horizontal">
							<Field.Content>
								<Field.Label>{@render grey(BUZZ_LABEL)}</Field.Label>
								<Field.Description>{@render grey(BUZZ_HELP)}</Field.Description>
							</Field.Content>
							<div
								class="h-[18.4px] w-8 shrink-0 rounded-full bg-muted motion-safe:animate-pulse"
							></div>
						</Field.Field>
					</Field.Group>
				</div>
			{:else}
				{#if saveErrors.buzz}{@render saveFailed(saveErrors.buzz)}{/if}
				<Field.Group class="gap-6">
					<Field.Field data-invalid={dateError ? true : undefined}>
						<Field.Label for="exam-date">{DATE_LABEL}</Field.Label>
						<Field.Description id="exam-date-help">{DATE_HELP}</Field.Description>
						<div class="flex flex-wrap items-center gap-2">
							<Input
								bind:ref={dateInput}
								bind:value={() => examDate, (v) => (typedDate = v)}
								id="exam-date"
								type="date"
								min={dateRange.min}
								max={dateRange.max}
								class="{DATE_FIELD} w-56"
								aria-describedby={dateError ? 'exam-date-help exam-date-error' : 'exam-date-help'}
								aria-invalid={dateError ? true : undefined}
								onchange={saveDate}
								onblur={leaveDate}
							/>
							{#if settings.examDate}
								<Button variant="ghost" class={pill} onclick={removeDate}>Remove date</Button>
							{/if}
						</div>
						{#if dateError}
							<Field.Error id="exam-date-error">{dateError}</Field.Error>
						{/if}
					</Field.Field>
					<Field.Separator />
					<Field.Field orientation="horizontal">
						<Field.Content>
							<Field.Label for="buzz" id="buzz-label">{BUZZ_LABEL}</Field.Label>
							<Field.Description>{BUZZ_HELP}</Field.Description>
						</Field.Content>
						<Switch
							id="buzz"
							aria-labelledby="buzz-label"
							bind:checked={() => settings.buzz, (v) => save({ buzz: v })}
						/>
					</Field.Field>
				</Field.Group>
			{/if}
		</Panel>
	{/if}

	<!-- Appearance -->
	<Panel title="Appearance" i={3} class="lg:col-span-12">
		<Field.Set>
			<Field.Legend variant="label">Theme</Field.Legend>
			<Field.Description>Dark is easier on the eyes at night.</Field.Description>
			<Segmented
				label="Theme"
				bind:value={() => theme.current, (v) => theme.set(v)}
				stretch
				class="max-w-xs"
				options={[
					{ value: 'light', label: 'Light' },
					{ value: 'dark', label: 'Dark' }
				]}
			/>
		</Field.Set>
	</Panel>

	<!-- Your reports (the questions this student reported, and what happened to each), then Help and
	     legal. Both before the account row, so Delete account stays the last thing on the page. -->
	<MyReports i={4} class="md:col-span-2 lg:col-span-12" />

	<Panel
		title="Help and legal"
		titleId="help-legal-title"
		i={5}
		class="md:col-span-2 lg:col-span-12"
	>
		<ul
			class="-mt-2 flex flex-col divide-y divide-border sm:flex-row sm:flex-wrap sm:gap-x-6 sm:gap-y-1 sm:divide-y-0"
			aria-labelledby="help-legal-title"
		>
			<li class={cn(helpRow, 'sm:basis-full @min-[62rem]:mr-auto @min-[62rem]:basis-auto')}>
				<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- a mailto: link -->
				<a href={feedbackHref('Settings')} class={helpLink} aria-describedby="help-email">
					Send feedback or ask for help
					<Mail aria-hidden="true" />
				</a>
				<!-- The address is written out: many phones have no mail app set up, so a student can copy it -->
				<p id="help-email" class="pb-2 text-sm text-muted-foreground sm:pb-0">
					Email <span class="wrap-anywhere text-foreground select-all">{CONTACT_EMAIL}</span>. Say
					what happened and on which page.
				</p>
			</li>
			<li class={helpRow}>
				<a href={resolve('privacy')} class={helpLink}>
					Privacy policy
					<ArrowRight aria-hidden="true" />
				</a>
			</li>
			<li class={helpRow}>
				<a href={resolve('terms')} class={helpLink}>
					Terms of use
					<ArrowRight aria-hidden="true" />
				</a>
			</li>
			<li class={helpRow}>
				<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- resolve() plus a hash -->
				<a href={SOURCES_HREF} class={helpLink}>
					Where the questions come from
					<ArrowRight aria-hidden="true" />
				</a>
			</li>
		</ul>
	</Panel>

	<!-- Account -->
	<Panel title="Account" i={6} class="lg:col-span-7">
		<Field.Field>
			<Field.Label for="email">Email</Field.Label>
			{#if account.email}
				<Input id="email" type="email" value={account.email} readonly class="h-11 bg-muted" />
			{:else}
				<div class="h-11 rounded-lg bg-muted motion-safe:animate-pulse" aria-busy="true"></div>
			{/if}
			<Field.Description>
				You log in with this email. Change it or your password under Email and password.
			</Field.Description>
		</Field.Field>
		<div class="mt-4 flex flex-wrap gap-2">
			<!-- A full page load: Clerk takes its screens only as it starts, so an in-app visit would
			     open the page and then reload it (getClerkUI). -->
			<Button
				variant="secondary"
				class={pill}
				href={resolve('app/settings/account')}
				data-sveltekit-reload
			>
				<KeyRound data-icon="inline-start" />
				Email and password
			</Button>
			<!-- aria-disabled, not disabled, while preparing: a disabled button drops keyboard focus -->
			<Button
				variant="secondary"
				class={cn(pill, 'aria-disabled:opacity-50')}
				aria-disabled={download === 'preparing' || undefined}
				aria-describedby="download-help"
				onclick={downloadMyData}
			>
				<Download data-icon="inline-start" />
				{download === 'preparing'
					? 'Preparing…'
					: download === 'error'
						? 'Try again'
						: 'Download my data'}
			</Button>
		</div>
		<p id="download-help" class="mt-3 text-sm text-muted-foreground">
			Download a file with your exams, answers, scores, reviews, Learn answers, finished lessons,
			exam date and daily use.
		</p>
		<p class="text-sm wrap-anywhere text-foreground" role="status">
			{#if download === 'preparing'}
				<!-- Heard, not shown: the button says it, but screen readers may skip its new name -->
				<span class="sr-only">Preparing your file…</span>
			{:else if download === 'done'}
				<span class="mt-2 block">Downloaded {downloadedFile}.</span>
			{/if}
		</p>
		{#if download === 'error'}
			<p class="mt-2 text-sm text-destructive" role="alert">{downloadError}</p>
		{/if}
	</Panel>

	<!-- Delete account -->
	<Panel title="Delete account" i={7} class="md:col-span-2 lg:col-span-5">
		{#if studyAccount}
			<p class="text-sm leading-relaxed text-muted-foreground">
				This is a study account, so it can't be deleted here. To leave the study and delete it,
				email <a
					href="mailto:{CONTACT_EMAIL}"
					class="font-medium text-foreground underline underline-offset-4">{CONTACT_EMAIL}</a
				>.
			</p>
		{:else if !account.me && !me.error}
			<!-- Until the account loads, no button: it may be a study account. (If loading fails, the
			     button shows; the API checks again.) -->
			<div aria-busy="true">
				<p class="text-sm leading-relaxed" aria-hidden="true">{@render grey(deleteText)}</p>
				<div class="mt-4 h-11 w-40 rounded-full bg-muted motion-safe:animate-pulse"></div>
			</div>
		{:else}
			<p class="text-sm leading-relaxed text-muted-foreground">{deleteText}</p>
			<Button variant="destructive" class={cn(pill, 'mt-4 self-start')} onclick={askToDelete}>
				<Trash data-icon="inline-start" />
				Delete account
			</Button>
		{/if}
	</Panel>
</div>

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
