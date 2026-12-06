// AuthGate shows a page's heading (from its +page.ts) while it checks the session. When the page
// itself renders, its PageHeader takes that heading's place without playing the entrance again.

import { getContext, setContext } from 'svelte';

const KEY = Symbol('gate-header');

interface GateHeader {
	/** True while the page that is rendering replaces a heading the gate already showed. */
	readonly painted: boolean;
}

/** For AuthGate: tell the page's header whether the same heading is already on screen. */
export function setGateHeader(gate: GateHeader): void {
	setContext(KEY, gate);
}

/** For PageHeader: true when AuthGate already showed this heading. */
export function headerAlreadyShown(): boolean {
	return getContext<GateHeader | undefined>(KEY)?.painted ?? false;
}
