import { resolve } from '$app/paths';

/** The lesson player, asked for `lesson=…`, `quick=…` or `review=…`. */
export const playHref = (query: string) => `${resolve('app/learn/play')}?${query}`;
