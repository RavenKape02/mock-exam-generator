import type { PageLoad } from './$types';

// The page's heading, which AuthGate also shows while it checks the session.
export const load: PageLoad = () => ({
	head: {
		title: 'Ready pool',
		description:
			'Questions written by LLM 1 and answered blind by LLM 2. New items are fresh questions; variants keep a question and change its values.'
	}
});
