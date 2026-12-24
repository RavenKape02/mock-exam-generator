// Which file each lesson is in. Its own file, because the list is long and only an open lesson
// needs it: the Learn page and the player's first load go without it.

import type { Lesson } from '../types.js';

export const FILES = import.meta.glob<Lesson>(['./college/**/*.ts', './high_school/**/*.ts'], {
	import: 'default'
});
