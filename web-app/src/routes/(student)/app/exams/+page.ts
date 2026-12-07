import type { PageLoad } from './$types';

// The page's heading, which AuthGate also shows while it checks the session.
export const load: PageLoad = () => ({
	head: {
		title: 'Exam history',
		description: 'Every exam you finished. Open one to see your scores and review your answers.'
	}
});
