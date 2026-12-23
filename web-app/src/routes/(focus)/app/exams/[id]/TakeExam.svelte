<script lang="ts">
	// S3 Take exam, once its paper has loaded: focus layout, no app shell. The page around it
	// loads the paper and shows the loading and error states.
	import { beforeNavigate, goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { onDestroy, onMount, tick, untrack } from 'svelte';
	import { SvelteMap, SvelteSet } from 'svelte/reactivity';
	import ArrowLeft from '@lucide/svelte/icons/arrow-left';
	import ArrowRight from '@lucide/svelte/icons/arrow-right';
	import CircleCheck from '@lucide/svelte/icons/circle-check';
	import CircleX from '@lucide/svelte/icons/circle-x';
	import CloudOff from '@lucide/svelte/icons/cloud-off';
	import Eraser from '@lucide/svelte/icons/eraser';
	import Flag from '@lucide/svelte/icons/flag';
	import LogOut from '@lucide/svelte/icons/log-out';
	import MessageSquareWarning from '@lucide/svelte/icons/message-square-warning';
	import Logo from '#lib/components/brand/Logo.svelte';
	import Segmented from '#lib/components/common/Segmented.svelte';
	import { Button } from '#lib/components/ui/button/index.js';
	import AnswerSheet from '#lib/components/exam/AnswerSheet.svelte';
	import ExamStatus from './ExamStatus.svelte';
	import Modal from '#lib/components/common/Modal.svelte';
	import ExamTimer from '#lib/components/exam/ExamTimer.svelte';
	import Explanation from '#lib/components/exam/Explanation.svelte';
	import OptionBubble from '#lib/components/exam/OptionBubble.svelte';
	import PassagePanel from '#lib/components/exam/PassagePanel.svelte';
	import QuestionStem from '#lib/components/exam/QuestionStem.svelte';
	import type ReportDialogComponent from '#lib/components/exam/ReportDialog.svelte';
	import {
		questionLang,
		toSections,
		type BubbleStatus,
		type ExamItem
	} from '#lib/components/exam/exam.js';
	import { prefetchFigure } from '#lib/components/exam/figure.js';
	import { ApiError } from '#lib/api/client.js';
	import { sendToLogin } from '#lib/auth/login.js';
	import {
		checkAnswer,
		saveProgress,
		submitExam,
		type CheckResult,
		type Paper,
		type PaperReport,
		type Progress
	} from '#lib/api/taking.js';
	import type { MyReport } from '#lib/api/reports.js';
	import { refreshMe } from '#lib/state/account.svelte.js';
	import { clearBackup } from '#lib/state/exam-backup.js';
	import { readBackup, startingPoint, sweepBackups, writeBackup } from '#lib/state/exam-copy.js';
	import { examTitle } from '#lib/data/exams.js';
	import type { SubjectSlug } from '#lib/types.js';
	import { cn } from '#lib/utils.js';

	interface Props {
		/** The loaded paper. Read once: the page renders a fresh component for another exam. */
		paper: Paper;
		/**
		 * Another tab or device saved this exam after this page loaded it: this page stops.
		 * `claim` is true when it was the claim on opening that was refused (see onMount).
		 */
		onstale?: (claim: boolean) => void;
	}

	let { paper, onstale }: Props = $props();

	// ---- The exam (fixed for this visit) -------------------------------------------------
	// The page keys this component by exam id, so the paper never changes underneath it.
	const { record, progressRev, ...data } = untrack(() => paper);
	const examId = record.id;
	/** Practice: no timer, and Check shows each answer's key and explanation as you go. */
	const practice = record.mode === 'practice';
	// Start from the server's progress, or from the copy kept on this device when that copy is as
	// new or newer (answers shaded offline, then a reload). See exam-copy.ts startingPoint.
	const start = untrack(() => startingPoint(paper, readBackup(examId)));
	const saved = start.progress;
	const sections = toSections(record.level, data.sections, data.passages);
	const items = sections.flatMap((s) => s.items);
	const title = examTitle(record);
	const examSeconds = sections.reduce((n, s) => n + s.minutes * 60, 0);
	const resumeAt = Math.min(Math.max(saved.current, 0), items.length - 1);
	const resuming =
		saved.msLeft !== null ||
		saved.startedSubjects.length > 0 ||
		Object.keys(saved.answers).length > 0;
	// A saved exam keeps its time left. A new one gets the whole exam's time; one saved with no
	// time (never, normally) gets the time for the questions still to do.
	const startSeconds =
		saved.msLeft !== null
			? Math.round(saved.msLeft / 1000)
			: resuming
				? Math.round((examSeconds * (items.length - resumeAt)) / items.length)
				: examSeconds;
	const totalSeconds = Math.max(examSeconds, startSeconds);
	const subjectOptions = sections.map((s) => ({ value: s.slug, label: s.short }));

	// Practice answers already locked with Check, by question id. They come from the server, so
	// every device shows the same ones, and their labels win over the saved progress and the copy
	// on this device.
	const checks = new SvelteMap<string, CheckResult>();
	for (const result of data.checks) {
		const checkedItem = items[result.index];
		if (checkedItem) checks.set(checkedItem.question.id, result);
	}
	const answers: Record<string, string | undefined> = $state({
		...saved.answers,
		...Object.fromEntries([...checks].map(([id, result]) => [id, result.chosen]))
	});
	const flags = new SvelteSet<string>(saved.flags);
	/** Your open report per question id: from the paper, then each one sent from this page. */
	const reports = new SvelteMap<string, PaperReport>(
		data.sections.flatMap((s) =>
			s.items.flatMap((i) => (i.report ? [[i.question.id, i.report] as const] : []))
		)
	);
	const started = new SvelteSet<SubjectSlug>(saved.startedSubjects);

	// ---- Where the student is ------------------------------------------------------------
	let current = $state(resumeAt);
	let direction = $state<'next' | 'prev'>('next');
	let view = $state<'question' | 'passage'>('question');
	let sheetOpen = $state(false);
	let submitOpen = $state(false);
	let leaveOpen = $state(false);
	let timerOn = $state(!practice && saved.timerOn);
	let secondsLeft = $state(startSeconds);
	/** Set once the clock runs out; it never resets. A device copy saved at time up restores it. */
	let timeUp = $state(!practice && start.timeUp);
	const item = $derived(items[current]);
	const section = $derived(sections.find((s) => s.slug === item.subject)!);
	const onIntro = $derived(!started.has(item.subject));
	const isLast = $derived(current === items.length - 1);
	const answeredCount = $derived(items.filter((i) => answers[i.question.id]).length);
	const unanswered = $derived(items.length - answeredCount);
	const flagged = $derived(flags.has(item.question.id));
	const reported = $derived(reports.has(item.question.id));
	/** The result of Check on the question on screen, once it is locked (practice only). */
	const checked = $derived(checks.get(item.question.id));
	const passageNote = $derived.by(() => {
		if (!item.passage) return '';
		const group = section.items.filter((i) => i.passage?.id === item.passage?.id);
		return group.length > 1
			? `Questions ${group[0].n}–${group[group.length - 1].n} use this passage`
			: `Question ${item.n} uses this passage`;
	});

	// While a question is on screen, the next one's figure is fetched, so it is there on Next.
	$effect(() => {
		if (onIntro) return;
		const figure = items[current + 1]?.question.figure;
		if (figure) prefetchFigure(figure);
	});

	// The clock runs only while questions are on screen and the timer is on. It counts down to
	// a deadline from Date.now(), so a throttled background tab cannot make it drift; pausing
	// (a subject intro, the timer turned off) keeps the exact time that was left.
	const clockRunning = $derived(timerOn && !onIntro && !timeUp);
	let msLeft = startSeconds * 1000;
	let deadline = 0; // 0 while paused

	function syncClock() {
		if (!deadline) return;
		msLeft = Math.max(0, deadline - Date.now());
		secondsLeft = Math.ceil(msLeft / 1000);
		if (msLeft === 0) timeUp = true;
	}

	$effect(() => {
		if (!clockRunning) return;
		deadline = Date.now() + msLeft;
		const tick = setInterval(syncClock, 250);
		// The device copy keeps the time left too, even between changes and saves.
		const keep = setInterval(() => writeLocal(), 5000);
		return () => {
			clearInterval(tick);
			clearInterval(keep);
			syncClock();
			deadline = 0;
		};
	});

	// ---- Saving ----------------------------------------------------------------------------
	// Progress saves a moment after each change, every 30 s while the clock runs (for the time
	// left), and when the tab is hidden or the student leaves. Nothing is graded until submit.
	const SAVE_DELAY = 1500;
	const RETRY_DELAY = 10_000;
	let saveState = $state<'saved' | 'saving' | 'error'>('saved');
	let saveTimer: ReturnType<typeof setTimeout> | undefined;
	/**
	 * How a save ended: on the server, failed (retried shortly), or not needed because the page is
	 * done with this exam (submitted, discarded, overtaken elsewhere, or left).
	 */
	type SaveResult = 'saved' | 'failed' | 'closed';
	let saving: Promise<SaveResult> | null = null;
	let saveAgain = false;
	/** Set once the exam is submitted, found closed elsewhere, or the page is left: no more saves. */
	let closed = false;
	// Every save says which page sent it, so the server can skip a late older save from this
	// page and refuse saves from a page another tab or device has overtaken.
	const tab =
		typeof crypto.randomUUID === 'function'
			? crypto.randomUUID()
			: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
	let seq = 0;
	const writer = () => ({ tab, seq: ++seq, baseRev: progressRev });

	// ---- The copy on this device ------------------------------------------------------------
	// Every change is also written to localStorage at once, so answers shaded offline survive a
	// reload or a closed tab. `changes` counts changes and `acked` the last one the server
	// confirmed, so the copy knows whether it holds anything the server doesn't. A restored copy
	// with unsent changes starts one change ahead.
	let changes = start.restored ? 1 : 0;
	let acked = 0;
	/** False when the browser refused to keep the copy (storage full or blocked). */
	let backupOk = $state(true);

	/** Write the device copy; `dirty` defaults to whether any change is still unconfirmed. */
	function writeLocal(dirty = changes > acked) {
		// Submitted, overtaken or left: the copy was cleared or is no longer this page's to keep.
		if (closed) return;
		backupOk = writeBackup(examId, {
			v: 1,
			tab,
			baseRev: progressRev,
			dirty,
			timeUp,
			savedAt: Date.now(),
			progress: progressNow()
		});
	}

	/** The server confirmed a save sent when `changes` was `sentAt`. */
	function confirmed(sentAt: number) {
		acked = Math.max(acked, sentAt);
		// A save got through, so the log-in is back (say, the student logged in in another tab).
		signedOut = signedOutOpen = false;
		writeLocal();
	}

	// ---- The log-in ended ---------------------------------------------------------------------
	// Logged out in another tab, or the session expired: saves and submits fail with
	// `unauthenticated` and stay on this page (they never leave for the log-in page on their own).
	// The answers stay here and on this device, and the student is asked once to log in again.
	let signedOut = $state(false);
	let signedOutOpen = $state(false);

	const isSignedOut = (error: unknown) =>
		error instanceof ApiError && error.code === 'unauthenticated';

	/**
	 * A save or submit found no log-in: keep the copy on this device, stop retrying (each change
	 * still tries again), and ask to log in again. `ask` defaults to the first time only. Once time
	 * is up, the time-up dialog asks instead.
	 */
	function logInEnded(ask = !signedOut) {
		clearTimeout(saveTimer);
		signedOut = true;
		saveState = 'error';
		writeLocal(true);
		if (!ask || timeUp) return;
		// This dialog replaces whatever was open.
		submitOpen = leaveOpen = sheetOpen = reportOpen = zoomOpen = false;
		signedOutOpen = true;
	}

	/** Leave for the log-in page; it brings the student back here, to the copy on this device. */
	function logIn() {
		writeLocal(true);
		allowLeave = true;
		sendToLogin();
	}

	/** Set while the claim on opening (see onMount) is in flight. */
	let claiming = false;

	/** This page was overtaken by another tab or device: stop, and let the page say so. */
	function goStale() {
		closed = true;
		clearTimeout(saveTimer);
		onstale?.(claiming);
	}

	/** Time left on the clock right now, including a clock that is running. */
	const liveMs = () => Math.round(deadline ? Math.max(0, deadline - Date.now()) : msLeft);

	function progressNow(): Progress {
		return {
			answers: Object.fromEntries(
				Object.entries(answers).filter((entry): entry is [string, string] => !!entry[1])
			),
			flags: [...flags],
			current,
			startedSubjects: [...started],
			timerOn,
			// Time up keeps exactly none, so the copy on this device reopens locked.
			msLeft: timeUp ? 0 : Math.min(liveMs(), examSeconds * 1000)
		};
	}

	function scheduleSave(delay = SAVE_DELAY) {
		clearTimeout(saveTimer);
		saveTimer = setTimeout(() => saveNow(), delay);
	}

	/** Save now; resolves 'saved' once the latest progress is on the server. */
	function saveNow(options: { keepalive?: boolean } = {}): Promise<SaveResult> {
		clearTimeout(saveTimer);
		if (closed) return Promise.resolve('closed');
		if (options.keepalive) {
			// The page may be closing: send at once rather than wait behind a save in flight. The
			// server skips whichever of the two is older, and the save in flight is followed by
			// another one with the latest state, in case this one is lost.
			if (saving) saveAgain = true;
			const sentAt = changes;
			return saveProgress(examId, { ...progressNow(), ...writer() }, options).then(
				(): SaveResult => {
					confirmed(sentAt);
					return 'saved';
				},
				(error: unknown): SaveResult => {
					if (closed) return 'closed';
					if (error instanceof ApiError && error.code === 'progress_stale') {
						goStale();
						return 'closed';
					}
					if (isSignedOut(error)) {
						logInEnded();
						return 'failed';
					}
					// Still open (only hidden): show it and retry like any failed save.
					saveState = 'error';
					scheduleSave(RETRY_DELAY);
					return 'failed';
				}
			);
		}
		if (saving) {
			saveAgain = true;
			return saving;
		}
		saveState = 'saving';
		const sentAt = changes;
		saving = saveProgress(examId, { ...progressNow(), ...writer() }, options)
			.then((): SaveResult => {
				saveState = 'saved';
				confirmed(sentAt);
				return 'saved';
			})
			.catch((error: unknown): SaveResult => {
				// The page was left, submitted or overtaken while this save was in flight: no
				// navigation and no retry from here (a submit that fails starts saving again, see
				// resumeSaving).
				if (closed) {
					saveState = 'error';
					return 'closed';
				}
				if (error instanceof ApiError && error.code === 'exam_done') {
					// Submitted in another tab: its results are what is left to see.
					closed = true;
					clearBackup(examId);
					goto(resolve(`app/exams/${examId}/results`), { replace: true });
					return 'closed';
				}
				if (error instanceof ApiError && error.code === 'exam_abandoned') {
					closed = true;
					location.reload();
					return 'closed';
				}
				if (error instanceof ApiError && error.code === 'progress_stale') {
					goStale();
					return 'closed';
				}
				if (isSignedOut(error)) {
					logInEnded();
					return 'failed';
				}
				saveState = 'error';
				scheduleSave(RETRY_DELAY);
				return 'failed';
			})
			.finally(() => {
				saving = null;
				if (saveAgain) {
					saveAgain = false;
					if (!closed) saveNow();
				}
			});
		return saving;
	}

	/**
	 * Something worth keeping changed (an answer, a flag, the place, a subject started, the timer
	 * setting): keep it on this device at once and save it shortly after. Every action that
	 * changes progress calls this.
	 */
	function changed() {
		changes++;
		writeLocal(true);
		scheduleSave();
	}

	$effect(() => {
		if (!clockRunning) return;
		const every = setInterval(() => saveNow(), 30_000);
		return () => clearInterval(every);
	});

	function onvisibilitychange() {
		syncClock();
		// The tab is going to the background or closing: keep and send what we have, even if it
		// closes.
		if (document.visibilityState === 'hidden') {
			writeLocal();
			saveNow({ keepalive: true });
		}
		// Back in front with a time-up submit still to send (no connection, or no log-in, which may
		// have come back in another tab): try it now.
		else if (waiting || (timeUp && signedOut && submitState === 'error')) retryTimeUp();
		// Back in front: send the latest again, in case the save on the way out was lost.
		else if (!closed) scheduleSave(0);
	}

	// The page is being unloaded or put in the back/forward cache: keep the latest copy (with the
	// time left) on this device.
	function onpagehide() {
		syncClock();
		writeLocal();
	}

	// ---- Online and offline -----------------------------------------------------------------
	// The browser's view of the connection. Offline, answers keep going to the device copy and saves
	// keep retrying; the status strip and one announcement say so.
	let online = $state(navigator.onLine);

	function onoffline() {
		online = false;
		if (closed) return;
		announcement = backupOk
			? "You're offline. Your answers are kept on this device."
			: "You're offline. Keep this page open until you're back online.";
	}

	// The connection is back: send what was kept while offline at once, not at the next retry.
	function ononline() {
		online = true;
		// Time is up and the submit was waiting for this: send it now, with short retries again in
		// case the connection needs a moment. Its dialog says how it went (no saves run meanwhile).
		if (waiting) {
			retries = 0;
			retryTimeUp();
			return;
		}
		if (closed) return;
		announcement = "You're back online. Saving your answers.";
		// Whichever way that save ends is announced next, even if saves were already failing.
		lastSettled = 'online';
		scheduleSave(0);
	}

	// ---- Leaving ----------------------------------------------------------------------------
	/** Set right before this page's own deliberate exits, such as "Leave anyway". */
	let allowLeave = false;
	let leaveButton = $state<HTMLElement | null>(null);
	/** Where focus goes back to when the Save and leave dialog closes and the student stays. */
	let leaveOpener: HTMLElement | null = null;

	/** Open the Save and leave dialog; focus returns to `opener` (the header button by default). */
	function openLeave(opener: HTMLElement | null = leaveButton) {
		if (leaveOpen) return;
		leaveOpener = opener;
		leaveOpen = true;
	}

	function setLeaveOpen(value: boolean) {
		if (value) return openLeave();
		leaveOpen = false;
		// The browser puts focus back where it was when the dialog opened, but Safari does not
		// focus a button on click, so put it back on the opener once the dialog is closed.
		const opener = leaveOpener;
		requestAnimationFrame(() => opener?.focus({ preventScroll: true }));
	}

	beforeNavigate((nav) => {
		if (closed) return;
		if (allowLeave) {
			saveNow({ keepalive: true });
			return;
		}
		// Closing the tab, reloading or typing a URL: save on the way out, and keep the copy on
		// this device. Only when changes are unsaved and saving is failing (or the copy can't be
		// kept) does the browser ask first, so a healthy exam never nags.
		if (nav.type === 'leave') {
			saveNow({ keepalive: true });
			writeLocal();
			if (changes > acked && (saveState === 'error' || !online || !backupOk)) nav.cancel();
			return;
		}
		// Time is up and the submit failed: the time-up dialog stays in charge, so let the page go.
		// The copy on this device keeps `timeUp`, and opening the exam again submits it.
		if (timeUp) {
			saveNow({ keepalive: true });
			return;
		}
		// A link, the Back button or gesture: ask first with the Save and leave dialog. Focus goes
		// back to where it was, unless that is in a dialog this closes.
		nav.cancel();
		const active = document.activeElement;
		const opener =
			active instanceof HTMLElement && active !== document.body && !active.closest('dialog')
				? active
				: leaveButton;
		submitOpen = sheetOpen = signedOutOpen = reportOpen = zoomOpen = false;
		openLeave(opener);
	});
	onDestroy(() => {
		// A save or submit still in flight must not retry, navigate or reload once this page is gone.
		closed = destroyed = true;
		clearTimeout(saveTimer);
		clearTimeout(retryTimer);
	});
	// A page opening an exam that was saved before claims it at once, so a tab or device left
	// open elsewhere stops at its next save instead of overwriting what is done here.
	onMount(() => {
		sweepBackups();
		if (progressRev <= 0) {
			// Changes kept on this device that never reached the server: send them now. (With a
			// saved exam, the claim below sends them.)
			if (start.restored) scheduleSave(0);
			return;
		}
		claiming = true;
		saveNow().finally(() => (claiming = false));
	});

	let leaving = $state(false);
	let leaveFailed = $state(false);
	const saveNote = $derived(
		!online
			? 'Offline'
			: saveState === 'saving'
				? 'Saving…'
				: saveState === 'error'
					? 'Not saved yet'
					: 'Saved'
	);
	/** The answer sheet dialog's note: offline, it also says where the answers are. */
	const sheetNote = $derived(
		online
			? saveNote
			: backupOk
				? 'Offline, answers kept on this device'
				: 'Offline, keep this page open'
	);
	/** The time warning the strip shows right now (see TIME_WARNINGS), or ''. */
	let timeNotice = $state('');
	/**
	 * The header strip: shown only while something needs attention. The log-in ending comes first
	 * (it carries the button that fixes it; offline, nobody can log in, so offline wins there). A
	 * time warning shows for its few seconds over offline or unsaved, then those come back.
	 */
	const statusKind = $derived(
		online && signedOut
			? 'signed-out'
			: timeNotice && timerOn && !timeUp
				? 'time'
				: !online
					? 'offline'
					: saveState === 'error'
						? 'unsaved'
						: null
	);

	// ---- Screen reader announcements -----------------------------------------------------------
	// The save note and the clock are visual only (the clock is not a live region, on purpose), so
	// changes that matter are announced once: saves starting to fail or working again, and five
	// minutes and one minute left while the timer is on. Every dialog the student can have open
	// meanwhile (answer sheet, submit, leave, log in) reads the same text from its own live region:
	// a modal dialog makes the page's region inert, so it is not read while one is open.
	let announcement = $state('');
	/** How the last save ended, or 'online' when the connection just came back (see ononline). */
	let lastSettled: 'saved' | 'error' | 'online' = 'saved';
	$effect(() => {
		if (saveState === 'saving') return; // a retry in flight changes nothing yet
		if (saveState === 'error' && lastSettled !== 'error') {
			// Offline, the offline announcement already said it: failed saves are expected. With
			// the log-in ended, its dialog says it. Otherwise, whether the copy on this device is
			// working decides what to do.
			if (untrack(() => online && !signedOut))
				announcement = backupOk
					? 'Not saved yet. Retrying. Your answers are kept on this device.'
					: 'Not saved yet. Retrying. Keep this page open.';
		} else if (saveState === 'saved' && lastSettled !== 'saved') {
			announcement = 'Your answers are saved.';
		}
		lastSettled = saveState;
	});
	// Each mark is spoken once (`text`) and shown in the header strip for a few seconds (`notice`),
	// so students who don't use a screen reader see it too, not only an amber clock.
	const TIME_WARNINGS = [
		{ seconds: 300, text: 'Five minutes left.', notice: '5 minutes left.' },
		{ seconds: 60, text: 'One minute left.', notice: '1 minute left.' }
	];
	const TIME_NOTICE_MS = 8000;
	const warned: number[] = []; // marks already announced (plain: nothing renders from it)
	$effect(() => {
		if (!timerOn || timeUp) return;
		for (const { seconds, text, notice } of TIME_WARNINGS) {
			// Not on load: an exam resumed with less time left than the mark says nothing for it.
			if (secondsLeft <= seconds && startSeconds > seconds && !warned.includes(seconds)) {
				warned.push(seconds);
				announcement = text;
				timeNotice = notice;
			}
		}
	});
	// A separate effect, so the clock's every tick doesn't restart the countdown: it reruns only
	// when the notice itself changes, and a newer notice gets its own full few seconds.
	$effect(() => {
		if (!timeNotice) return;
		const hide = setTimeout(() => (timeNotice = ''), TIME_NOTICE_MS);
		return () => clearTimeout(hide);
	});

	async function saveAndLeave() {
		leaving = true;
		leaveFailed = false;
		// Wait out a save in flight, then save the latest.
		while (saving) await saving;
		const result = await saveNow();
		leaving = false;
		// Closed: the save found the exam submitted, discarded or open elsewhere, and that branch
		// already moved the page on. Dialog closed: the student pressed Stay while it saved.
		if (result === 'closed' || !leaveOpen) return;
		if (result === 'saved') {
			closed = true;
			await goto(resolve('app'));
		} else if (signedOut) {
			// Not a connection problem: asking to log in again says what to do.
			logInEnded(true);
		} else {
			leaveFailed = true;
		}
	}

	// ---- Submitting ------------------------------------------------------------------------
	// The page submits by itself when the clock runs out (and keeps trying while there is no
	// connection, see below); the server does not enforce time.
	let submitState = $state<'idle' | 'submitting' | 'done' | 'error'>('idle');
	let submitError = $state('');

	// ---- Time up with no connection ----------------------------------------------------------
	// The answers are locked and kept on this device, and the submit keeps trying by itself: after
	// a short wait that grows, at once when the connection comes back or the tab comes to the
	// front, and on "Try now". `closed` stays set meanwhile, so no progress saves run. A reload
	// restores `timeUp` from the device copy, and the page submits again on opening.
	/** The last time-up submit failed for want of a connection (or a busy server). */
	let networkFailure = $state(false);
	/** Set once a time-up submit has waited, so its dialog says when it finally went through. */
	let waited = $state(false);
	/** The time-up submit is waiting for a connection, including while a retry is on its way. */
	const waiting = $derived(networkFailure && submitState !== 'done');
	const RETRY_STEPS_S = [2, 5, 10, 20, 30]; // then every 60 s
	let retries = 0;
	let retryTimer: ReturnType<typeof setTimeout> | undefined;
	/** The page is gone: nothing may schedule another try. */
	let destroyed = false;

	/** A failure that a later try can fix: no connection, a timeout, a busy or failing server. */
	const isTransient = (error: unknown) =>
		error instanceof ApiError &&
		(error.status === 0 ||
			error.status === 429 ||
			error.status >= 500 ||
			error.code === 'http_error');

	/** Try the waiting time-up submit now, instead of at the next scheduled try. */
	function retryTimeUp() {
		clearTimeout(retryTimer);
		submit('time-up');
	}

	/**
	 * A submit that failed lets saving run again. The submit stopped it (`closed`) and dropped any
	 * save that was waiting, and a save in flight that failed meanwhile was not retried, so send
	 * what the server has not confirmed: the status strip's "Retrying" is then true.
	 */
	function resumeSaving() {
		if (closed) return;
		if (saveState === 'error') scheduleSave(RETRY_DELAY);
		else if (changes > acked) scheduleSave(0);
	}

	async function submit(reason: 'submit' | 'time-up') {
		if (submitState === 'submitting' || submitState === 'done') return;
		clearTimeout(retryTimer);
		submitState = 'submitting';
		submitError = '';
		// No more saves: a save landing after the submit would only be refused.
		closed = true;
		clearTimeout(saveTimer);
		while (saving) await saving;
		const { answers: final, flags: finalFlags } = progressNow();
		try {
			await submitExam(examId, {
				answers: final,
				flags: finalFlags,
				msLeft: timerOn ? Math.min(liveMs(), examSeconds * 1000) : null,
				reason,
				tab,
				baseRev: progressRev
			});
			submitState = 'done';
			networkFailure = false;
			// The submit carried every answer, so "Not saved yet" no longer holds. The dialog says it
			// went through: nothing more to announce.
			saveState = lastSettled = 'saved';
			// Graded: nothing is left to keep on this device (`closed` stops any further writes).
			clearBackup(examId);
			// The dashboard and new exam page read the usage and latest result from here.
			refreshMe().catch(() => {});
			if (reason === 'submit') {
				await goto(resolve(`app/exams/${examId}/results`), { replace: true });
			}
		} catch (error) {
			if (error instanceof ApiError && error.code === 'exam_abandoned') {
				location.reload();
				return;
			}
			if (error instanceof ApiError && error.code === 'progress_stale') {
				// Another tab or device has newer answers: never grade this page's older ones.
				submitState = 'idle';
				networkFailure = false;
				goStale();
				return;
			}
			// (A Submit pressed just before the clock ran out counts too: the time-up dialog is open.)
			if ((reason === 'time-up' || timeUp) && isTransient(error)) {
				// Wait and try again by itself. `closed` stays set: the answers are final, and the
				// copy on this device (written at time up) already holds them.
				submitState = 'error';
				networkFailure = waited = true;
				if (!destroyed) {
					const seconds = RETRY_STEPS_S[retries] ?? 60;
					retries++;
					retryTimer = setTimeout(() => submit('time-up'), seconds * 1000);
				}
				return;
			}
			networkFailure = false;
			closed = false;
			if (isSignedOut(error)) {
				if (reason === 'submit') {
					// The log-in dialog takes over from this one and says what to do.
					submitState = 'idle';
					logInEnded(true);
					return;
				}
				// Time is up: the time-up dialog stays and offers to log in again. The copy on this
				// device keeps `timeUp`, so the exam submits itself when the student is back.
				submitState = 'error';
				submitError = backupOk
					? "Your log-in ended, so your answers weren't sent yet. They're kept on this device: log in again and they'll be submitted."
					: "Your log-in ended, so your answers weren't sent yet. Keep this page open, log in again in another tab, then try again.";
				logInEnded();
				return;
			}
			submitState = 'error';
			submitError =
				error instanceof ApiError
					? error.message
					: 'Something went wrong. Your answers are still here, so try again.';
			resumeSaving();
			// The dialog can't be closed while submitting, but never let a later path hide the error.
			if (reason === 'submit' && !submitOpen) submitOpen = true;
		}
	}

	// Time up: keep the locked answers on this device, then submit what is shaded, at once and
	// only once. After a reload the copy restores `timeUp`, so this submits again.
	$effect(() => {
		if (!timeUp) return;
		untrack(() => {
			// The time-up dialog replaces whatever was open.
			submitOpen = leaveOpen = sheetOpen = signedOutOpen = reportOpen = zoomOpen = false;
			writeLocal();
			submit('time-up');
		});
	});

	// ---- Actions -------------------------------------------------------------------------
	function go(index: number) {
		if (index < 0 || index >= items.length) return;
		if (index === current) {
			// Picked on the answer sheet: the question is already behind it.
			sheetOpen = false;
			return;
		}
		// A move into a subject not yet started swaps the card (or the button that was pressed in
		// it) for the subject intro. When focus was in the card or the bottom bar, or nowhere,
		// it goes to the intro heading, so it never drops to the page and the subject is read
		// out. Anything else (the subject switcher, the answer sheet) keeps its own focus.
		const active = document.activeElement;
		const hadFocus = !!card?.contains(active) || !!phoneBar?.contains(active);
		const idle = !active || active === document.body;
		direction = index > current ? 'next' : 'prev';
		current = index;
		changed();
		view = 'question';
		sheetOpen = false;
		if (window.scrollY > 0) window.scrollTo({ top: 0 });
		if (!started.has(items[index].subject) && (hadFocus || idle)) void focusIntro();
	}

	function next() {
		if (onIntro) {
			started.add(item.subject);
			changed();
			// The intro (and its Start button) goes away: put focus on the question instead of
			// dropping it to the page, so the keys work at once.
			focusCard();
		} else go(current + 1);
	}

	function choose(letter: string) {
		if (timeUp) return; // answers are final once time is up
		if (checks.has(item.question.id)) return; // so is a checked practice answer
		// And one on its way to be checked: the answer shown is always the one being checked.
		if (checking === item.question.id) return;
		if (answers[item.question.id] === letter) return;
		answers[item.question.id] = letter;
		if (checkNote?.id === item.question.id) checkNote = null;
		changed();
	}

	/**
	 * Erase the shaded answer back to blank, as with an eraser on paper. A blank is saved by
	 * leaving it out, and it is graded as wrong with no penalty.
	 */
	async function clearAnswer() {
		const id = item.question.id;
		if (timeUp || checks.has(id) || checking === id || !answers[id]) return;
		const n = item.n;
		delete answers[item.question.id];
		changed();
		// The Clear answer button goes away with the answer, so focus moves to the card. The
		// announcement is emptied first and set after the focus move, so the same text for a
		// second clear is still a change the screen reader reads.
		announcement = '';
		await focusCard();
		announcement = `Answer to question ${n} cleared.`;
	}

	// ---- Checking a practice answer ------------------------------------------------------------
	// Check locks the shaded answer and shows whether it is right, the key and the explanation. It
	// is never disabled: pressed with nothing shaded, it says what to do instead.
	/** The question id whose Check is on its way, so a second press waits for it. */
	let checking = $state<string | null>(null);
	/**
	 * The question on screen is being checked: its options are locked until the answer comes
	 * back, so a different shade can never be shown over the answer that is graded.
	 */
	const pending = $derived(checking === item.question.id);
	/** A note under the Check button of one question: what to do first, or why Check failed. */
	let checkNote = $state<{ id: string; text: string; error: boolean } | null>(null);
	/** The result line; it takes focus after Check, so it is read out at once. */
	let resultLine = $state<HTMLElement>();

	/** Show a note under Check and read it out once through the page's announcer. */
	async function noteCheck(id: string, text: string, error: boolean) {
		checkNote = { id, text, error };
		// Emptied first, so the same note twice in a row is still a change that is read.
		announcement = '';
		await tick();
		announcement = text;
	}

	async function check() {
		const target = item;
		const id = target.question.id;
		if (closed || timeUp || checking === id || checks.has(id)) return;
		const chosen = answers[id];
		if (!chosen) {
			noteCheck(id, 'Choose an answer, then check it.', false);
			return;
		}
		// Its options lock while it is checked. A disabled radio cannot hold focus, so focus
		// that was on one moves to the card, where the keys still work.
		const onOption = !!card?.querySelector('fieldset')?.contains(document.activeElement);
		checking = id;
		checkNote = null;
		if (onOption) focusCard();
		try {
			const result = await checkAnswer(examId, target.index, chosen);
			if (closed) return;
			checks.set(id, result);
			// Checking again returns the answer locked in first, which wins over what is shaded here.
			answers[id] = result.chosen;
			changed();
			// The page behind an open dialog (the full-screen figure, a report, the answer sheet) is
			// inert, so focus cannot move to the result there.
			const inDialog =
				zoomOpen || reportOpen || sheetOpen || submitOpen || leaveOpen || signedOutOpen;
			if (item.question.id === id && !inDialog) {
				// The result line names the question and the result, so moving focus to it reads it.
				await tick();
				resultLine?.focus({ preventScroll: true });
				resultLine?.scrollIntoView({ block: 'nearest' });
			} else {
				// The student moved on or opened a dialog while it was checking: say it instead (an
				// open dialog reads the page's announcement).
				announcement = '';
				await tick();
				announcement = result.correct
					? `Question ${target.n}: correct.`
					: `Question ${target.n}: not quite, the answer is ${result.key}.`;
			}
		} catch (error) {
			if (closed) return;
			if (error instanceof ApiError && error.code === 'exam_done') {
				// Finished in another tab: its results are what is left to see.
				closed = true;
				clearBackup(examId);
				goto(resolve(`app/exams/${examId}/results`), { replace: true });
				return;
			}
			if (error instanceof ApiError && error.code === 'exam_abandoned') {
				closed = true;
				location.reload();
				return;
			}
			if (isSignedOut(error)) {
				logInEnded();
				noteCheck(
					id,
					"Your log-in ended, so we couldn't check your answer. Log in again, then try again.",
					true
				);
				return;
			}
			noteCheck(
				id,
				error instanceof ApiError && !isTransient(error)
					? error.message
					: "We couldn't check your answer. Check your connection, then try again.",
				true
			);
		} finally {
			if (checking === id) checking = null;
		}
	}

	// ---- Reporting a problem with a question --------------------------------------------------
	// The report form is fetched the first time it opens, so the exam page ships none of it.
	let ReportDialog = $state<typeof ReportDialogComponent | null>(null);
	/** The question being reported. A new session mounts a fresh form, from its current report. */
	let reporting = $state<{
		item: ExamItem;
		keyReason: boolean;
		note: string | undefined;
		session: number;
	} | null>(null);
	let reportOpen = $state(false);
	let reportSessions = 0;
	let reportButton = $state<HTMLButtonElement>();
	/** The thanks to read out once the form has closed (the page is inert while it is open). */
	let reportThanks = '';

	/** The question's figure is open full screen (QuestionStem opens and closes it). */
	let zoomOpen = $state(false);

	/** Read `text` out through the page's announcer, even when it is the same as the last one. */
	async function say(text: string) {
		announcement = '';
		await tick();
		announcement = text;
	}

	async function openReport() {
		const target = item;
		if (!ReportDialog) {
			try {
				ReportDialog = (await import('#lib/components/exam/ReportDialog.svelte')).default;
			} catch {
				say('We could not open the report form. Check your connection, then try again.');
				return;
			}
		}
		// The page may have moved on (or the exam ended) while the form was loading.
		if (closed || timeUp || item !== target) return;
		reporting = {
			item: target,
			// The key may be called wrong only once it has been shown: a checked practice answer.
			keyReason: practice && checks.has(target.question.id),
			note: !practice && timerOn ? 'The clock keeps running while you write.' : undefined,
			session: ++reportSessions
		};
		reportOpen = true;
	}

	function setReportOpen(value: boolean) {
		reportOpen = value;
		if (value) return;
		requestAnimationFrame(() => {
			// The browser puts focus back on the button that opened the form, but Safari does not
			// focus a button on click. Not when another dialog (time up, log in) took over.
			if (!document.querySelector('dialog[open]')) reportButton?.focus({ preventScroll: true });
			// Text written while the form is open is never read: the page is inert. Say it now.
			const message = reportThanks;
			reportThanks = '';
			if (message) setTimeout(() => say(message), 150);
		});
	}

	function reportSaved(target: ExamItem, report: MyReport) {
		reports.set(target.question.id, {
			reason: report.reason,
			note: report.note,
			reportedAt: report.reportedAt
		});
		reportThanks = "Thanks. We'll check this question.";
	}

	function toggleFlag() {
		if (flags.has(item.question.id)) flags.delete(item.question.id);
		else flags.add(item.question.id);
		changed();
	}

	/** The timer switch in the top bar: turning it on or off is kept like any other change. */
	function setTimerOn(value: boolean) {
		if (value === timerOn) return;
		timerOn = value;
		changed();
	}

	function openSubject(slug: SubjectSlug) {
		const s = sections.find((x) => x.slug === slug)!;
		go((s.items.find((i) => !answers[i.question.id]) ?? s.items[0]).index);
	}

	/** Checked practice answers show right or wrong; the rest show whether they are shaded. */
	function status(i: ExamItem): BubbleStatus {
		const result = checks.get(i.question.id);
		if (result) return result.correct ? 'correct' : 'wrong';
		return answers[i.question.id] ? 'answered' : 'blank';
	}
	const isFlagged = (i: ExamItem) => flags.has(i.question.id);

	/** The question card: single-letter keys only act while focus is inside it. */
	let card = $state<HTMLElement>();

	/** After the card re-renders, put focus on an option (by label) or on the card itself. */
	async function focusCard(label?: string) {
		await tick();
		// A subject intro replaced the card: go() has put focus on its heading.
		if (onIntro) return;
		const option = label ? card?.querySelector<HTMLInputElement>(`input[value="${label}"]`) : null;
		(option ?? card)?.focus({ preventScroll: true });
	}

	/** The phone and tablet bottom bar (Back, answer sheet, Next). */
	let phoneBar = $state<HTMLElement>();

	/** After the subject intro renders, put focus on its heading, so its name is read out. */
	async function focusIntro() {
		await tick();
		document.getElementById('intro-title')?.focus({ preventScroll: true });
	}

	// Keys: 1–5 or A–E choose, 0 (or Delete, Backspace) clears, N next, P back, F flag, only
	// while focus is inside the question card, so a stray key press or speech input elsewhere
	// cannot change an answer (WCAG 2.1.4). In practice, Enter checks (C stays a choice, for
	// option C); a checked answer is locked, so choosing and clearing keys do nothing on it.
	// → and ← (not character keys) move between questions from anywhere.
	function onkeydown(event: KeyboardEvent) {
		const target = event.target as HTMLElement;
		// Keys typed or pressed inside any dialog (and a dialog opened from inside the card is
		// still inside it) never choose, flag or move the question behind it.
		if (target.closest('dialog')) return;
		if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
		if (submitOpen || leaveOpen || reportOpen || zoomOpen || timeUp || sheetOpen || onIntro) return;
		if (target.closest('textarea, select, [contenteditable], [role="menu"]')) return;
		const inCard = !!card?.contains(target);
		const inRadios =
			(target instanceof HTMLInputElement && target.type === 'radio') ||
			!!target.closest('[role="radiogroup"]');
		const key = event.key.toLowerCase();
		const letters = item.question.options.map((o) => o.label);
		const pick = !inCard
			? undefined
			: /^[1-9]$/.test(key)
				? letters[Number(key) - 1]
				: letters.find((l) => l.toLowerCase() === key);

		const clear =
			inCard && !checked && !pending && (key === '0' || key === 'delete' || key === 'backspace');
		// Not on a button or link, where Enter already presses it.
		const enter =
			practice &&
			inCard &&
			!checked &&
			key === 'enter' &&
			!target.closest('button, a, [role="button"]');

		if (enter) check();
		else if (clear) {
			// Nothing shaded: nothing to erase, and the key keeps its usual meaning.
			if (!answers[item.question.id]) return;
			clearAnswer();
		} else if (pick && !checked && !pending) {
			choose(pick);
			focusCard(pick);
		} else if ((key === 'n' && inCard) || (key === 'arrowright' && !inRadios)) {
			go(current + 1);
			if (inCard) focusCard();
		} else if ((key === 'p' && inCard) || (key === 'arrowleft' && !inRadios)) {
			go(current - 1);
			if (inCard) focusCard();
		} else if (key === 'f' && inCard) toggleFlag();
		else return;
		event.preventDefault();
	}
</script>

<svelte:window {onkeydown} {onpagehide} {ononline} {onoffline} />
<!-- Catch up at once when the tab comes back to the front; save when it goes to the back -->
<svelte:document {onvisibilitychange} />

{#snippet submitButton(className: string)}
	<Button
		variant="secondary"
		class={cn('rounded-full', className)}
		onclick={() => (submitOpen = true)}
	>
		{practice ? 'Finish practice' : 'Submit exam'}
	</Button>
{/snippet}

<!-- `data-bars` tells app.css how much room the sticky header and the fixed footer take, so a
     focused item is never scrolled under them (scroll-padding) -->
<div
	class="flex min-h-dvh flex-col lg:h-dvh lg:overflow-hidden"
	data-bars={sections.length > 1 ? 'exam-multi' : 'exam'}
>
	<p class="sr-only" aria-live="polite">{announcement}</p>
	<!-- Top bar: exam name, subjects, clock. Solid ground, no blur. Its height (safe area + h-16,
	     plus the phone subject strip and the status strip) is mirrored in app.css's scroll-padding
	     rules: change both together. On short screens all but the status strip scrolls away (see
	     <style>). -->
	<header
		class="exam-header sticky top-0 z-30 flex-none bg-background pt-[env(safe-area-inset-top)]"
	>
		<div class="exam-bar mx-auto flex h-16 max-w-[1440px] items-center gap-2.5 px-4 lg:px-6">
			<Logo size={34} />
			<!-- With one subject there is no subject switcher in the middle, so the title fills the gap -->
			<div class={cn('min-w-0 flex-1', sections.length > 1 && 'md:flex-initial')}>
				<p class="truncate text-sm font-semibold tracking-[-0.01em]">{title}</p>
				<p class="truncate text-xs text-muted-foreground">
					{section.name}{practice ? ' · Practice' : ''}
				</p>
			</div>
			{#if sections.length > 1}
				<Segmented
					class="mx-auto hidden md:inline-flex"
					label="Subjects"
					options={subjectOptions}
					value={item.subject}
					onchange={openSubject}
				/>
			{/if}
			{#if !practice}
				<ExamTimer bind:on={() => timerOn, setTimerOn} {secondsLeft} {totalSeconds} />
			{/if}
			<Button
				variant="ghost"
				class="h-11 rounded-full px-3 max-sm:w-11"
				bind:ref={leaveButton}
				onclick={() => openLeave()}
				aria-label="Save and leave"
			>
				<LogOut data-icon="inline-start" />
				<span class="hidden sm:inline">Save and leave</span>
			</Button>
		</div>
		{#if sections.length > 1}
			<!-- Phone subject strip: p-[3px] + min-h-11 + pb-2.5 (in app.css as 3.75rem) -->
			<div class="exam-subjects overflow-x-auto px-4 pb-2.5 md:hidden">
				<Segmented
					stretch
					label="Subjects"
					options={subjectOptions}
					value={item.subject}
					onchange={openSubject}
				/>
			</div>
		{/if}
		<ExamStatus kind={statusKind} {backupOk} text={timeNotice} onlogin={logIn} />
	</header>

	<div
		class="mx-auto grid w-full max-w-[1440px] flex-1 gap-4 px-4 pt-2 pb-[calc(5.75rem+env(safe-area-inset-bottom))] lg:min-h-0 lg:grid-cols-[minmax(0,1fr)_19rem] lg:grid-rows-[minmax(0,1fr)] lg:px-6 lg:pb-5"
	>
		<main class="min-w-0 lg:min-h-0">
			<!-- Inside main, so screen readers find it in a landmark -->
			<h1 class="sr-only">{title}</h1>
			{#if onIntro}
				{@const done = section.items.filter((i) => answers[i.question.id]).length}
				<!-- Subject intro: the clock waits until Start. Below laptop width on a short screen
				     (a phone held sideways) it turns into two columns and drops its Start button (the
				     footer has one) so it fits above the fixed footer; see <style>. On laptops it
				     scrolls inside its card when the window is short. -->
				<section
					class="intro reveal card-surface flex flex-col items-start gap-6 p-6 sm:p-8 lg:h-full lg:justify-center lg:overflow-y-auto lg:px-12"
					aria-label="{section.name}: before you start"
				>
					<!-- Focus moves here in code when Next opens a new subject (not in the tab order,
					     so no ring) -->
					<h2
						id="intro-title"
						tabindex="-1"
						class="flex items-center gap-3 text-[clamp(1.75rem,1.4rem+1.6vw,2.5rem)] leading-tight font-semibold tracking-[-0.035em] text-balance outline-none"
					>
						<span class="size-3 flex-none rounded-full" style:background={section.color}></span>
						{done ? `Continue ${section.name}` : section.name}
					</h2>
					<dl class="intro-facts flex flex-wrap gap-x-10 gap-y-4">
						<div>
							<dt class="text-xs text-muted-foreground">Subject</dt>
							<dd class="text-2xl font-semibold tracking-[-0.03em] tabular">
								{sections.indexOf(section) + 1} of {sections.length}
							</dd>
						</div>
						<div>
							<dt class="text-xs text-muted-foreground">Questions</dt>
							<dd class="text-2xl font-semibold tracking-[-0.03em] tabular">
								{done ? `${section.items.length - done} left` : section.items.length}
							</dd>
						</div>
						<div>
							{#if practice}
								<dt class="text-xs text-muted-foreground">Mode</dt>
								<dd class="text-2xl font-semibold tracking-[-0.03em]">Practice</dd>
							{:else}
								<dt class="text-xs text-muted-foreground">
									{!timerOn ? 'Time limit' : resuming ? 'Time left' : 'Time for this subject'}
								</dt>
								<dd class="text-2xl font-semibold tracking-[-0.03em] tabular">
									{#if !timerOn}Off{:else if resuming}{Math.ceil(secondsLeft / 60)} min{:else}About
										{section.minutes} min{/if}
								</dd>
							{/if}
						</div>
					</dl>
					<div class="intro-notes flex max-w-[52ch] flex-col gap-3">
						<ul class="flex flex-col gap-1.5 text-sm text-muted-foreground">
							<li>
								{practice
									? 'Shade one bubble per question. You can change it until you check it.'
									: 'Shade one bubble per question. You can change it until you submit.'}
							</li>
							<li>Flag a question to find it again on the answer sheet.</li>
							<li>
								{practice
									? "No timer. Press Check after each answer to see if it's right."
									: timerOn
										? 'The clock runs only after you press Start.'
										: 'No time limit. Take the time you need.'}
							</li>
							<li class="hidden pointer-fine:list-item">
								Keys, while a question has focus: number or letter keys choose, 0 clears,{practice
									? ' Enter checks,'
									: ''} N next, P back, F flag.
							</li>
						</ul>
					</div>
					<Button class="intro-start h-12 rounded-full px-6 text-[0.9375rem]" onclick={next}>
						{done ? 'Continue' : 'Start'}
						{section.short}
						<ArrowRight data-icon="inline-end" />
					</Button>
				</section>
			{:else}
				<div
					class={cn(
						'flex flex-col gap-3 lg:h-full',
						item.passage &&
							'md:grid md:grid-cols-2 md:items-start md:gap-4 lg:grid-rows-[minmax(0,1fr)] lg:items-stretch'
					)}
				>
					{#if item.passage}
						<div class="md:hidden">
							<Segmented
								stretch
								label="Show"
								options={[
									{ value: 'passage', label: 'Passage' },
									{ value: 'question', label: 'Question' }
								]}
								bind:value={view}
							/>
						</div>
						<!-- In the tab order because a long passage scrolls inside this panel: Safari doesn't
						     let the keyboard scroll it otherwise. -->
						<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
						<section
							tabindex="0"
							class={cn(
								'exam-passage card-surface p-5 outline-none focus-visible:ring-2 focus-visible:ring-ring sm:p-6 md:sticky md:top-20 md:max-h-[calc(100dvh-10.5rem)] md:overflow-y-auto lg:static lg:h-full lg:max-h-none',
								view !== 'passage' && 'max-md:hidden'
							)}
							aria-label="Reading passage"
						>
							<PassagePanel passage={item.passage} note={passageNote} />
						</section>
					{/if}

					<!-- Focusable (not in the tab order) so focus can rest on it between questions -->
					<section
						bind:this={card}
						tabindex="-1"
						class={cn(
							'card-surface flex flex-col outline-none focus-visible:ring-2 focus-visible:ring-ring lg:h-full lg:min-h-0',
							item.passage && view !== 'question' && 'max-md:hidden'
						)}
						aria-labelledby="q-stem"
					>
						<div class="flex items-center gap-2 px-5 pt-3 sm:px-6">
							<span class="size-2 rounded-full" style:background={section.color}></span>
							<p class="text-sm text-muted-foreground" aria-live="polite">
								<span class="sr-only">{section.name},</span>
								Question <span class="font-semibold text-foreground tabular">{item.n}</span> of
								{items.length}
							</p>
							<!-- Text hides on small phones, so the name always holds the visible label -->
							<div class="-mr-2 ml-auto flex items-center">
								<button
									type="button"
									class={cn(
										'flex h-11 items-center gap-1.5 rounded-full px-3.5 text-sm font-medium transition-colors duration-150',
										flagged
											? 'bg-warning-soft text-warning'
											: 'text-muted-foreground hover:bg-muted hover:text-foreground'
									)}
									aria-pressed={flagged}
									onclick={toggleFlag}
								>
									<Flag class={cn('size-4', flagged && 'fill-current')} aria-hidden="true" />
									<span class="max-[380px]:sr-only">{flagged ? 'Flagged' : 'Flag'}</span>
								</button>
								<!-- Neutral when reported: green here would read as "correct" during a mock -->
								<button
									bind:this={reportButton}
									type="button"
									aria-haspopup="dialog"
									class={cn(
										'flex h-11 items-center gap-1.5 rounded-full px-3.5 text-sm font-medium transition-colors duration-150 hover:bg-muted hover:text-foreground',
										reported ? 'text-foreground' : 'text-muted-foreground'
									)}
									onclick={openReport}
								>
									{#if reported}
										<CircleCheck class="size-4 text-muted-foreground" aria-hidden="true" />
										<span class="max-sm:sr-only">Reported</span><span class="sr-only"
											>, change your report on question {item.n}</span
										>
									{:else}
										<MessageSquareWarning class="size-4" aria-hidden="true" />
										<span class="max-sm:sr-only">Report</span><span class="sr-only">
											a problem with question {item.n}</span
										>
									{/if}
								</button>
							</div>
						</div>

						{#key item.index}
							<div
								class={cn(
									'flex flex-col gap-5 px-5 pt-2 pb-5 sm:px-6 lg:min-h-0 lg:flex-1 lg:overflow-y-auto',
									direction === 'next' ? 'animate-slide-next' : 'animate-slide-prev'
								)}
							>
								<QuestionStem
									question={item.question}
									id="q-stem"
									n={item.n}
									priority
									{announcement}
									bind:zoomOpen
								/>
								{#if checked}
									<!-- Checked (practice): locked, drawn the way Answer review draws it -->
									<ul class="flex flex-col gap-2" aria-label="Options">
										{#each item.question.options as option (option.label)}
											<li>
												<OptionBubble
													letter={option.label}
													text={option.text}
													lang={questionLang(item.question)}
													review={option.label === checked.chosen
														? checked.correct
															? 'correct'
															: 'wrong'
														: option.label === checked.key
															? 'key'
															: 'idle'}
												/>
											</li>
										{/each}
									</ul>
									<div class="flex animate-reveal flex-col items-start gap-4" style="--i: 0">
										<!-- The icon and the words carry the result, not colour alone. When Check
										     scrolls it into view, the page's scroll-padding (app.css) keeps it clear
										     of the sticky header and the fixed bottom bar; its own margin adds a gap. -->
										<h2
											bind:this={resultLine}
											tabindex="-1"
											class="flex scroll-my-4 items-center gap-2 rounded-md text-base font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring"
										>
											{#if checked.correct}
												<CircleCheck class="size-5 flex-none text-success" aria-hidden="true" />
												<span><span class="sr-only">Question {item.n}: </span>Correct.</span>
											{:else}
												<CircleX class="size-5 flex-none text-danger" aria-hidden="true" />
												<span
													><span class="sr-only">Question {item.n}: </span>Not quite. The answer is
													{checked.key}.</span
												>
											{/if}
										</h2>
										<div class="self-stretch">
											<Explanation text={checked.explanation} level={3} />
										</div>
										{#if isLast}
											<Button class="h-11 rounded-full px-5" onclick={() => (submitOpen = true)}>
												Finish practice
											</Button>
										{:else}
											<Button
												class="h-11 rounded-full px-5"
												onclick={() => {
													go(current + 1);
													focusCard();
												}}
											>
												Next question <ArrowRight data-icon="inline-end" />
											</Button>
										{/if}
									</div>
								{:else}
									<fieldset class="flex flex-col gap-2">
										<legend class="sr-only">Choose an answer</legend>
										{#each item.question.options as option, i (option.label)}
											<OptionBubble
												name="answer-{item.question.id}"
												letter={option.label}
												text={option.text}
												lang={questionLang(item.question)}
												checked={answers[item.question.id] === option.label}
												disabled={timeUp || pending}
												onselect={() => choose(option.label)}
												shortcut={String(i + 1)}
											/>
										{/each}
									</fieldset>
									<!-- Below the options, so their appearing never moves an option. Check comes
									     first, so Clear appearing beside it never moves it either. -->
									{#if practice || (answers[item.question.id] && !timeUp)}
										<div class="flex flex-col items-start gap-2">
											<div class="flex flex-wrap items-center gap-x-2 gap-y-1">
												{#if practice}
													<Button class="h-11 rounded-full px-5" onclick={check}>
														{checking === item.question.id ? 'Checking…' : 'Check answer'}
													</Button>
												{/if}
												{#if answers[item.question.id] && !timeUp && !pending}
													<Button
														variant="ghost"
														class={cn(
															'h-11 rounded-full px-3 text-xs font-medium text-muted-foreground hover:text-foreground',
															!practice && '-ml-3'
														)}
														onclick={clearAnswer}
													>
														<Eraser data-icon="inline-start" />Clear answer<span class="sr-only">
															to question {item.n}</span
														>
													</Button>
												{/if}
											</div>
											{#if checkNote?.id === item.question.id}
												<p
													class={cn(
														'text-sm',
														checkNote.error ? 'text-destructive' : 'text-muted-foreground'
													)}
												>
													{checkNote.text}
												</p>
											{/if}
										</div>
									{/if}
									{#if isLast}
										<p class="text-sm text-muted-foreground">
											{practice
												? 'That was the last question. Look over your answer sheet, then finish.'
												: 'That was the last question. Check your answer sheet, then submit.'}
										</p>
									{/if}
								{/if}
							</div>
						{/key}

						<!-- Laptop and up: Back and Next at the bottom of the card. The button that becomes
						     disabled (Back on the first question, Next on the last) would drop focus to the
						     page and stop the keys, so focus moves to the card instead. -->
						<footer
							class="hidden flex-none items-center gap-3 border-t border-border px-6 py-3 lg:flex"
						>
							<Button
								variant="secondary"
								class="h-11 rounded-full px-4"
								onclick={() => {
									go(current - 1);
									if (current === 0) focusCard();
								}}
								disabled={current === 0}
							>
								<ArrowLeft data-icon="inline-start" /> Back
							</Button>
							<p class="mx-auto hidden text-xs text-muted-foreground xl:block">
								Keys: 1–{item.question.options.length} choose · 0 clear ·{practice
									? ' Enter check ·'
									: ''} N next · P back · F flag
							</p>
							<Button
								class="ml-auto h-11 rounded-full px-5"
								onclick={() => {
									go(current + 1);
									if (isLast) focusCard();
								}}
								disabled={isLast}
							>
								Next <ArrowRight data-icon="inline-end" />
							</Button>
						</footer>
					</section>
				</div>
			{/if}
		</main>

		<!-- Laptop and up: answer sheet in a side column; Submit at its top, away from Next -->
		<aside
			class="card-surface hidden min-h-0 flex-col gap-3 p-4 lg:flex"
			aria-label="Answer sheet and submit"
		>
			<div class="flex items-center justify-between gap-2 px-0.5">
				<div>
					<h2 class="text-sm font-semibold">Answer sheet</h2>
					<p class="text-xs text-muted-foreground tabular">
						{answeredCount} of {items.length} answered{flags.size ? ` · ${flags.size} flagged` : ''}
						·
						<span class={cn(!online ? 'text-warning' : saveState === 'error' && 'text-destructive')}
							>{saveNote}</span
						>
					</p>
				</div>
				{@render submitButton('h-10 px-4')}
			</div>
			<div class="-mx-1 min-h-0 flex-1 overflow-y-auto px-1 pt-1">
				<AnswerSheet {sections} {current} {status} flagged={isFlagged} onjump={go} />
			</div>
		</aside>
	</div>

	<!-- Phones and tablets: Back, answer sheet, Next fixed within thumb reach. Back becomes
	     disabled on the first question, so focus moves to the card instead of the page. The
	     right-hand button is one element that only changes its label (Start, Next, then Submit
	     or Finish on the last question), so focus never drops while using it. Its height (py-2.5 +
	     h-12 + hairline + safe area) is mirrored in app.css's scroll-padding rules. -->
	<nav
		bind:this={phoneBar}
		class="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card pb-[env(safe-area-inset-bottom)] lg:hidden"
		aria-label="Questions"
	>
		<div class="mx-auto flex max-w-2xl items-center gap-2 px-3 py-2.5">
			<Button
				variant="secondary"
				class="h-12 rounded-full px-4 max-[379px]:w-12 max-[379px]:px-0"
				onclick={() => {
					go(current - 1);
					if (current === 0) focusCard();
				}}
				disabled={current === 0}
				aria-label="Back"
			>
				<ArrowLeft data-icon="inline-start" />
				<span class="max-[379px]:hidden">Back</span>
			</Button>
			<Button
				variant="ghost"
				class="h-12 min-w-0 flex-1 rounded-full text-sm font-semibold tabular"
				onclick={() => (sheetOpen = true)}
			>
				<span class="h-3.5 w-5 rounded-[50%] bg-foreground" aria-hidden="true"></span>
				<span class="sr-only">Answer sheet,</span>
				{answeredCount} / {items.length}
				<span class="sr-only">answered</span>
			</Button>
			<!-- Submit and Finish open the confirm dialog, so a double tap never submits -->
			<Button
				class="h-12 rounded-full px-5"
				onclick={() => (onIntro || !isLast ? next() : (submitOpen = true))}
			>
				{onIntro ? 'Start' : isLast ? (practice ? 'Finish' : 'Submit') : 'Next'}
				{#if onIntro || !isLast}<ArrowRight data-icon="inline-end" />{/if}
			</Button>
		</div>
	</nav>
</div>

<!-- Phones and tablets: the answer sheet as a bottom sheet -->
<Modal
	bind:open={sheetOpen}
	variant="sheet"
	{announcement}
	title="Answer sheet"
	description="{answeredCount} of {items.length} answered{flags.size
		? ` · ${flags.size} flagged`
		: ''} · {sheetNote}. Tap a number to go there."
	class="gap-3 px-4 pt-5 lg:hidden"
>
	<div class="-mx-1 min-h-0 flex-1 overflow-y-auto px-1 pt-1">
		<AnswerSheet {sections} {current} {status} flagged={isFlagged} onjump={go} />
	</div>
	{@render submitButton('h-12 w-full')}
</Modal>

<!-- D1 Submit -->
<Modal
	bind:open={submitOpen}
	dismissable={submitState !== 'submitting'}
	{announcement}
	title={practice ? 'Finish practice?' : 'Submit your exam?'}
	description={practice
		? checks.size === items.length
			? 'You checked every question.'
			: `You checked ${checks.size} of ${items.length}. Answers you didn't check are graded as they are, and blanks count as not answered.`
		: unanswered
			? `You have ${unanswered} unanswered question${unanswered === 1 ? '' : 's'}. Once you submit, you can't change your answers.`
			: "You answered every question. Once you submit, you can't change your answers."}
>
	{#if submitState === 'error' && !timeUp}
		<p class="text-sm text-destructive" role="alert">{submitError}</p>
	{/if}
	{#snippet actions()}
		<Button
			variant="outline"
			class="h-11 rounded-full px-5"
			onclick={() => (submitOpen = false)}
			disabled={submitState === 'submitting'}
		>
			{practice ? 'Keep practicing' : 'Keep going'}
		</Button>
		<Button
			class="h-11 rounded-full px-5"
			onclick={() => submit('submit')}
			disabled={submitState === 'submitting'}
		>
			{submitState === 'submitting'
				? practice
					? 'Finishing…'
					: 'Submitting…'
				: submitState === 'error'
					? 'Try again'
					: practice
						? 'Finish'
						: 'Submit'}
		</Button>
	{/snippet}
</Modal>

<!-- D2 Save and leave -->
<Modal
	bind:open={() => leaveOpen, setLeaveOpen}
	{announcement}
	title="Save and leave?"
	description={practice
		? 'Your answers are saved. Continue this practice from your dashboard.'
		: 'Your answers and time left are saved. Continue this exam from your dashboard.'}
>
	{#if leaveFailed}
		<p class="text-sm text-destructive" role="alert">
			We couldn't save just now. Check your connection and try again, or leave anyway and lose the
			last few changes.
		</p>
	{/if}
	{#snippet actions()}
		<Button variant="outline" class="h-11 rounded-full px-5" onclick={() => setLeaveOpen(false)}>
			Stay
		</Button>
		{#if leaveFailed}
			<Button
				variant="outline"
				class="h-11 rounded-full px-5"
				href={resolve('app')}
				onclick={() => (allowLeave = true)}
			>
				Leave anyway
			</Button>
		{/if}
		<Button class="h-11 rounded-full px-5" onclick={saveAndLeave} disabled={leaving}>
			{leaving ? 'Saving…' : leaveFailed ? 'Try again' : 'Leave'}
		</Button>
	{/snippet}
</Modal>

<!-- D3 Time's up -->
<Modal
	open={timeUp}
	dismissable={false}
	title="Time's up"
	description={submitState === 'done'
		? `Your answers were submitted. You answered ${answeredCount} of ${items.length} questions.`
		: waiting
			? backupOk
				? `You answered ${answeredCount} of ${items.length} questions. Your answers are locked and kept on this device. We'll submit them as soon as you're back online.`
				: `You answered ${answeredCount} of ${items.length} questions. Your answers are locked. Keep this page open: we'll submit them as soon as you're back online.`
			: `Submitting your answers. You answered ${answeredCount} of ${items.length} questions.`}
>
	<!-- Always in the dialog, so a screen reader reads its line once when the submit starts to
	     wait, and once when it finally goes through. The description changes silently. -->
	<p
		role="status"
		class={cn(
			'flex items-center gap-2 rounded-2xl bg-warning-soft px-3 py-2 text-sm text-warning',
			!waiting && 'sr-only'
		)}
	>
		{#if waiting}
			<CloudOff class="size-4 flex-none" aria-hidden="true" />
			Waiting for a connection.
		{:else if waited && submitState === 'done'}
			Your answers were submitted.
		{/if}
	</p>
	{#if submitState === 'error' && !waiting}
		<p class="text-sm text-destructive" role="alert">{submitError}</p>
	{/if}
	{#snippet actions()}
		{#if waiting}
			<!-- Stays the same button while a try is on its way, so focus never drops -->
			<Button class="h-11 rounded-full px-5" onclick={retryTimeUp}>Try now</Button>
		{:else if submitState === 'error' && signedOut}
			<Button variant="outline" class="h-11 rounded-full px-5" onclick={() => submit('time-up')}>
				Try again
			</Button>
			<Button class="h-11 rounded-full px-5" onclick={logIn}>Log in again</Button>
		{:else if submitState === 'error'}
			<Button class="h-11 rounded-full px-5" onclick={() => submit('time-up')}>Try again</Button>
		{:else if submitState === 'done'}
			<Button class="h-11 rounded-full px-5" href={resolve(`app/exams/${examId}/results`)}>
				See results <ArrowRight data-icon="inline-end" />
			</Button>
		{:else}
			<Button class="h-11 rounded-full px-5" disabled>Submitting…</Button>
		{/if}
	{/snippet}
</Modal>

{#if ReportDialog && reporting}
	{#key reporting.session}
		{@const target = reporting.item}
		<ReportDialog
			bind:open={() => reportOpen, setReportOpen}
			{examId}
			item={{ index: target.index, n: target.n, report: reports.get(target.question.id) ?? null }}
			keyReason={reporting.keyReason}
			note={reporting.note}
			{announcement}
			onsignedout={() => logInEnded(false)}
			onsaved={(report) => reportSaved(target, report)}
		/>
	{/key}
{/if}

<!-- D4 The log-in ended (asked once; the strip in the header keeps offering to log in) -->
<Modal
	bind:open={signedOutOpen}
	{announcement}
	title="Log in again to keep saving"
	description={backupOk
		? "Your answers are kept on this device. After you log in, you'll come back to this exam where you left off."
		: 'Log in again to save your answers. Keep this page open until you do.'}
>
	{#snippet actions()}
		<Button
			variant="outline"
			class="h-11 rounded-full px-5"
			onclick={() => (signedOutOpen = false)}
		>
			Not now
		</Button>
		<Button class="h-11 rounded-full px-5" onclick={logIn}>Log in again</Button>
	{/snippet}
</Modal>

<style>
	/* A short screen below laptop width (a phone held sideways, a laptop at 200% zoom): the top
	   bar scrolls away with the page and the phone subject strip goes (the answer sheet groups
	   questions by subject), so the question gets the height; the bottom bar stays. The intro goes
	   two columns and hides its own Start button (the footer has one), so all of it fits above the
	   fixed footer. Scoped selectors outrank the Tailwind utilities they override. app.css sets
	   the top scroll-padding for this same media query. */
	@media (max-height: 30rem) and (max-width: 63.999rem) {
		/* Still sticky, but held a bar's height above the screen, so only the status strip under the
		   bar (time warnings, offline, not saved) stays in view. */
		.exam-header {
			top: calc(-4rem - env(safe-area-inset-top, 0px));
		}
		/* Scrolling cannot bring a button back while its bar is held off screen, so the whole bar
		   comes down when the keyboard moves to it. */
		.exam-header:has(.exam-bar :global(:focus-visible)) {
			top: 0;
		}
		.exam-subjects {
			display: none;
		}
		.intro {
			display: grid;
			grid-template-columns: minmax(0, 19rem) minmax(0, 1fr);
			align-items: start;
			gap: 0.75rem 2rem;
			padding: 1rem 1.25rem;
		}
		.intro h2 {
			font-size: 1.5rem;
		}
		.intro-facts {
			column-gap: 1.5rem;
		}
		.intro-facts dd {
			font-size: 1.25rem;
			line-height: 1.75rem;
		}
		.intro-notes {
			grid-column: 2;
			grid-row: 1 / span 2;
		}
		.intro :global(.intro-start) {
			display: none;
		}
	}
	/* Beside the question (md and up) the passage takes the height the top bar leaves: from just
	   under the status strip, if it shows (--bars-status, app.css), to just above the footer. */
	@media (max-height: 30rem) and (min-width: 48rem) and (max-width: 63.999rem) {
		.exam-passage {
			top: calc(var(--bars-status, 0rem) + 0.5rem);
			max-height: calc(
				100dvh - var(--bars-status, 0rem) - 5.75rem - env(safe-area-inset-bottom, 0px)
			);
		}
	}
</style>
