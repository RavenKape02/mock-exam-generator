import type { PageLoad } from './$types';

// The page's heading, which AuthGate also shows while it checks the session.
export const load: PageLoad = () => ({
	head: {
		title: 'Reports',
		description:
			'Questions students think are wrong or unclear. Open a question to fix it, then resolve or dismiss its reports.'
	}
});
