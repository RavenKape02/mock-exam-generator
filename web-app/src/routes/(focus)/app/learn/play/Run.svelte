<script lang="ts">
	// Loads one run (a lesson, a Quick 5 or today's review), hands it to the player, and saves what
	// the student does. Answers go to the outbox, which sends them in the background, so nothing in
	// the player ever waits for the network.
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { navigating, page } from '$app/state';
	import { resolve } from '$app/paths';
	import { api, ApiError } from '#lib/api/client.js';
	import {
		getReview,
		startQuick5,
		type LearnAnswer,
		type LearnHome,
		type QuickSize
	} from '#lib/api/learn.js';
	import { getClerk } from '#lib/auth/clerk.js';
	import { sendToLogin } from '#lib/auth/login.js';
	import Player from '#lib/components/learn/Player.svelte';
	import { preloadSteps } from '#lib/components/learn/steps/load.js';
	import { isoDay } from '#lib/components/student/format.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import { topicPracticeHref } from '#lib/data/exams.js';
	import { loadLesson } from '#lib/learn/lessons/load.js';
	import { quickOf } from '#lib/learn/plan.js';
	import { bankRun, expandLesson, reviewToday, waitingFor } from '#lib/learn/play.js';
	import type { Grade, LessonPlace, PlayRun, PlayStep, StepValue } from '#lib/learn/types.js';
	import { account, refreshMe } from '#lib/state/account.svelte.js';
	import {
		KEEP_OPEN,
		onAtRisk,
		onLoggedOut,
		openOutbox,
		saveAnswer,
		saveFinish,
		settle,
		waitingAnswers
	} from '#lib/state/learn-outbox.js';
	import { clearPlace, readPlace, writePlace } from '#lib/state/learn-place.js';
	import Message from './Message.svelte';
	import { runKey, titleOf, type RunRequest } from './request.js';
	import Skeleton from './Skeleton.svelte';

	interface Props {
		/** Read once: the page renders a fresh one for another run. */
		request: RunRequest;
	}

	let { request }: Props = $props();

	/** A step, scene or lesson file that did not load, unlike an answer from the API. */
	class FileError extends Error {}

	type View =
		| { kind: 'loading' }
		| { kind: 'playing'; run: PlayRun }
		/** Nothing left to answer, and nothing answered before either */
		| { kind: 'nothing' }
		/** The last answers are still on this device, so a new Quick 5 has to wait */
		| { kind: 'unsaved' }
		| { kind: 'error'; error: unknown };

	let view = $state.raw<View>({ kind: 'loading' });
	let streak = $state.raw<{ days: number; todayDone: boolean } | null>(null);
	/** The Quick 5 a finished lesson can go on with: null when its topic has none now */
	let nextQuick = $state.raw<QuickSize | null>();
	let loggedOut = $state(false);
	let atRisk = $state(false);
	let logInButton = $state<HTMLButtonElement>();
	/** Files that failed on this visit: the second time, only a reload can find the new ones. */
	let fileFailures = $state(0);

	const title = $derived(titleOf(request));
	/** Learn, on this run's level, subject and topic. A review mixes topics. */
	const exitHref = $derived.by(() => {
		let query = `level=${request.level}`;
		if (request.kind !== 'review') {
			// A lesson's id is its level, subject, topic and name.
			const [, subject, topic] =
				request.kind === 'lesson'
					? request.lesson.id.split('/')
					: ['', request.subject, request.topic];
			query += `&subject=${subject}&topic=${topic}`;
		}
		return `${resolve('app/learn')}?${query}`;
	});
	let userId = '';
	/** The student went to another page. */
	let gone = false;
	/** The newest answer of a review or a Quick 5, when this device knows it. */
	let newest: LearnAnswer | undefined;

	onMount(() => {
		start();
		const stop = onLoggedOut((now) => {
			// The line goes, and the focus with it: the heading takes it, as at the start of a step.
			if (!now && logInButton && document.activeElement === logInButton) {
				document.querySelector<HTMLElement>('main h2')?.focus({ preventScroll: true });
			}
			loggedOut = now;
		});
		const stopRisk = onAtRisk((now) => (atRisk = now));
		return () => {
			gone = true;
			stop();
			stopRisk();
		};
	});

	async function start() {
		view = { kind: 'loading' };
		try {
			const clerk = await getClerk();
			if (gone) return;
			if (!clerk.user) return sendToLogin();
			userId = clerk.user.id;
			openOutbox(userId);
			loadHome();
			const next = await loadRun();
			if (next.kind === 'playing') await needFiles(preloadSteps(next.run.steps));
			if (gone) return;
			view = next;
			// Everything was answered before this visit, maybe on two phones, so its end may not be saved.
			// If it is, this changes nothing: it has the same id again.
			if (next.kind === 'playing' && !next.run.steps.length) finishQuestions();
		} catch (error) {
			if (gone) return;
			if (error instanceof FileError) fileFailures++;
			view = { kind: 'error', error };
		}
	}

	/** For the finish screen. Nothing waits for it, and without it the screen says "Today counts". */
	async function loadHome() {
		await settle();
		// Not `getLearnHome`: with the log-in ended, that one leaves for the log-in page.
		const home = await api<LearnHome>('learn', {
			query: { level: request.level },
			onSignedOut: 'throw'
		}).catch(() => null);
		if (!home) return;
		streak = home.streak;
		if (request.kind !== 'lesson') return;
		const [, subject, slug] = request.lesson.id.split('/');
		const topic = home.topics.find((t) => t.subject === subject && t.topic === slug);
		nextQuick = topic ? quickOf(topic, home.usage) : null;
	}

	function needFiles<T>(files: Promise<T>): Promise<T> {
		return files.catch((error: unknown) => {
			throw new FileError('A file did not load', { cause: error });
		});
	}

	function loadRun(): Promise<View> {
		if (request.kind === 'lesson') return loadLessonRun(request);
		return request.kind === 'review' ? loadReview(request) : loadQuick5(request);
	}

	async function loadLessonRun({ lesson: { id } }: RunRequest & { kind: 'lesson' }): Promise<View> {
		const lesson = await needFiles(loadLesson(id));
		if (!lesson) throw new FileError(`No lesson "${id}"`);
		const steps = expandLesson(lesson);
		const order = steps.map((step) => step.id);
		const place = readPlace(userId, id, order) ?? undefined;
		return { kind: 'playing', run: { kind: 'lesson', title, steps, lessonId: id, place } };
	}

	/**
	 * A list of questions, with the answers it may not know of yet. Those are read before the request
	 * too: one that gets in while the list is on its way is no longer waiting when the list arrives.
	 */
	async function withWaiting<T>(ask: () => Promise<T>): Promise<[T, LearnAnswer[]]> {
		const sending = waitingAnswers();
		const list = await ask();
		return [list, [...sending, ...waitingAnswers()]];
	}

	async function loadReview({ level }: RunRequest): Promise<View> {
		// What was just answered must be in first, or it would be asked again.
		await settle();
		const [review, answers] = await withWaiting(() => getReview(level));
		const now = isoDay(new Date().toISOString());
		const { questions, given } = reviewToday(review.questions, answers, (at) => isoDay(at) === now);
		newest = given.at(-1);
		const waiting = waitingFor(given, { kind: 'review' });
		const { steps, before } = bankRun({ ...review, questions, level, waiting });
		if (!steps.length && !before.asked) return { kind: 'nothing' };
		return { kind: 'playing', run: { kind: 'review', title, steps, before } };
	}

	async function loadQuick5(quick: RunRequest & { kind: 'quick5' }): Promise<View> {
		const { level, subject, topic } = quick;
		// The set's id is in the address before the first request, so a reload, or a reply that got
		// lost, comes back to the same questions and is never charged twice.
		let id = page.url.searchParams.get('set') ?? '';
		if (!UUID.test(id)) {
			id = newId();
			await keepSet(quick, id);
		}
		const ask = async () => {
			const [set, answers] = await withWaiting(() => startQuick5({ id, level, subject, topic }));
			const waiting = waitingFor(answers, { kind: 'quick5', setId: set.id });
			newest = answers.filter((a) => a.kind === 'quick5' && a.setId === set.id).pop();
			return { set, ...bankRun({ ...set, level, waiting }) };
		};
		await settle();
		let answer = await ask();
		// Another set with nothing left to ask is the one just finished: its answers have not arrived.
		const isOldSet = () => answer.set.id !== id && !answer.steps.length;
		if (isOldSet()) {
			if (await settle()) answer = await ask();
			if (isOldSet()) return { kind: 'unsaved' };
		}
		const { set, steps, before } = answer;
		if (set.id !== id) await keepSet(quick, set.id);
		// Today's limit went down. The next page reads it again if this fails.
		refreshMe().catch(() => {});
		if (!steps.length && !before.asked) return { kind: 'nothing' };
		const name = titleOf(quick, before.asked + steps.length);
		return { kind: 'playing', run: { kind: 'quick5', title: name, steps, before, setId: set.id } };
	}

	/** On the way to another page or run, whose files may still be loading. */
	function leaving(): boolean {
		const to = navigating.to?.url;
		if (!to) return false;
		const { pathname, searchParams } = page.url;
		return to.pathname !== pathname || runKey(to.searchParams) !== runKey(searchParams);
	}

	async function keepSet({ level, subject, topic }: RunRequest & { kind: 'quick5' }, id: string) {
		// A new address now would cancel the way out.
		if (gone || leaving()) return;
		const query = `quick=${level}/${subject}/${topic}&set=${id}`;
		// eslint-disable-next-line svelte/no-navigation-without-resolve -- resolve() plus a query
		await goto(`${resolve('app/learn/play')}?${query}`, { replace: true, reset: false });
	}

	const UUID = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;

	/** A random UUID (version 4). `crypto.randomUUID` is missing before Safari 15.4 and on plain http. */
	const newId = (): string =>
		'10000000-1000-4000-8000-100000000000'.replace(/[018]/g, (digit) => {
			const [random] = crypto.getRandomValues(new Uint8Array(1));
			// The 8 becomes 8 to b, as a UUID has it there.
			return (+digit ^ (random & (15 >> (+digit / 4)))).toString(16);
		});

	// ---- What the student does ------------------------------------------------------------------

	const stamp = () => ({ id: newId(), at: new Date().toISOString() });
	const playing = $derived(view.kind === 'playing' ? view.run : null);

	function onanswer(step: PlayStep, value: StepValue, grade: Grade) {
		const answer = answerFor(step, value, grade);
		saveAnswer(answer);
		if (answer.kind === 'lesson' || step !== playing?.steps.at(-1)) return;
		// The last question is the end of the work: closing the app before "Finish" loses nothing.
		newest = answer;
		finishQuestions();
	}

	function answerFor(step: PlayStep, value: StepValue, grade: Grade): LearnAnswer {
		if (playing?.lessonId) {
			const { lessonId } = playing;
			return { ...stamp(), kind: 'lesson', lessonId, stepId: step.id, correct: grade.right };
		}
		// A bank step's id is its question's.
		const answer = { ...stamp(), questionId: step.id, chosen: String(value) };
		return playing?.setId
			? { ...answer, kind: 'quick5', setId: playing.setId }
			: { ...answer, kind: 'review' };
	}

	function onplace(place: LessonPlace) {
		if (playing?.lessonId) writePlace(userId, playing.lessonId, place);
	}

	/**
	 * A review or a Quick 5 is done. Its id is always the same one, so the outbox and the server keep
	 * it once: a set's own id, and for a review one made from its last answer's. The time is that
	 * answer's: sent the next day, it still counts for the day of the work.
	 */
	function finishQuestions() {
		const { at } = newest ?? stamp();
		if (playing?.setId) saveFinish({ kind: 'quick5', id: playing.setId, at });
		else if (newest)
			saveFinish({ kind: 'review', id: twinOf(newest.id), at, level: request.level });
	}

	/** Another id that always goes with this one: its first digit is moved by 8. */
	const twinOf = (id: string) => (parseInt(id[0], 16) ^ 8).toString(16) + id.slice(1);

	/** The finish screen. Questions were finished by their last answer already. */
	function onfinish() {
		if (!playing?.lessonId) return;
		clearPlace(userId, playing.lessonId);
		saveFinish({ ...stamp(), kind: 'lesson', lessonId: playing.lessonId });
	}

	// ---- When there is nothing to play ----------------------------------------------------------

	const failure = $derived(view.kind === 'error' ? view.error : null);
	const code = $derived(failure instanceof ApiError ? failure.code : '');
	const left = $derived(failure instanceof ApiError ? failure.details.left : 0);
	/** The topic or level is gone on the server, though this page still knew it. */
	const missing = $derived(code === 'level_closed' || code === 'validation');
