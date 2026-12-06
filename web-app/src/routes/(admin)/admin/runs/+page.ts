import type { PageLoad } from './$types';

// The page's heading, which AuthGate also shows while it checks the session.
export const load: PageLoad = () => ({
	head: {
		title: 'Runs',
		description:
			"Each run generates one full mock exam's worth of questions. LLM 2 answers each one blind; when it disagrees, a bank question on the same topic is used instead."
	}
});
