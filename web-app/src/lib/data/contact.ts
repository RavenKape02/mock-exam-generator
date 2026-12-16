// How to reach the people behind Oplan Aral, and where the app lives. The one place for the address
// the app and the legal pages give out; the API's study-account message names it too (routers/me.py).

export const CONTACT_EMAIL = 'privacy@oplanaral.tech';

/** The live site. No slash at the end. app.html repeats it in the link preview picture. */
export const SITE_URL = 'https://oplanaral.tech';

/** A link that opens the mail app with a message started: `where` is the page it is about. */
export function feedbackHref(where: string): string {
	// A mailto body needs CRLF line breaks (RFC 6068); some mail apps drop a bare LF.
	const body = `Page: ${where}\r\n\r\nWhat happened:\r\n`;
	return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Oplan Aral feedback')}&body=${encodeURIComponent(body)}`;
}
