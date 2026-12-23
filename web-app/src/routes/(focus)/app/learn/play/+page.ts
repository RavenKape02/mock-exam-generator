import type { PageLoad } from './$types';

// Only the page's name. The run loads after the page has mounted, never here: links preload on
// hover, and a Quick 5 loaded that way would be charged to the student.
export const load: PageLoad = () => ({ head: { title: 'Learn' } });
