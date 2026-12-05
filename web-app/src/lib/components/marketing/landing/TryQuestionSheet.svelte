<script lang="ts">
	import { resolve } from '$app/paths';
	import ArrowRight from '@lucide/svelte/icons/arrow-right';
	import { Button } from '#lib/components/ui/button/index.js';
	import { cn } from '#lib/utils.js';
	import { CTA, TRY_QUESTION } from '#lib/components/marketing/landing/content.js';
	import {
		TRY_EXPLANATION,
		TRY_ITEM,
		type TryLetter
	} from '#lib/components/marketing/landing/try-question-data.js';

	interface Props {
		class?: string;
	}

	let { class: className }: Props = $props();

	const uid = $props.id();
	const headingId = `${uid}-heading`;
	const stemId = `${uid}-stem`;

	const item = TRY_ITEM;
	const letters = item.options.map((o) => o.label);
	const itemNo = String(TRY_QUESTION.itemNumber).padStart(2, '0');
	const MARKS = [1, 2, 3, 4, 5, 6, 7, 8, 9];

	let picked = $state<TryLetter | null>(null);
	let checked = $state(false);

	const correct = $derived(picked === item.key);
	const result = $derived(
		correct ? TRY_QUESTION.right(item.topicName) : TRY_QUESTION.wrong(item.key, item.topicName)
	);

	function check(event: SubmitEvent) {
		event.preventDefault();
		if (picked !== null) checked = true;
	}

	// The submit button unmounts on check, so the explanation (mounted only then) takes focus:
	// the next Tab reaches the sign-up button instead of restarting at the top of the page.
	// The result itself is announced by the status region.
	const takeFocus = (node: HTMLElement) => node.focus();

	// A to D or 1 to 4 shade an oval, only while focus is inside the sheet (WCAG 2.1.4).
	function onkeydown(event: KeyboardEvent) {
		if (checked || event.altKey || event.ctrlKey || event.metaKey || event.key.length !== 1) return;
		const sheet =
			event.target instanceof Element ? event.target.closest(`[data-try-sheet="${uid}"]`) : null;
		if (!sheet) return;
		const key = event.key.toUpperCase();
		let index = letters.indexOf(key as TryLetter);
		if (index < 0) index = '1234'.indexOf(key);
		if (index < 0 || index >= letters.length) return;
		event.preventDefault();
		picked = letters[index];
		sheet.querySelector<HTMLInputElement>(`input[value="${picked}"]`)?.focus();
	}
</script>

<svelte:window {onkeydown} />

<!-- lg+: heading and item meta in a side column, the answer sheet beside it. Stacked below lg. -->
<section
	id="try"
	aria-labelledby={headingId}
	class={cn('bg-background px-4 pt-20 pb-10 text-foreground sm:px-6 sm:pt-28 sm:pb-12', className)}
