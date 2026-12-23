import type { PageLoad } from './$types';

export const load: PageLoad = () => ({
	head: {
		title: 'Learn',
		description: 'Short lessons and quick practice for your weak topics.'
	}
});
