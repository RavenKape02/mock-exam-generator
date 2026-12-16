<script lang="ts">
	// S6 Answer review, once the exam has loaded: each question with your answer, the correct
	// one and the explanation. The page around it loads the review and shows the other states.
	import { onMount, tick, untrack } from 'svelte';
	import { MediaQuery, SvelteSet } from 'svelte/reactivity';
	import { resolve } from '$app/paths';
	import ArrowLeft from '@lucide/svelte/icons/arrow-left';
	import Bookmark from '@lucide/svelte/icons/bookmark';
	import BookmarkCheck from '@lucide/svelte/icons/bookmark-check';
	import Check from '@lucide/svelte/icons/check';
	import X from '@lucide/svelte/icons/x';
	import Flag from '@lucide/svelte/icons/flag';
	import Minus from '@lucide/svelte/icons/minus';
	import ListChecks from '@lucide/svelte/icons/list-checks';
	import MessageSquareWarning from '@lucide/svelte/icons/message-square-warning';
	import CircleCheck from '@lucide/svelte/icons/circle-check';
	import SearchCheck from '@lucide/svelte/icons/search-check';
	import RefreshCw from '@lucide/svelte/icons/refresh-cw';
	import RotateCcw from '@lucide/svelte/icons/rotate-ccw';
	import PageHeader from '#lib/components/common/PageHeader.svelte';
	import Segmented from '#lib/components/common/Segmented.svelte';
	import ScoreRing from '#lib/components/data-viz/ScoreRing.svelte';
	import { Button } from '#lib/components/ui/button/index.js';
	import Modal from '#lib/components/common/Modal.svelte';
	import * as Empty from '#lib/components/ui/empty/index.js';
	import AnswerSheet from '#lib/components/exam/AnswerSheet.svelte';
	import Explanation from '#lib/components/exam/Explanation.svelte';
	import OptionBubble from '#lib/components/exam/OptionBubble.svelte';
	import PassagePanel from '#lib/components/exam/PassagePanel.svelte';
	import QuestionStem from '#lib/components/exam/QuestionStem.svelte';
	import { longDate } from '#lib/components/student/format.js';
	import {
		passageParts,
		questionLang,
		toSections,
		type BubbleStatus,
		type ExamItem
	} from '#lib/components/exam/exam.js';
	import { ApiError } from '#lib/api/client.js';
	import type { Review } from '#lib/api/results.js';
	import { saveItem, unsaveItem } from '#lib/api/saved.js';
	import type { MyReport } from '#lib/api/reports.js';
	import { OUTCOME_SENTENCES, studentOutcome } from '#lib/data/reports.js';
	import type ReportDialogComponent from '#lib/components/exam/ReportDialog.svelte';
	import { examScore, examTitle, mistakesPracticeHref } from '#lib/data/exams.js';
	import { creditFor } from '#lib/data/sources.js';
	import type { ReviewQuestion, SubjectSlug } from '#lib/types.js';
	import { cn } from '#lib/utils.js';

	type Filter = 'all' | 'wrong' | 'blank' | 'flagged';
	type Result = 'correct' | 'wrong' | 'blank';

	interface Props {
		/** The loaded review. Read once: the page renders a fresh component for another exam. */
		review: Review;
	}

	let { review }: Props = $props();

	// ---- The exam (fixed for this visit) -------------------------------------------------
	const data = untrack(() => review);
	const record = data.record;
	const examId = record.id;
	const score = examScore(record);
	const sections = toSections(record.level, data.sections, data.passages);
	const items = sections.flatMap((s) => s.items);
	/** The label chosen per question id; a blank is left out. */
	const answers: Record<string, string> = Object.fromEntries(
		data.sections.flatMap((s) =>
			s.items.flatMap((i) => (i.chosen ? [[i.question.id, i.chosen] as const] : []))
		)
	);

	let filter = $state<Filter>('all');
	let subject = $state<SubjectSlug | 'all'>('all');
	let current = $state(-1);
	let sheetOpen = $state(false);
	/** The phone sheet has been opened once: its bubbles stay built, also while it closes. */
	let sheetUsed = $state(false);

	/** Right or wrong as graded; the key shown is also the one used at grading. */
	const correctIds = new Set(
		data.sections.flatMap((s) => s.items.filter((i) => i.correct).map((i) => i.question.id))
	);
	/** The key an answer was first graded with, by question id, when the key was corrected since. */
	const originalKeys: Record<string, string> = Object.fromEntries(
		data.sections.flatMap((s) =>
			s.items.flatMap((i) => (i.originalKey ? [[i.question.id, i.originalKey] as const] : []))
		)
	);
	/** The questions the student had flagged when they submitted the exam. */
	const flaggedIds = new Set(
		data.sections.flatMap((s) => s.items.filter((i) => i.flagged).map((i) => i.question.id))
	);
	const isFlagged = (i: ExamItem<ReviewQuestion>) => flaggedIds.has(i.question.id);
	/** Questions edited after the exam (key unchanged): they may look different from what was seen. */
	const editedAfter = new Set(
		data.sections.flatMap((s) => s.items.filter((i) => i.editedAfter).map((i) => i.question.id))
	);

	function result(item: ExamItem<ReviewQuestion>): Result {
		const given = answers[item.question.id];
		return !given ? 'blank' : correctIds.has(item.question.id) ? 'correct' : 'wrong';
	}

	const count = $derived({
		wrong: items.filter((i) => result(i) === 'wrong').length,
		blank: items.filter((i) => result(i) === 'blank').length,
		flagged: flaggedIds.size
	});
	const keep = (i: ExamItem<ReviewQuestion>) =>
		filter === 'all' || (filter === 'flagged' ? isFlagged(i) : result(i) === filter);
	const shown = $derived(
		items.filter((i) => (subject === 'all' || i.subject === subject) && keep(i))
	);
	/** How the flagged questions in view went, for the line above the list. */
	const flaggedSummary = $derived.by(() => {
		if (filter !== 'flagged' || !shown.length) return null;
		const tally = { correct: 0, wrong: 0, blank: 0 };
		for (const i of shown) tally[result(i)]++;
		const where = subject === 'all' ? '' : ` in ${sections.find((s) => s.slug === subject)?.name}`;
		return `You flagged ${shown.length}${where}: ${tally.correct} right, ${tally.wrong} wrong, ${tally.blank} not answered.`;
	});

	// A full exam is up to 240 question cards. The first two render with the page (they fill the
	// first screen of a phone or a laptop) and the rest follow two at a time, one short task each,
	// so building them never freezes a slow phone (four at a time took 50 to 80 ms there, a long
	// task, and so did four more with the page).
	const FIRST = 2;
	const BATCH = 2;
	let limit = $state(FIRST);
	const cards = $derived(shown.slice(0, limit));
	/** Every card is built. The phone answer sheet waits for this, so it never slows them down. */
	const allBuilt = $derived(limit >= items.length);
	// The laptop answer sheet's column only shows from the lg breakpoint (64rem, 1024px at the
	// default font size), so below that it is not built. Same unit as Tailwind's lg variant.
	const wide = new MediaQuery('min-width: 64rem');
	onMount(() => {
		// A link to one question (#q-<id>, or #question-<n> from "Your reports" in Settings) builds
		// every card at once, so there is one to scroll to. The card is marked like a jump's target
		// and takes focus, so a keyboard or screen reader user starts there, not at the top.
		const linked = items.find(
			(i) => location.hash === `#q-${i.question.id}` || location.hash === `#question-${i.n}`
		);
		if (linked) {
			limit = items.length;
			current = linked.index;
			void tick().then(() => {
				const card = document.getElementById(`q-${linked.question.id}`);
				card?.scrollIntoView({ block: 'start' });
				card?.focus({ preventScroll: true });
			});
			return;
		}
		let timer: ReturnType<typeof setTimeout> | undefined;
		const more = () => {
			limit += BATCH;
			if (limit < items.length) timer = setTimeout(more);
		};
		const frame = requestAnimationFrame(() => (timer = setTimeout(more)));
		return () => {
			cancelAnimationFrame(frame);
			clearTimeout(timer);
		};
	});
	// Exam dates are plain ISO days; longDate formats in UTC so they never shift a day.
	const date = longDate(record.date);

	const filterOptions = $derived([
		{ value: 'all' as Filter, label: 'All' },
		{ value: 'wrong' as Filter, label: `Wrong (${count.wrong})` },
		{ value: 'blank' as Filter, label: `Unanswered (${count.blank})` },
		// Only exams with flags offer the filter (older exams never kept them)
		...(count.flagged ? [{ value: 'flagged' as Filter, label: `Flagged (${count.flagged})` }] : [])
	]);
	const subjectOptions = [
		{ value: 'all' as const, label: 'All subjects' },
		...sections.map((s) => ({ value: s.slug, label: s.short }))
	];

	/**
	 * On a phone the filter rows scroll sideways. A tap on an option cut off at the row's edge
	 * brings it fully into view, scrolling the row only, never the page. (Arrow keys move focus,
	 * and the browser already scrolls a focused option into view.)
	 */
	function revealTapped(row: HTMLElement) {
		const onclick = (event: MouseEvent) => {
			const option = (event.target as Element).closest<HTMLElement>('[data-value]');
			if (!option) return;
			const box = row.getBoundingClientRect();
			const own = option.getBoundingClientRect();
			const by =
				own.left < box.left
					? own.left - box.left - 8
					: own.right > box.right
						? own.right - box.right + 8
						: 0;
			if (!by) return;
			const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches;
			row.scrollBy({ left: by, behavior: smooth ? 'smooth' : 'instant' });
		};
		row.addEventListener('click', onclick);
		return () => row.removeEventListener('click', onclick);
	}

	const status = (i: ExamItem<ReviewQuestion>): BubbleStatus => result(i);
	const sectionOf = (i: ExamItem<ReviewQuestion>) => sections.find((s) => s.slug === i.subject)!;
	/** The passage shows above the first visible question that uses it. */
	const firstWithPassage = (i: ExamItem<ReviewQuestion>, k: number) =>
		!!i.passage && shown[k - 1]?.passage?.id !== i.passage.id;

	async function jump(index: number) {
		const target = items[index];
		if (!shown.includes(target)) {
			filter = 'all';
			subject = 'all';
		}
		stopSettling();
		current = index;
		sheetOpen = false;
		limit = items.length;
		await tick();
		const card = document.getElementById(`q-${target.question.id}`);
		if (!card) return;
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
			card.scrollIntoView({ block: 'start' });
			return;
		}
		const scroller = scrollerOf(card);
		// Already in place: no glide, so nothing to settle.
		if (Math.abs(offsetFromTarget(card, scroller)) < 4) return;
		card.scrollIntoView({ behavior: 'smooth', block: 'start' });
		// The cards a glide passes are laid out on the way (content-visibility) and can come out
		// taller or shorter than the space they held, which moves the target. Once this glide ends
		// (its scroller goes quiet: scrollend is not fired everywhere, and not with Lenis on the
		// scroller), settle on the card, unless the student took over the scrolling in the meantime.
		let quiet: ReturnType<typeof setTimeout> | undefined;
		const onScroll = () => {
			clearTimeout(quiet);
			quiet = setTimeout(settle, GLIDE_QUIET_MS);
		};
		const settle = () => {
			stop();
			card.scrollIntoView({ block: 'start' });
		};
		const stop = () => {
			clearTimeout(quiet);
			clearTimeout(cap);
			scroller.removeEventListener('scroll', onScroll);
			for (const type of USER_INPUT) removeEventListener(type, stop, true);
		};
		scroller.addEventListener('scroll', onScroll, { passive: true });
		for (const type of USER_INPUT) addEventListener(type, stop, { capture: true, passive: true });
		const cap = setTimeout(stop, 4000);
		stopSettling = stop;
	}

	/** A glide has ended once its scroller has not moved for this long. */
	const GLIDE_QUIET_MS = 200;
	/** Input that starts a scroll of the student's own (wheel, touch, keys, the scrollbar). */
	const USER_INPUT = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const;
	/** Stops waiting to settle the last jump. */
	let stopSettling = () => {};
	onMount(() => () => stopSettling());

	/** What scrolls the cards: the shell's main area from the md breakpoint, the page below it. */
	function scrollerOf(card: HTMLElement): HTMLElement | Document {
		const main = card.closest('main');
		return main && getComputedStyle(main).overflowY !== 'visible' ? main : document;
	}

	/**
	 * How far the card is from where a jump puts it: below the scroller's top by the scroller's
	 * scroll padding (the phone top bar, see app.css) plus the card's own scroll margin.
	 */
	function offsetFromTarget(card: HTMLElement, scroller: HTMLElement | Document) {
		const box = scroller instanceof HTMLElement ? scroller : document.documentElement;
		const top = scroller instanceof HTMLElement ? scroller.getBoundingClientRect().top : 0;
		const padding = parseFloat(getComputedStyle(box).scrollPaddingTop) || 0; // 'auto' when unset
		const margin = parseFloat(getComputedStyle(card).scrollMarginTop);
		return card.getBoundingClientRect().top - top - padding - margin;
	}

	// ---- Reporting a question ----------------------------------------------------------------
	/**
	 * Your latest report per question id, an open one first. A question shows "Reported" while
	 * one is open; once it is closed the card says what happened and offers "Report a problem"
	 * again (a new report starts from scratch).
	 */
	let reports = $state<Record<string, MyReport>>(
		Object.fromEntries(
			data.sections.flatMap((s) =>
				s.items.flatMap((i) => (i.report ? [[i.question.id, i.report] as const] : []))
			)
		)
	);
	/** The dialog's code, fetched the first time a student opens it. */
	let ReportDialog = $state<typeof ReportDialogComponent | null>(null);
	let reporting = $state<{ item: ExamItem<ReviewQuestion>; session: number } | null>(null);
	let reportOpen = $state(false);
	let sessions = 0;
	let trigger: HTMLButtonElement | null = null;
	/** The question just reported, to thank the student on its card */
	let thanked = $state<string | null>(null);
	/** Read out politely by screen readers */
	let announcement = $state('');
	/** The thanks to read out once the dialog has closed (the page is inert while it is open) */
	let thanks = '';

	async function openReport(item: ExamItem<ReviewQuestion>, event: MouseEvent) {
		trigger = event.currentTarget as HTMLButtonElement;
		announcement = '';
		if (!ReportDialog) {
			try {
				ReportDialog = (await import('#lib/components/exam/ReportDialog.svelte')).default;
			} catch {
				announcement = 'We could not open the report form. Check your connection, then try again.';
				return;
			}
		}
		reporting = { item, session: ++sessions };
		reportOpen = true;
	}

	function setReportOpen(value: boolean) {
		reportOpen = value;
		// The browser puts focus back where it was when the dialog opened, but Safari does not
		// focus a button on click, so put it back on the card's button once the dialog is closed.
		if (value) return;
		requestAnimationFrame(() => {
			trigger?.focus({ preventScroll: true });
			// Everything outside a modal dialog is hidden from screen readers, so a status message
			// written while it is open is never read. Write it once focus is back on the page.
			const message = thanks;
			thanks = '';
			if (message) setTimeout(() => (announcement = message), 150);
		});
	}

	function reportSaved(item: ExamItem<ReviewQuestion>, report: MyReport) {
		reports[item.question.id] = report;
		thanked = item.question.id;
		thanks = "Thanks. We'll check this question.";
	}

	/** Read `message` out, even when it is the same as the last one. */
	async function announce(message: string) {
		announcement = '';
		await tick();
		announcement = message;
	}

	// ---- Saving a question -----------------------------------------------------------------
	/** Saved questions by id, as shown: a tap flips it at once, before the server answers. */
	const savedIds = new SvelteSet<string>(
		data.sections.flatMap((s) => s.items.filter((i) => i.saved).map((i) => i.question.id))
	);
	// Bookkeeping only (nothing renders from it), so plain objects keyed by question id.
	/** Saved or not, as the server last confirmed. */
	const confirmedSaved: Record<string, boolean> = Object.fromEntries(
		[...savedIds].map((id) => [id, true])
	);
	/** Each question's requests run one after another, so they reach the server in tap order. */
	const saveQueue: Record<string, Promise<void>> = {};
	/** The latest tap per question: only its outcome is read out. */
	const latestTap: Record<string, number> = {};
	let taps = 0;

	function toggleSaved(item: ExamItem<ReviewQuestion>) {
		const id = item.question.id;
		const want = !savedIds.has(id);
		if (want) savedIds.add(id);
		else savedIds.delete(id);
		const tap = ++taps;
		latestTap[id] = tap;
		const run = async () => {
			try {
				// A quick second tap can undo the first before it is sent: nothing to send then.
				if (!!confirmedSaved[id] !== want) {
					if (want) await saveItem(examId, item.index);
					else await unsaveItem(examId, item.index);
					confirmedSaved[id] = want;
				}
				if (latestTap[id] === tap) {
					void announce(
						want ? 'Saved to your saved questions.' : 'Removed from your saved questions.'
					);
				}
			} catch (error) {
				// Only the latest tap puts the button back; a later one already says what is wanted.
				if (latestTap[id] !== tap) return;
				if (confirmedSaved[id]) savedIds.add(id);
				else savedIds.delete(id);
				void announce(
					error instanceof ApiError && error.status !== 0
						? error.message
						: want
							? "We couldn't save that. Check your connection, then try again."
							: "We couldn't remove that. Check your connection, then try again."
				);
			}
		};
		saveQueue[id] = (saveQueue[id] ?? Promise.resolve()).then(run);
	}

	const LABELS: Record<Result, string> = {
		correct: 'Correct',
		wrong: 'Wrong',
		blank: 'Not answered'
	};
