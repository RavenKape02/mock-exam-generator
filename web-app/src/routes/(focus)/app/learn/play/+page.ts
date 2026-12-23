import type { PageLoad } from './$types';
import { readRequest, runKey, titleOf } from './request.js';

// Only the page's name, worked out from the address. The run loads after the page has mounted, never
// here: links preload on hover, and a Quick 5 loaded that way would be charged to the student.
export const load: PageLoad = ({ url }) => {
	const request = readRequest(runKey(url.searchParams));
	return { head: { title: request ? titleOf(request) : 'Learn' } };
};
