// The one way the web app talks to the API: plain fetch, JSON in and out.
// Signed-in calls get a fresh Clerk session token every time; the token is never stored
// (it lasts about a minute and Clerk refreshes it).

import { getClerk } from '#lib/auth/clerk.js';
import { sendToLogin } from '#lib/auth/login.js';

/** `/api` on the same origin (the dev server proxies it); VITE_API_URL overrides it. */
export const API_BASE = ((import.meta.env.VITE_API_URL as string | undefined) || '/api').replace(
	/\/+$/,
	''
);

/** The body every API error sends: a stable code, a sentence for the UI and extra data. */
export interface ApiErrorBody {
	code: string;
	message: string;
	details: Record<string, unknown>;
}

/** A failed API call. `status` is 0 when the server could not be reached. */
export class ApiError extends Error implements ApiErrorBody {
	readonly status: number;
	readonly code: string;
	readonly details: Record<string, unknown>;

	constructor(status: number, body: ApiErrorBody) {
		super(body.message);
		this.name = 'ApiError';
		this.status = status;
		this.code = body.code;
		this.details = body.details;
	}
}

type QueryValue = string | number | boolean | null | undefined;

export interface RequestOptions {
	method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
	/** Sent as JSON. */
	body?: unknown;
	/** Added to the URL; null and undefined values are left out. */
	query?: Record<string, QueryValue>;
	/** Send the Clerk session token (default). Public endpoints pass false. */
	auth?: boolean;
	/** Let the request finish after the page closes (autosave on leave). */
	keepalive?: boolean;
	signal?: AbortSignal;
	/**
	 * Give up after this many ms, token included, and fail as a network error so the page can
	 * offer Try again. Default 20 s; keepalive requests (the page is closing) have none.
	 */
	timeout?: number;
	/**
	 * With no Clerk session: go to the log-in page (`'login'`, the default), or only throw the
	 * `unauthenticated` error (`'throw'`), for a page that must keep its unsaved work, such as an
	 * exam in progress. Either way, a device that is offline gets a network error instead.
	 */
	onSignedOut?: 'login' | 'throw';
}

const REQUEST_TIMEOUT_MS = 20_000;

const NETWORK_ERROR: ApiErrorBody = {
	code: 'network',
	message: 'We could not reach Oplan Aral. Check your connection and try again.',
	details: {}
};

const UNAUTHENTICATED: ApiErrorBody = {
	code: 'unauthenticated',
	message: 'Please log in to continue.',
	details: {}
};

const SESSION_REJECTED: ApiErrorBody = {
	code: 'session_rejected',
	message:
		'We could not confirm your log-in. Log out and log in again. If it keeps happening, tell the study team.',
	details: {}
};

function url(path: string, query?: Record<string, QueryValue>): string {
	const params = new URLSearchParams();
	for (const [key, value] of Object.entries(query ?? {})) {
		if (value !== null && value !== undefined) params.set(key, String(value));
	}
	const search = params.toString();
	return `${API_BASE}/${path.replace(/^\/+/, '')}${search ? `?${search}` : ''}`;
}

/** The browser says it has no connection (`navigator.onLine` is only trusted when false). */
const offline = () => typeof navigator !== 'undefined' && navigator.onLine === false;

/** The session token; `fresh` skips Clerk's cached one and asks for a new one. */
async function sessionToken(fresh = false): Promise<string | null> {
	const clerk = await getClerk();
	return (await clerk.session?.getToken(fresh ? { skipCache: true } : undefined)) ?? null;
}

function timeoutSignal(ms: number): AbortSignal {
	if (typeof AbortSignal.timeout === 'function') return AbortSignal.timeout(ms);
	const controller = new AbortController();
	setTimeout(
		() => controller.abort(new DOMException('The request timed out.', 'TimeoutError')),
		ms
	);
	return controller.signal;
}

/** A signal that aborts when either does (AbortSignal.any is missing before Safari 17.4). */
function eitherSignal(a: AbortSignal, b: AbortSignal): AbortSignal {
	if (typeof AbortSignal.any === 'function') return AbortSignal.any([a, b]);
	const controller = new AbortController();
	for (const signal of [a, b]) {
		if (signal.aborted) {
			controller.abort(signal.reason);
			break;
		}
		signal.addEventListener('abort', () => controller.abort(signal.reason), { once: true });
	}
	return controller.signal;
}

/**
 * Wait for `promise`, but give up once `signal` aborts. Bounds the steps before fetch (the Clerk
 * token can stall on a bad connection, and Clerk sets no time limit on it in the browser).
 */