</script>

<PageHeader title="Answer review" description="{examTitle(record)}, {date}">
	{#snippet actions()}
		<Button
			variant="secondary"
			class="h-11 rounded-full px-4"
			href={resolve(`app/exams/${examId}/results`)}
		>
			<ArrowLeft data-icon="inline-start" /> Back to results
		</Button>
		{#if count.wrong + count.blank > 0}
			<!-- A practice of this exam's wrong and blank answers -->
			<Button class="h-11 rounded-full px-4" href={mistakesPracticeHref(record.level, examId)}>
				<RotateCcw data-icon="inline-start" /> Retry mistakes
			</Button>
		{/if}
	{/snippet}
</PageHeader>

<div class="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_18.5rem] lg:items-start">
	<div class="flex min-w-0 flex-col gap-4">
		<!-- Score and filters -->
		<section
			class="reveal card-surface flex flex-col gap-4 p-4 sm:p-5"
			style:--i={1}
			aria-label="Score and filters"
		>
			<div class="flex items-center gap-4">
				<ScoreRing
					value={score.correct}
					max={score.total}
					size={64}
					stroke={7}
					label="{score.percent}% correct"
				>
					<span class="text-sm font-semibold tabular">{score.percent}%</span>
				</ScoreRing>
				<div class="min-w-0 flex-1">
					<p class="font-semibold tracking-[-0.01em] tabular">
						{score.correct} of {score.total} correct
					</p>
					<p class="text-sm text-muted-foreground">
						{count.wrong} wrong · {count.blank} not answered
					</p>
				</div>
				<Button
					variant="secondary"
					class="h-11 rounded-full px-4 max-sm:w-11 max-sm:px-0! lg:hidden"
					onclick={() => {
						sheetOpen = true;
						sheetUsed = true;
					}}
				>
					<ListChecks data-icon="inline-start" />
					<span class="max-sm:sr-only">Answer sheet</span>
				</Button>
			</div>
			<div class="flex flex-col gap-2.5 xl:flex-row xl:items-center xl:justify-between">
				<!-- Four options are wider than a small phone: the row scrolls, never the page -->
				<div {@attach revealTapped} class="-mx-1 min-w-0 overflow-x-auto px-1 pb-0.5">
					<Segmented label="Show" options={filterOptions} bind:value={filter} />
				</div>
				{#if sections.length > 1}
					<div {@attach revealTapped} class="-mx-1 min-w-0 overflow-x-auto px-1 pb-0.5">
						<Segmented label="Subject" options={subjectOptions} bind:value={subject} />
					</div>
				{/if}
			</div>
		</section>

		{#if flaggedSummary}
			<p class="flex items-start gap-2 px-1 text-sm text-muted-foreground tabular">
				<Flag class="mt-0.5 size-3.5 flex-none fill-warning text-warning" aria-hidden="true" />
				{flaggedSummary}
			</p>
		{/if}

		<!-- Questions -->
		{#each cards as item, k (item.question.id)}
			{@const r = result(item)}
			{@const given = answers[item.question.id]}
			{@const sec = sectionOf(item)}
			{@const mine = reports[item.question.id]}
			{@const outcome = mine ? studentOutcome(mine) : 'open'}
			{@const credit = creditFor(item.question.source, record.level)}
			{#if firstWithPassage(item, k) && item.passage}
				<details class="card-surface group p-4 sm:p-5">
					<summary
						class="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 rounded-xl text-sm font-medium [&::-webkit-details-marker]:hidden"
					>
						<span class="min-w-0">
							Passage: {passageParts(item.passage).title ?? 'Reading passage'}
						</span>
						<span class="flex-none text-muted-foreground group-open:hidden">Show</span>
						<span class="hidden flex-none text-muted-foreground group-open:inline">Hide</span>
					</summary>
					<PassagePanel passage={item.passage} class="mt-3 border-t border-border pt-4" />
				</details>
			{/if}
			<!-- content-visibility: the browser lays out and paints a card only when it is near the
			     screen, so each batch of new cards stays a short task. Until then a card holds a
			     typical card's height (about 650px on phones, 590px wider), then the height it last had.
			     The scroll margin is small on phones, where the page's scroll padding (app.css) already
			     clears the top bar. -->
			<article
				id="q-{item.question.id}"
				tabindex="-1"
				class={cn(
					'card-surface flex scroll-mt-4 flex-col gap-4 p-4 transition-shadow duration-200 outline-none [contain-intrinsic-size:auto_650px] [content-visibility:auto] sm:p-6 md:scroll-mt-24 md:[contain-intrinsic-size:auto_590px] print:[content-visibility:visible]',
					item.index === current && 'ring-2 ring-brand'
				)}
				aria-labelledby="qh-{item.question.id}"
			>
				<!-- Each question is an h2 (with an h3 Explanation), so a screen reader can jump by heading
				     to "Question 37"; it names the card too, short instead of the whole stem. -->
				<h2
					id="qh-{item.question.id}"
					class="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-normal text-muted-foreground"
				>
					<span class="size-2 rounded-full" style:background={sec.color}></span>
					{sec.name} · Question {item.n}
					{#if isFlagged(item)}
						<span class="flex items-center gap-1 text-foreground">
							<Flag class="size-3.5 fill-warning text-warning" aria-hidden="true" />
							<span><span class="sr-only">, </span>Flagged</span>
						</span>
					{/if}
				</h2>
				<QuestionStem question={item.question} n={item.n} />

				<!-- Result right under the question (Coursera) -->
				<p
					class={cn(
						'flex flex-wrap items-center gap-x-2 gap-y-1 rounded-xl px-3 py-2 text-sm',
						r === 'correct'
							? 'bg-success-soft text-success'
							: r === 'wrong'
								? 'bg-danger-soft text-danger'
								: 'bg-muted text-muted-foreground'
					)}
				>
					<span class="flex items-center gap-1.5 font-semibold">
						{#if r === 'correct'}<Check
								class="size-4"
								aria-hidden="true"
							/>{:else if r === 'wrong'}<X class="size-4" aria-hidden="true" />{:else}<Minus
								class="size-4"
								aria-hidden="true"
							/>{/if}
						{LABELS[r]}
					</span>
					<span class="text-foreground/80">
						{#if r === 'correct'}
							You chose {given}.
						{:else if r === 'wrong'}
							You chose {given}. The answer is {item.question.key}.
						{:else}
							The answer is {item.question.key}.
						{/if}
					</span>
				</p>
				<!-- Changes since the exam: plain muted text with an icon, never colour alone -->
				{#if originalKeys[item.question.id]}
					<p class="-mt-2 flex items-start gap-2 px-3 text-xs text-muted-foreground">
						<RefreshCw class="mt-px size-3.5 flex-none" aria-hidden="true" />
						Corrected after your exam: the key said {originalKeys[item.question.id]}. Your score
						uses the corrected answer, {item.question.key}.
					</p>
				{:else if editedAfter.has(item.question.id)}
					<p class="-mt-2 flex items-start gap-2 px-3 text-xs text-muted-foreground">
						<RefreshCw class="mt-px size-3.5 flex-none" aria-hidden="true" />
						This question was edited after your exam, so it may look different from what you saw.
					</p>
				{/if}

				<!-- Your answer vs the correct answer (Codecademy) -->
				<ul class="flex flex-col gap-2" aria-label="Options">
					{#each item.question.options as option (option.label)}
						<li>
							<OptionBubble
								letter={option.label}
								text={option.text}
								lang={questionLang(item.question)}
								review={option.label === given
									? r === 'correct'
										? 'correct'
										: 'wrong'
									: option.label === item.question.key
										? 'key'
										: 'idle'}
							/>
						</li>
					{/each}
				</ul>

				<Explanation text={item.question.explanation} level={3} />

				<footer class="-my-1 flex flex-col gap-1">
					<!-- What happened to a closed report: plain text with an icon, never colour alone -->
					{#if mine && outcome !== 'open'}
						<div class="flex flex-col gap-1 pt-1">
							<p class="flex items-start gap-2 text-xs text-muted-foreground">
								{#if outcome === 'fixed'}
									<CircleCheck class="mt-px size-3.5 flex-none text-success" aria-hidden="true" />
								{:else}
									<SearchCheck class="mt-px size-3.5 flex-none" aria-hidden="true" />
								{/if}
								{OUTCOME_SENTENCES[outcome]}
							</p>
							{#if mine.resolutionNote}
								<p
									class="max-w-[65ch] pl-5.5 text-xs leading-relaxed wrap-break-word text-muted-foreground"
								>
									<span class="sr-only">Our note: </span>“{mine.resolutionNote}”
								</p>
							{/if}
						</div>
					{/if}
					<div class="flex flex-wrap items-center gap-x-1 gap-y-1">
						<!-- A toggle: its name stays "Save question {n}" and aria-pressed says whether it is
						     saved; the icon fills once it is. -->
						<Button
							variant="ghost"
							aria-pressed={savedIds.has(item.question.id)}
							class={cn(
								'-ml-3 h-11 rounded-full px-3 text-[0.8125rem] font-medium',
								savedIds.has(item.question.id)
									? 'text-foreground'
									: 'text-muted-foreground hover:text-foreground'
							)}
							onclick={() => toggleSaved(item)}
						>
							{#if savedIds.has(item.question.id)}
								<BookmarkCheck data-icon="inline-start" class="fill-brand-soft text-brand" />
							{:else}
								<Bookmark data-icon="inline-start" />
							{/if}
							Save<span class="sr-only"> question {item.n}</span>
						</Button>
						<Button
							variant="ghost"
							aria-haspopup="dialog"
							class={cn(
								'h-11 rounded-full px-3 text-[0.8125rem] font-medium',
								mine?.status === 'open'
									? 'text-foreground'
									: 'text-muted-foreground hover:text-foreground'
							)}
							onclick={(event) => openReport(item, event)}
						>
							{#if mine?.status === 'open'}
								<CircleCheck data-icon="inline-start" class="text-success" />
								Reported<span class="sr-only">: change your report on question {item.n}</span>
							{:else}
								<MessageSquareWarning data-icon="inline-start" />
								Report a problem<span class="sr-only"> with question {item.n}</span>
							{/if}
						</Button>
						{#if thanked === item.question.id && mine?.status === 'open'}
							<p class="text-[0.8125rem] text-muted-foreground" aria-hidden="true">
								Thanks. We'll check this question.
							</p>
						{/if}
					</div>
					<!-- Its own line, never beside the buttons: the college credit alone fills a phone's width -->
					{#if credit}
						<p
							class="max-w-[65ch] pb-1 text-xs leading-relaxed text-pretty wrap-break-word text-muted-foreground"
						>
							Source: {credit}
						</p>
					{/if}
				</footer>
			</article>
		{:else}
			<Empty.Root class="card-surface border-0 py-12">
				<Empty.Header>
					<Empty.Title>Nothing to review here</Empty.Title>
					<Empty.Description>
						No {filter === 'wrong' ? 'wrong' : filter === 'flagged' ? 'flagged' : 'unanswered'} questions
						in this subject.
					</Empty.Description>
				</Empty.Header>
				<Empty.Content>
					<Button
						variant="secondary"
						class="h-11 rounded-full px-4"
						onclick={() => {
							filter = 'all';
							subject = 'all';
						}}
					>
						Show all questions
					</Button>
				</Empty.Content>
			</Empty.Root>
		{/each}
	</div>

	<!-- Laptop and up: the answer sheet to jump around -->
	<aside
		class="reveal card-surface sticky top-0 hidden max-h-[calc(100dvh-3rem)] flex-col gap-3 p-4 lg:flex"
		style:--i={2}
		aria-label="Answer sheet"
	>
		<div class="px-0.5">
			<h2 class="text-sm font-semibold">Answer sheet</h2>
			<p class="text-xs text-muted-foreground">Tap a number to go to that question.</p>
		</div>
		<div class="-mx-1 min-h-0 flex-1 overflow-y-auto px-1 pt-1">
			{#if wide.current}
				<AnswerSheet
					{sections}
					{current}
					{status}
					flagged={isFlagged}
					onjump={jump}
					mode="review"
				/>
			{/if}
		</div>
	</aside>
</div>

<p class="sr-only" role="status">{announcement}</p>

{#if ReportDialog && reporting}
	{#key reporting.session}
		{@const item = reporting.item}
		<ReportDialog
			bind:open={() => reportOpen, setReportOpen}
			{examId}
			item={{
				index: item.index,
				n: item.n,
				// Only an open report is changed; after a closed one the student starts a new report
				report: reports[item.question.id]?.status === 'open' ? reports[item.question.id] : null
			}}
			onsaved={(report) => reportSaved(item, report)}
		/>
	{/key}
{/if}

<!-- Phones and tablets: the answer sheet as a bottom sheet -->
<Modal
	bind:open={sheetOpen}
	variant="sheet"
	title="Answer sheet"
	description="{items.length -
		count.wrong -
		count.blank} correct, {count.wrong} wrong, {count.blank} not answered."
	class="gap-3 px-4 pt-5 lg:hidden"
>
	<div class="-mx-1 min-h-0 flex-1 overflow-y-auto px-1 pt-1">
		{#if allBuilt || sheetUsed}
			<AnswerSheet {sections} {current} {status} flagged={isFlagged} onjump={jump} mode="review" />
		{/if}
	</div>
</Modal>
