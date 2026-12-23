// The maths of dragging an item in "Sort and match", with nothing on screen, so
// scripts/check-sort.mjs can check it.

/** How far a press may move and still be a tap, in px. A finger rolls more than a mouse does. */
const TAP_SLOP = { mouse: 6, other: 8 };
/** Near the top or bottom edge, in px, the page scrolls by itself */
const EDGE = 48;
const TOP_SPEED = 12;

/** Has the press moved far enough to be a drag? */
export function passedThreshold(dx: number, dy: number, pointerType: string): boolean {
	return Math.hypot(dx, dy) >= (pointerType === 'mouse' ? TAP_SLOP.mouse : TAP_SLOP.other);
}

/** The box at this point. Boxes that touch do not share their edge. */
export function zoneAt(
	x: number,
	y: number,
	zones: { id: number; left: number; top: number; right: number; bottom: number }[]
): number | null {
	const zone = zones.find((z) => x >= z.left && x < z.right && y >= z.top && y < z.bottom);
	return zone ? zone.id : null;
}

/** How far to scroll in one frame (−12 to 12 px) with the pointer at `y`: faster nearer the edge. */
export function edgeScroll(y: number, top: number, bottom: number): number {
	// In a low scroller the two edges leave the middle third alone.
	const edge = Math.min(EDGE, (bottom - top) / 3);
	const speed = (distance: number) =>
		distance >= edge ? 0 : Math.ceil(TOP_SPEED * (1 - Math.max(0, distance) / edge));
	const up = speed(y - top);
	return up ? -up : speed(bottom - y);
}
