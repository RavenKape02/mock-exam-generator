/** A tiny vibration on Check: one for right, two for wrong. iPhones have no way to ask for it. */
export function buzz(on: boolean, right: boolean): void {
	if (!on) return;
	try {
		navigator.vibrate?.(right ? 10 : [10, 40, 10]);
	} catch {
		// Some browsers refuse it; the lesson goes on without.
	}
}
