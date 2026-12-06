import type { PageLoad } from './$types';

// The page's heading, which AuthGate also shows while it checks the session.
export const load: PageLoad = () => ({
	head: {
		title: 'Question bank',
		description:
			'Hand-checked questions. When LLM 2 disagrees with a generated question, a bank question on the same topic takes its place.'
	}
});
