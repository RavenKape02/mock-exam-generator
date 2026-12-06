import type { PageLoad } from './$types';

// The page's heading, which AuthGate also shows while it checks the session.
export const load: PageLoad = () => ({
	head: {
		title: 'Progress',
		description: 'How your scores changed from exam to exam, and which topics still need work.'
	}
});
