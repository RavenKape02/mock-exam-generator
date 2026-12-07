import { resolve } from '$app/paths';

/**
 * Leave for the log-in page, coming back here afterwards.
 *
 * A full page load on purpose: app pages load Clerk without its sign-in screens, and the
 * log-in page needs the instance that has them.
 */
export function sendToLogin(): void {
	const back = location.pathname + location.search + location.hash;
	location.assign(`${resolve('login')}?redirect_url=${encodeURIComponent(back)}`);
}