function untilAborted<T>(promise: Promise<T>, signal?: AbortSignal): Promise<T> {
	if (!signal) return promise;
	if (signal.aborted) return Promise.reject(signal.reason);
	return new Promise<T>((resolve, reject) => {
		const onAbort = () => reject(signal.reason);
		signal.addEventListener('abort', onAbort, { once: true });
		promise.then(resolve, reject).finally(() => signal.removeEventListener('abort', onAbort));
	});
}

async function errorBody(response: Response): Promise<ApiErrorBody> {
	try {
		const body = (await response.json()) as Partial<ApiErrorBody>;
		if (typeof body.code === 'string' && typeof body.message === 'string') {
			return { code: body.code, message: body.message, details: body.details ?? {} };
		}
	} catch {
		// Not JSON (a proxy or gateway page): fall through to a generic error.
	}
	return {
		code: 'http_error',
		message: 'Something went wrong on our side. Please try again.',
		details: {}
	};
}

/**
 * Call the API and return the parsed JSON (undefined for 204 No Content).
 *
 * With no Clerk session, the user goes to the log-in page (unless `onSignedOut` is `'throw'`).
 * Every failure throws an `ApiError`. A 401 is tried once more with a newly minted token (the
 * cached one may have expired on the way, say while the server restarted); a 401 despite that
 * has the code `session_rejected`. Offline, a missing or failed token is a network error: Clerk
 * cannot refresh a session without a connection, and that is no reason to log in again.
 */
export async function api<T>(path: string, options: RequestOptions = {}): Promise<T> {
	const { method = 'GET', body, query, auth = true, keepalive, signal } = options;
	const { onSignedOut = 'login' } = options;
	const { timeout = keepalive ? 0 : REQUEST_TIMEOUT_MS } = options;
	const headers = new Headers({ Accept: 'application/json' });
	if (body !== undefined) headers.set('Content-Type', 'application/json');

	// A stalled request (a half-open mobile connection) fails instead of leaving the page on
	// its skeleton forever. The caller's own abort still throws as an abort.
	const deadline = timeout > 0 ? timeoutSignal(timeout) : undefined;
	const stop = deadline && signal ? eitherSignal(signal, deadline) : (deadline ?? signal);
	const timedOut = (error: unknown) =>
		deadline?.aborted && !signal?.aborted ? new ApiError(0, NETWORK_ERROR) : error;
	const tokenFor = (fresh = false) =>
		untilAborted(sessionToken(fresh), stop).catch((error: unknown) => {
			// Clerk throws when it cannot reach its servers; offline, that is a network failure.
			if (!signal?.aborted && offline()) throw new ApiError(0, NETWORK_ERROR);
			throw timedOut(error);
		});
	/** No session token: the error to throw, after leaving for the log-in page if asked to. */
	const signedOut = () => {
		if (offline()) return new ApiError(0, NETWORK_ERROR);
		if (onSignedOut === 'login') sendToLogin();
		return new ApiError(401, UNAUTHENTICATED);
	};

	if (auth) {
		const token = await tokenFor();
		if (!token) throw signedOut();
		headers.set('Authorization', `Bearer ${token}`);
	}

	async function send(): Promise<Response> {
		try {
			return await fetch(url(path, query), {
				method,
				headers,
				body: body === undefined ? undefined : JSON.stringify(body),
				keepalive,
				signal: stop
			});
		} catch (error) {
			if (signal?.aborted) throw error;
			throw new ApiError(0, NETWORK_ERROR);
		}
	}

	let response = await send();
	// A page that is closing (keepalive) has no time for a second round trip.
	if (response.status === 401 && auth && !keepalive) {
		const token = await tokenFor(true);
		// No new token: the session ended on the way (logged out in another tab, say).
		if (!token) throw signedOut();
		headers.set('Authorization', `Bearer ${token}`);
		response = await send();
	}

	if (response.status === 401 && auth) {
		// The server refused a token Clerk had just issued, so the session itself is fine and the
		// server cannot verify it (for example, this site is not an authorized party). The log-in
		// page would see the signed-in user and send them straight back here, in a loop.
		throw new ApiError(401, SESSION_REJECTED);
	}
	if (!response.ok) throw new ApiError(response.status, await errorBody(response));
	if (response.status === 204) return undefined as T;
	try {
		return (await response.json()) as T;
	} catch (error) {
		throw timedOut(error);
	}
}
