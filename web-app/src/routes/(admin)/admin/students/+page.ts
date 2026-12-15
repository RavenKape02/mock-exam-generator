import type { PageLoad } from './$types';

// The page's heading, which AuthGate also shows while it checks the session.
export const load: PageLoad = () => ({
	head: {
		title: 'Students',
		description:
			'Accounts by Clerk ID only. Mark the study accounts you gave out, and look up any exam by its ID.'
	}
});
