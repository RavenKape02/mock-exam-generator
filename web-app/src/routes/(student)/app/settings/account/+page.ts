import type { PageLoad } from './$types';

// The page's heading, which AuthGate also shows while it checks the session.
export const load: PageLoad = () => ({
	head: {
		title: 'Email and password',
		description:
			'Clerk, our log-in service, keeps these. Changes here apply the next time you log in.'
	}
});
