// AuthGate shows a page's heading (from its +page.ts) while it checks the session. When the page
// itself renders, its PageHeader takes that heading's place and carries on the gate copy's
// entrance from where it had got to, so the heading neither replays its entrance nor jumps.

import { createContext } from 'svelte';

interface GateHeader {
	/**
	 * While the page renders in place of the gate's heading: how long that heading has been on
	 * screen, in milliseconds. Otherwise null.
	 */
	readonly shownFor: number | null;
}

const [getGateHeader, setGateHeader, hasGateHeader] = createContext<GateHeader>();

/** For AuthGate: tell the page's header how long the same heading has been on screen. */
export { setGateHeader };

/** For PageHeader: how long AuthGate has shown this heading, in ms, or null if it has not. */
export function gateHeaderShownFor(): number | null {
	return hasGateHeader() ? getGateHeader().shownFor : null;
}
