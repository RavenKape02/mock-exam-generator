// Lesson files, one JavaScript file each, fetched only when a student opens that lesson.
// `bun run check:learn` fails when a lesson of the list has no file.

import type { Lesson } from '../types.js';

/** The lesson, or null when there is none with this id. Throws when its file cannot be fetched. */
export async function loadLesson(id: string): Promise<Lesson | null> {
	const { FILES } = await import('./files.js');
	const path = `./${id}.ts`;
	return Object.hasOwn(FILES, path) ? FILES[path]() : null;
}
