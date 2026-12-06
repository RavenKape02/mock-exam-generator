import type { PageLoad } from './$types';

// The page's heading, which AuthGate also shows while it checks the session.
export const load: PageLoad = () => ({
	head: {
		title: 'New mock exam',
		description:
			'Choose the exam and how long it is. You can save and leave in the middle and continue later.'
	}
});
