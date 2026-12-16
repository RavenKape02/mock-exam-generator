import type { PageLoad } from './$types';

// The page's heading, which AuthGate also shows while it checks the session.
export const load: PageLoad = () => ({
	head: {
		title: 'Saved questions',
		description:
			'Questions you saved from your answer reviews. Open one to see its answer and explanation again.'
	}
});
