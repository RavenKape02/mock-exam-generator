// The entrance-exam level the student is studying for. The dashboard and Progress show one level
// at a time, and New exam starts with it picked. Kept in localStorage, so it survives reloads.

import { LEVEL_ORDER } from '#lib/data/levels.js';
import type { ExamLevel } from '#lib/types.js';

const KEY = 'oplan-level';

function stored(): ExamLevel {
	try {
		const value = localStorage.getItem(KEY);
		if (value && (LEVEL_ORDER as readonly string[]).includes(value)) return value as ExamLevel;
	} catch {
		// No storage, or a browser that blocks it: start from the first level.
	}
	return LEVEL_ORDER[0];
}

class StudyLevel {
	#current = $state<ExamLevel>(stored());

	get current(): ExamLevel {
		return this.#current;
	}

	set current(level: ExamLevel) {
		this.#current = level;
		try {
			localStorage.setItem(KEY, level);
		} catch {
			// Blocked storage: the choice still holds for this visit.
		}
	}
}

export const studyLevel = new StudyLevel();
