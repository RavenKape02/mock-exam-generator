// Lesson files, one JavaScript file each, fetched only when a student opens that lesson.

import type { Lesson, LessonInfo } from '../types.js';
import { LESSONS } from './index.js';

const FILES = import.meta.glob<Lesson>(['./college/**/*.ts', './high_school/**/*.ts'], {
	import: 'default'
});
const fileOf = (id: string) => (Object.hasOwn(FILES, `./${id}.ts`) ? FILES[`./${id}.ts`] : null);

/** The planned lessons that have a file. */
export const AVAILABLE: readonly LessonInfo[] = LESSONS.filter((lesson) => fileOf(lesson.id));

/** The lesson, or null when there is none with this id. Throws when its file cannot be fetched. */
export async function loadLesson(id: string): Promise<Lesson | null> {
	return (await fileOf(id)?.()) ?? null;
}
