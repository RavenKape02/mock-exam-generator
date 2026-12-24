import type { PageLoad } from './$types';
import { loadLesson } from '#lib/learn/lessons/load.js';
import { readRequest, runKey, titleOf } from './request.js';

// Only the page's name, worked out from the address. The run loads after the page has mounted, never
// here: links preload on hover, and a Quick 5 loaded that way would be charged to the student.
// A lesson's file costs nothing, so its download starts early; Run.svelte deals with a failure.
export const load: PageLoad = ({ url }) => {
	const request = readRequest(runKey(url.searchParams));
	if (request?.kind === 'lesson') loadLesson(request.lesson.id).catch(() => {});
	return { head: { title: request ? titleOf(request) : 'Learn' } };
};
