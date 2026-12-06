// AuthGate shows a page's heading (from its +page.ts) while it checks the session. When the page
// itself renders, its PageHeader takes that heading's place without playing the entrance again.

import { createContext } from 'svelte';

interface GateHeader {
	/** True while the page that is rendering replaces a heading the gate already showed. */
	readonly painted: boolean;
}

const [getGateHeader, setGateHeader, hasGateHeader] = createContext<GateHeader>();

/** For AuthGate: tell the page's header whether the same heading is already on screen. */
export { setGateHeader };

/** For PageHeader: true when AuthGate already showed this heading. */
export function headerAlreadyShown(): boolean {
	return hasGateHeader() && getGateHeader().painted;
}