</script>

<svelte:head>
	<title>{playing?.title ?? title} · Oplan Aral</title>
</svelte:head>

{#snippet again()}
	<Button onclick={start} class="h-11 rounded-full px-5">Try again</Button>
{/snippet}
{#snippet reload()}
	<Button onclick={() => location.reload()} class="h-11 rounded-full px-5">Reload the page</Button>
{/snippet}
{#snippet practice()}
	{#if request.kind === 'quick5'}
		<Button
			href={topicPracticeHref(request.level, request.subject, request.topic)}
			class="h-11 rounded-full px-5">Practice this topic</Button
		>
	{/if}
{/snippet}
{#snippet logIn()}
	<button
		bind:this={logInButton}
		type="button"
		onclick={sendToLogin}
		class="min-h-11 touch-manipulation text-left text-sm font-medium text-muted-foreground underline"
	>
		Log in again to save your answers
	</button>
{/snippet}
{#snippet keepOpen()}
	<p class="py-1.5 text-sm text-muted-foreground">{KEEP_OPEN}</p>
{/snippet}

{#if view.kind === 'loading'}
	<Skeleton {title} {exitHref} />
{:else if playing}
	<Player
		run={playing}
		{streak}
		quick={nextQuick}
		buzz={account.me?.settings.buzz ?? false}
		{exitHref}
		notice={loggedOut ? logIn : atRisk ? keepOpen : undefined}
		{onanswer}
		onplace={playing.lessonId ? onplace : undefined}
		{onfinish}
	/>
{:else if view.kind === 'nothing'}
	{#if request.kind === 'review'}
		<Message
			{exitHref}
			icon="done"
			title="Nothing to review today"
			text="Questions you get wrong in exams and Quick 5 come back here a day later."
		/>
	{:else}
		<Message
			{exitHref}
			icon="done"
			title="No questions to show right now"
			text="These questions are in your open exam. Come back after you submit it."
		/>
	{/if}
{:else if view.kind === 'unsaved'}
	<Message
		{exitHref}
		icon="error"
		title="Could not save your last answers yet"
		text="They are kept on this device. Check your connection, then try again to get new questions."
		action={again}
	/>
{:else if missing}
	<Message
		{exitHref}
		icon="missing"
		title="We could not find that"
		text="This topic is not open right now. Pick another one in Learn."
	/>
{:else if code === 'no_new_questions'}
	<Message
		{exitHref}
		icon="done"
		title="No new questions right now"
		text="You have seen every new question in this topic. You can still practice it with questions you have seen."
		action={practice}
	/>
{:else if code === 'daily_limit'}
	<Message
		{exitHref}
		icon="done"
		title={left ? 'Not enough questions left today' : "You have used today's questions"}
		text="New questions come back at midnight. Lessons and reviews still work."
	/>
{:else if failure instanceof FileError && fileFailures > 1}
	<Message
		{exitHref}
		icon="error"
		title="This still does not open"
		text="The app may have been updated since you opened it. Your place in a lesson is kept."
		action={reload}
	/>
{:else}
	<Message
		{exitHref}
		icon="error"
		title="We could not open this"
		text={failure instanceof ApiError
			? failure.message
			: 'Something went wrong. Check your connection, then try again.'}
		action={again}
	/>
{/if}
