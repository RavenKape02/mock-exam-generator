<script lang="ts">
	// Any account's exam with its numbered questions, to answer "which question was number 37?".
	// `…/exams/{id}#n-37` scrolls to number 37 and marks it. Discarded exams have no record, so
	// they show their questions without a score. A table from 768px; stacked rows on phones.
	import { resolve } from '$app/paths';
	import User from '@lucide/svelte/icons/user';
	import LoadError from '#lib/components/common/LoadError.svelte';
	import PageHeader from '#lib/components/common/PageHeader.svelte';
	import BackLink from '#lib/components/admin/BackLink.svelte';
	import { snippetText } from '#lib/components/exam/exam.js';
	import * as Table from '#lib/components/ui/table/index.js';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import { getAdminExam, type AdminExamItem } from '#lib/api/admin.js';
	import { resource } from '#lib/api/resource.svelte.js';
	import { examScore, examTitle } from '#lib/data/exams.js';
	import { LEVELS, LEVEL_ORDER } from '#lib/data/levels.js';
	import { SUBJECTS } from '#lib/data/subjects.js';
	import { topicName, topicsFor } from '#lib/data/topics.js';
	import { formatDate, formatNumber } from '#lib/components/admin/format.js';
	import type { PageProps } from './$types';

	let { params }: PageProps = $props();

	// A discarded exam has no record to carry its id, so the answer is kept with the id asked for.
	const detail = resource(async (signal) => {
		const id = params.id;
		return { id, exam: await getAdminExam(id, signal) };
	});
	const exam = $derived(detail.current?.id === params.id ? detail.current.exam : undefined);

	const record = $derived(exam?.record ?? null);
	const title = $derived(record ? examTitle(record) : 'Discarded exam');
	// A discarded exam has no record, so no level or date to show; its note below says the rest.
	const description = $derived.by(() => {
		if (!exam || !record) return undefined;
		const state = exam.status === 'done' ? `Done ${examScore(record).percent}%` : 'In progress';
		return `${LEVELS[record.level].name} · ${formatDate(record.date)} · ${state}`;
	});

	/** The topic's name. A discarded exam has no level, so it is the level whose topics know it. */
	function topicLabel(item: AdminExamItem): string {
		if (record) return topicName(record.level, item.subject, item.topic);
		for (const level of LEVEL_ORDER) {
			const found = topicsFor(level, item.subject).find((t) => t.slug === item.topic);
			if (found) return found.name;
		}
		return item.topic;
	}

	const questionText = (item: AdminExamItem) =>
		snippetText(item.snippet) || `Question ${item.questionId}`;
	const questionHref = (item: AdminExamItem) => resolve(`admin/questions/${item.questionId}`);

	// "#n-37" scrolls to number 37, marks it and moves focus to it, once the rows are in the page
	// and whenever the hash changes. The table and the phone list both carry the row; only one of
	// them shows. The mark is more than colour: aria-current tells a screen reader which row was
	// asked for, and focus starts keyboard and screen-reader users there.
	function jumpToHash(root: HTMLElement) {
		const jump = () => {
			const n = location.hash.match(/^#n-(\d+)$/)?.[1];
			for (const el of root.querySelectorAll('[data-target]')) {
				el.removeAttribute('data-target');
				el.removeAttribute('aria-current');
				el.removeAttribute('tabindex');
			}
			if (!n) return;
			const rows = [...root.querySelectorAll<HTMLElement>(`[data-n="${n}"]`)];
			for (const el of rows) {
				el.setAttribute('data-target', '');
				el.setAttribute('aria-current', 'true');
				el.tabIndex = -1;
			}
			const shown = rows.find((el) => el.getClientRects().length > 0);
			if (!shown) return;
			shown.scrollIntoView({ block: 'center' });
			shown.focus({ preventScroll: true });
		};
		jump();
		window.addEventListener('hashchange', jump);
		return () => window.removeEventListener('hashchange', jump);
	}
</script>

<svelte:head>
	<title>{exam ? title : detail.error ? 'Exam not found' : 'Exam'} · Oplan Aral admin</title>
</svelte:head>

{#snippet subjectLine(item: AdminExamItem)}
	<span class="flex min-w-0 items-center gap-2">
		<span
			class="size-2 flex-none rounded-full"
			style:background={SUBJECTS[item.subject].color}
			aria-hidden="true"
		></span>
		<span class="truncate">{SUBJECTS[item.subject].short}</span>
	</span>
{/snippet}

{#snippet repeatBadge(item: AdminExamItem)}
	{#if item.isRepeat}
		<Badge variant="secondary" class="flex-none">Repeat</Badge>
	{/if}
{/snippet}

{#if detail.error && !exam}
	<BackLink href={resolve('admin/students')} label="Students" />
	<LoadError
		class="mt-3"
		error={detail.error}
		title="We could not load this exam"
		heading
		notFound={{
			title: 'We could not find that exam',
			description: 'Check the ID. Exams are deleted with their account.'
		}}
		onretry={detail.retry}
	>
		{#snippet actions()}
			<Button href={resolve('admin/students')} variant="ghost" class="h-11 rounded-full px-5">
				Go to Students
			</Button>
		{/snippet}
	</LoadError>
{:else if !exam}
	<!-- Loading: the heading and the question rows in grey -->
	<div aria-busy="true">
		<div class="flex flex-col gap-2 pt-12 pb-5" aria-hidden="true">
			<div class="h-9 w-72 max-w-[85%] rounded-lg bg-muted motion-safe:animate-pulse"></div>
			<div class="h-4 w-64 max-w-[90%] rounded bg-muted motion-safe:animate-pulse"></div>
		</div>
		<div class="card-surface p-[18px]" aria-hidden="true">
			<div class="mb-3 h-5 w-28 rounded bg-muted motion-safe:animate-pulse"></div>
			<ul class="flex flex-col">
				{#each Array.from({ length: 8 }, (_, i) => i) as row (row)}
					<li
						class="flex flex-col gap-1.5 border-b border-border/70 py-3.5 last:border-0 md:flex-row md:items-center md:gap-4"
					>
						<div class="h-3.5 w-8 rounded bg-muted motion-safe:animate-pulse"></div>
						<div class="hidden h-4 w-20 rounded bg-muted motion-safe:animate-pulse md:block"></div>
						<div class="hidden h-4 w-32 rounded bg-muted motion-safe:animate-pulse md:block"></div>
						<div class="h-4 w-full rounded bg-muted motion-safe:animate-pulse md:flex-1"></div>
					</li>
				{/each}
			</ul>
		</div>
		<span class="sr-only" role="status">Loading the exam</span>
	</div>
{:else}
	<BackLink href={resolve('admin/students')} label="Students" />

	<PageHeader {title} {description} descriptionClass="tabular">
		{#snippet actions()}
			<Button
				variant="outline"
				href={resolve(`admin/students/${exam.userId}`)}
				title={exam.userId}
				class="h-11 max-w-[calc(100vw-2.5rem)] rounded-full px-5 has-data-[icon=inline-start]:pl-4"
			>
				<User data-icon="inline-start" />
				<span class="truncate">Account <span class="tabular">{exam.userId}</span></span>
			</Button>
		{/snippet}
	</PageHeader>

	{#if exam.status === 'abandoned'}
		<p class="reveal mb-3.5 rounded-2xl bg-muted px-4 py-3 text-sm text-muted-foreground">
			This exam was discarded, so it has no score. Its questions are listed below.
		</p>
	{/if}

	<section
		class="card-surface reveal overflow-hidden"
		style="--i: 1"
		aria-labelledby="questions-title"
	>
		<h2 id="questions-title" class="px-[18px] pt-[18px] pb-2 text-sm font-semibold tabular">
			{formatNumber(exam.items.length)}
			{exam.items.length === 1 ? 'question' : 'questions'}
		</h2>

		<div {@attach jumpToHash}>
			<!-- Tablet and desktop: table -->
			<div class="hidden px-2 pb-2 md:block">
				<Table.Root class="table-fixed">
					<Table.Caption class="sr-only">Questions in exam order</Table.Caption>
					<Table.Header>
						<Table.Row class="hover:bg-transparent">
							<Table.Head class="w-16 px-3 text-xs font-medium text-muted-foreground"
								>No.</Table.Head
							>
							<Table.Head class="w-28 px-3 text-xs font-medium text-muted-foreground"
								>Subject</Table.Head
							>
							<Table.Head class="w-[28%] px-3 text-xs font-medium text-muted-foreground"
								>Topic</Table.Head
							>
							<Table.Head class="px-3 text-xs font-medium text-muted-foreground"
								>Question</Table.Head
							>
						</Table.Row>
					</Table.Header>
					<Table.Body>
						{#each exam.items as item (item.n)}
							<Table.Row
								id="n-{item.n}"
								data-n={item.n}
								class="scroll-mt-4 border-border/70 align-top data-[target]:bg-brand-soft"
							>
								<Table.Cell class="px-3 py-3 text-[0.8125rem] font-medium tabular">
									{item.n}
								</Table.Cell>
								<Table.Cell class="px-3 py-3 text-[0.8125rem]">
									{@render subjectLine(item)}
								</Table.Cell>
								<Table.Cell class="px-3 py-3 text-[0.8125rem] whitespace-normal">
									{topicLabel(item)}
								</Table.Cell>
								<Table.Cell class="px-3 py-3 whitespace-normal">
									<span class="flex min-w-0 items-start gap-2">
										<a
											href={questionHref(item)}
											class="line-clamp-2 min-w-0 flex-1 text-[0.8125rem] text-foreground hover:underline"
										>
											{questionText(item)}
										</a>
										{@render repeatBadge(item)}
									</span>
								</Table.Cell>
							</Table.Row>
						{/each}
					</Table.Body>
				</Table.Root>
			</div>

			<!-- Phones: stacked rows -->
			<ol class="flex flex-col p-1.5 md:hidden">
				{#each exam.items as item (item.n)}
					<li
						data-n={item.n}
						class="flex flex-col gap-1 rounded-2xl p-2.5 data-[target]:bg-brand-soft"
					>
						<span class="flex min-w-0 items-center gap-2 text-xs text-muted-foreground">
							<span class="flex-none font-medium text-foreground tabular">{item.n}</span>
							<span aria-hidden="true">·</span>
							<span class="flex-none">{@render subjectLine(item)}</span>
							<span aria-hidden="true">·</span>
							<span class="truncate">{topicLabel(item)}</span>
							<span class="ml-auto">{@render repeatBadge(item)}</span>
						</span>
						<a
							href={questionHref(item)}
							class="line-clamp-2 text-[0.8125rem] leading-snug text-foreground hover:underline"
						>
							{questionText(item)}
						</a>
					</li>
				{/each}
			</ol>
		</div>
	</section>
{/if}
