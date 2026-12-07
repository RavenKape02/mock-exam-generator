// Data a page loads from the API, with its loading and error state. Create it while a component
// initialises. The load runs in an effect: it re-runs when state it reads before its first
// `await` changes (say, the chosen level), and an older request is aborted.

export interface Resource<T> {
	/** The last answer; undefined until the first one arrives. */
	readonly current: T | undefined;
	/** The last failure, cleared when a new load starts. */
	readonly error: unknown;
	readonly loading: boolean;
	/** Load again, for a "Try again" button. */
	retry(): void;
	/** Replace the data, for example with what a save sent back. */
	set(value: T): void;
}

export function resource<T>(load: (signal: AbortSignal) => Promise<T>): Resource<T> {
	let current = $state.raw<T | undefined>(undefined);
	let error = $state.raw<unknown>(undefined);
	let loading = $state(true);
	let attempt = $state(0);

	$effect(() => {
		void attempt; // read so that retry() re-runs the effect
		const controller = new AbortController();
		loading = true;
		error = undefined;
		load(controller.signal).then(
			(value) => {
				if (controller.signal.aborted) return;
				current = value;
				loading = false;
			},
			(failure: unknown) => {
				if (controller.signal.aborted) return;
				error = failure;
				loading = false;
			}
		);
		return () => controller.abort();
	});

	return {
		get current() {
			return current;
		},
		get error() {
			return error;
		},
		get loading() {
			return loading;
		},
		retry() {
			attempt++;
		},
		set(value: T) {
			current = value;
		}
	};
}
