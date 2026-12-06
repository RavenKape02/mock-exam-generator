<script lang="ts" module>
	// Cloudflare's script, loaded once per page visit and only on the page that needs it.
	const SCRIPT = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

	interface TurnstileApi {
		render(element: HTMLElement, options: Record<string, unknown>): string;
		reset(widgetId: string): void;
		remove(widgetId: string): void;
	}

	declare global {
		interface Window {
			turnstile?: TurnstileApi;
		}
	}

	let loading: Promise<TurnstileApi> | undefined;

	function loadTurnstile(): Promise<TurnstileApi> {
		loading ??= new Promise<TurnstileApi>((done, fail) => {
			if (window.turnstile) return done(window.turnstile);
			const script = document.createElement('script');
			script.src = SCRIPT;
			script.async = true;
			script.onload = () =>
				window.turnstile ? done(window.turnstile) : fail(new Error('no turnstile'));
			script.onerror = () => fail(new Error('Could not load the bot check.'));
			document.head.appendChild(script);
		}).catch((error: unknown) => {
			loading = undefined;
			throw error;
		});
		return loading;
	}
</script>

<script lang="ts">
	// The start-exam bot check (Cloudflare Turnstile). It hands its token to `ontoken`, and
	// `null` when the token expires or the check fails. Tokens are single-use: call `reset()`
	// after every start attempt for a fresh one.
	import { getTurnstileSiteKey } from '#lib/api/public-config.js';
	import { prototype } from '#lib/state/prototype.svelte.js';

	interface Props {
		action: string;
		ontoken: (token: string | null) => void;
	}

	let { action, ontoken }: Props = $props();

	let failed = $state(false);
	/** Bumped by "try again" to render the widget afresh */
	let attempt = $state(0);
	let current: { api: TurnstileApi; id: string } | undefined;

	export function reset() {
		ontoken(null);
		if (current) current.api.reset(current.id);
	}

	// Renders the widget into its box, and removes it when the box goes or a retry starts.
	function widget(box: HTMLElement) {
		void attempt;
		let gone = false;
		failed = false;
		Promise.all([loadTurnstile(), getTurnstileSiteKey()]).then(
			([api, sitekey]) => {
				if (gone) return;
				const id = api.render(box, {
					sitekey,
					action,
					theme: prototype.theme,
					size: 'flexible',
					language: 'en',
					callback: (token: string) => ontoken(token),
					'expired-callback': () => ontoken(null),
					'error-callback': () => {
						ontoken(null);
						// Returning false lets Turnstile retry on its own.
						return false;
					}
				});
				current = { api, id };
			},
			() => {
				if (!gone) failed = true;
			}
		);
		return () => {
			gone = true;
			if (current) current.api.remove(current.id);
			current = undefined;
		};
	}
</script>

<div class="flex min-h-[65px] flex-col gap-2">
	<div {@attach widget} class="w-full"></div>
	{#if failed}
		<p class="text-xs leading-relaxed text-danger" role="alert">
			The bot check did not load. Check your connection, then
			<button
				type="button"
				class="font-medium underline underline-offset-4"
				onclick={() => {
					ontoken(null);
					attempt++;
				}}>try again</button
			>.
		</p>
	{/if}
</div>