>
	<div
		class="mx-auto grid w-full max-w-2xl gap-6 sm:gap-8 lg:max-w-[1200px] lg:grid-cols-12 lg:gap-x-12"
	>
		<div class="flex flex-col gap-4 self-start lg:sticky lg:top-28 lg:col-span-4 lg:pt-8">
			<h2
				id={headingId}
				class="text-[clamp(1.75rem,3.8vw,2.75rem)] leading-[1.05] font-semibold tracking-[-0.045em] text-balance"
			>
				{TRY_QUESTION.heading}
			</h2>
			<p
				class="flex items-center gap-2 text-[0.8125rem] font-medium text-muted-foreground tabular-nums"
			>
				<span class="size-2 shrink-0 rounded-full bg-subject-math" aria-hidden="true"></span>
				Item {itemNo} · {item.subject} · {item.topicName}
			</p>
		</div>

		<form
			data-try-sheet={uid}
			class="card-surface relative flex flex-col gap-6 p-4 sm:p-8 sm:pr-14 lg:col-span-8"
			novalidate
			onsubmit={check}
		>
			<!-- Answer-sheet timing marks down the right margin -->
			<div class="marks" aria-hidden="true">
				{#each MARKS as mark (mark)}
					<span></span>
				{/each}
			</div>

			<div class="flex flex-col gap-4">
				<p
					id={stemId}
					class="text-[clamp(1rem,0.95rem+0.3vw,1.125rem)] leading-normal font-medium tracking-[-0.01em] text-pretty"
				>
					{item.stem}
				</p>
				<!-- sm+: the choices share the oval row's columns, so each sits above its oval.
				     Below sm this list hides and each oval carries its choice beside it instead. -->
				<ol
					class="hidden grid-cols-[1.75rem_repeat(4,minmax(0,1fr))] gap-x-2 gap-y-1.5 px-3 sm:grid"
					aria-labelledby={stemId}
				>
					{#each item.options as option, i (option.label)}
						<li
							class={cn(
								'flex items-baseline justify-center gap-2.5 tabular-nums',
								i === 0 && 'col-start-2'
							)}
						>
							<span class="text-[0.8125rem] font-medium text-muted-foreground">{option.label}.</span
							>
							<span>{option.text}</span>
						</li>
					{/each}
				</ol>
			</div>

			<fieldset class="row relative rounded-2xl px-2 py-2 sm:px-3" disabled={checked}>
				<legend class="sr-only">Your answer to item {itemNo}</legend>
				{#if checked}
					<div
						class={cn(
							'wash absolute inset-0 rounded-2xl',
							correct ? 'bg-success-soft' : 'bg-danger-soft'
						)}
						aria-hidden="true"
					></div>
				{/if}
				<!-- One radio group. Phones: a 2 x 2 of rows, [oval] [letter. value]. sm+: the item
				     number, then four ovals under the shared columns of the list above. -->
				<div
					class="relative grid grid-cols-1 gap-1 min-[360px]:grid-cols-2 min-[360px]:gap-x-3 sm:grid-cols-[1.75rem_repeat(4,minmax(0,1fr))] sm:items-center sm:gap-2"
				>
					<span
						class="hidden w-7 shrink-0 text-[0.8125rem] font-medium text-muted-foreground tabular-nums sm:block"
						aria-hidden="true">{itemNo}</span
					>
					{#each item.options as option (option.label)}
						{@const isPicked = picked === option.label}
						{@const isKey = option.label === item.key}
						<label
							class={cn(
								'choice flex min-h-12 items-center gap-3 rounded-xl px-1 sm:grid sm:min-w-11 sm:place-items-center sm:px-0',
								checked ? 'cursor-default' : 'cursor-pointer'
							)}
							data-picked={isPicked || undefined}
							data-state={checked
								? isPicked
									? correct
										? 'right'
										: 'wrong'
									: isKey
										? 'key'
										: 'idle'
								: undefined}
						>
							<input
								class="pick sr-only"
								type="radio"
								name={`${uid}-answer`}
								value={option.label}
								aria-keyshortcuts={`${option.label} ${letters.indexOf(option.label) + 1}`}
								bind:group={picked}
							/>
							<span class="oval" aria-hidden="true">
								<span class="ink"></span>
								<span class="letter">{option.label}</span>
							</span>
							<!-- The choice's name: shown beside its oval on phones, read-only by AT on sm+. -->
							<span class="text-base tabular-nums sm:sr-only"
								><span class="mr-1 text-[0.8125rem] font-medium text-muted-foreground"
									>{option.label}.</span
								>
								{option.text}</span
							>
						</label>
					{/each}
				</div>
			</fieldset>

			<div class="flex min-h-11 flex-wrap items-center gap-x-4 gap-y-3">
				{#if !checked}
					<Button
						type="submit"
						variant="outline"
						disabled={picked === null}
						class="h-11 rounded-full px-5 text-[0.9375rem]"
					>
						{TRY_QUESTION.check}
					</Button>
				{/if}
				<!-- Persistent live region: only the result is announced, never the solution -->
				<div role="status">
					{#if checked}
						<p
							class={cn('step font-semibold text-pretty', correct ? 'text-success' : 'text-danger')}
						>
							{result}
						</p>
					{/if}
				</div>
			</div>

			{#if checked}
				<div class="flex flex-col gap-5">
					<div
						{@attach takeFocus}
						tabindex="-1"
						class="step flex scroll-mt-28 flex-col gap-2 rounded-2xl bg-muted p-4 outline-none"
						style="--i: 1"
					>
						{#each TRY_EXPLANATION as paragraph (paragraph)}
							<p class="text-sm leading-relaxed text-pretty text-muted-foreground tabular-nums">
								{paragraph}
							</p>
						{/each}
					</div>
					<p class="step text-[0.9375rem] leading-relaxed text-pretty" style="--i: 2">
						{TRY_QUESTION.after}
					</p>
					<div class="step" style="--i: 3">
						<Button href={resolve('signup')} class="h-11 rounded-full px-5 text-[0.9375rem]">
							{CTA.primary}
							<ArrowRight data-icon="inline-end" />
						</Button>
					</div>
				</div>
			{/if}
		</form>
	</div>
</section>

<style>
	/* Timing marks: the black dashes down the edge of a machine-read answer sheet. */
	.marks {
		position: absolute;
		top: 2rem;
		right: 1.25rem;
		bottom: 2rem;
		display: none;
		flex-direction: column;
		justify-content: space-between;
		pointer-events: none;
	}
	.marks span {
		display: block;
		width: 0.75rem;
		height: 0.25rem;
		border-radius: 1px;
		background: var(--foreground, #18171d);
		opacity: 0.18;
	}
	@media (min-width: 640px) {
		.marks {
			display: flex;
		}
	}

	/* The printed oval: 40 x 30, 1.5px ring. */
	.oval {
		position: relative;
		display: grid;
		place-items: center;
		width: 2.5rem;
		height: 1.875rem;
		flex-shrink: 0;
		border: 1.5px solid var(--muted-foreground, #5c6862);
		border-radius: 50%;
	}
	.choice:not([data-state]):hover .oval {
		border-color: var(--foreground, #18171d);
	}
	.pick:focus-visible + .oval {
		outline: 2px solid var(--ring, #1f8a5b);
		outline-offset: 3px;
	}

	.letter {
		position: relative;
		font-size: 0.75rem;
		font-weight: 500;
		line-height: 1;
		color: var(--muted-foreground, #5c6862);
	}

	/* Pencil shading: ink grows from 40% scale, with a faint grain knocked out of it. */
	.ink {
		position: absolute;
		inset: 1.5px;
		border-radius: 50%;
		background: var(--foreground, #18171d);
		opacity: 0;
		transform: rotate(-4deg) scale(0.4);
	}
	.ink::after {
		content: '';
		position: absolute;
		inset: 0;
		border-radius: inherit;
		background: var(--card, #ffffff);
		opacity: 0.22;
		-webkit-mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='48'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='1.3' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1.6 -0.75'/%3E%3C/filter%3E%3Crect width='48' height='48' filter='url(%23g)'/%3E%3C/svg%3E");
		mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='48'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='1.3' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1.6 -0.75'/%3E%3C/filter%3E%3Crect width='48' height='48' filter='url(%23g)'/%3E%3C/svg%3E");
	}
	.choice[data-picked] .ink {
		opacity: 1;
		transform: rotate(-4deg) scale(1);
	}
	.choice[data-picked] .letter {
		color: var(--card, #ffffff);
	}

	/* Result marks */
	.choice[data-state='right'] .ink {
		background: var(--success, #1e7a48);
	}
	.choice[data-state='right'] .oval {
		border-color: var(--success, #1e7a48);
	}
	.choice[data-state='wrong'] .ink {
		background: var(--danger, #b42318);
	}
	.choice[data-state='wrong'] .oval {
		border-color: var(--danger, #b42318);
	}
	.choice[data-state='key'] .oval {
		border: 2px dashed var(--success, #1e7a48);
	}
	.choice[data-state='key'] .letter {
		color: var(--success, #1e7a48);
		font-weight: 600;
	}
	.choice[data-state='idle'] .oval {
		opacity: 0.55;
	}

	@media (prefers-reduced-motion: no-preference) {
		.ink {
			transition:
				opacity 140ms var(--ease-standard, cubic-bezier(0.2, 0, 0, 1)),
				transform 220ms var(--ease-enter, cubic-bezier(0, 0, 0, 1));
		}
		.choice[data-state='right'] .oval,
		.choice[data-state='wrong'] .oval {
			animation: settle 260ms var(--ease-spring, cubic-bezier(0.34, 1.45, 0.64, 1));
		}
		.wash {
			animation: wash-in 240ms var(--ease-enter, cubic-bezier(0, 0, 0, 1)) backwards;
		}
		.step {
			animation: rise 340ms var(--ease-enter, cubic-bezier(0, 0, 0, 1)) backwards;
			animation-delay: calc(var(--i, 0) * 140ms + 120ms);
		}
	}

	@keyframes settle {
		from {
			transform: scale(1.12);
		}
	}
	@keyframes wash-in {
		from {
			opacity: 0;
		}
	}
	@keyframes rise {
		from {
			opacity: 0;
			transform: translateY(8px);
		}
	}
</style>
