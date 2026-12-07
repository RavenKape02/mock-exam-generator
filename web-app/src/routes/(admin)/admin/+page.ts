import type { PageLoad } from './$types';

// The page's heading, which AuthGate also shows while it checks the session.
export const load: PageLoad = () => ({
	head: {
		title: 'Overview',
		description:
			"Where the question bank, the ready pool, the generation runs and students' reports stand today."
	}
});
