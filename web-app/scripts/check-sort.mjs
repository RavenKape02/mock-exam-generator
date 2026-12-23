// Checks the maths of dragging in "Sort and match": when a press becomes a drag, which box is under
// the pointer, and how fast the page scrolls near its edges. `bun run check:learn` runs it too:
//
//   bun scripts/check-sort.mjs

import assert from 'node:assert/strict';
import { edgeScroll, passedThreshold, zoneAt } from '../src/lib/learn/drag.ts';

// ---- When a press becomes a drag: 6px for a mouse, 8px for a finger or a pen ----

for (const [type, limit] of /** @type {const} */ ([
	['mouse', 6],
	['touch', 8],
	['pen', 8]
])) {
	assert.equal(passedThreshold(0, 0, type), false);
	assert.equal(passedThreshold(limit - 0.5, 0, type), false, `${type} below`);
	assert.equal(passedThreshold(limit, 0, type), true, `${type} at`);
	assert.equal(passedThreshold(limit + 0.5, 0, type), true, `${type} above`);
	assert.equal(passedThreshold(0, -limit, type), true, `${type} upwards`);
	assert.equal(passedThreshold(-limit, 0, type), true, `${type} to the left`);
}
// The distance counts, not each side alone: 4 across and 4 down is 5.7px, 5 and 5 is 7.1px.
assert.equal(passedThreshold(4, 4, 'mouse'), false);
assert.equal(passedThreshold(5, 5, 'mouse'), true);
assert.equal(passedThreshold(5, 5, 'touch'), false);

// ---- Which box is under the pointer ----

const zones = [
	{ id: -1, left: 10, top: 0, right: 110, bottom: 50 },
	{ id: 0, left: 10, top: 60, right: 110, bottom: 160 },
	{ id: 1, left: 10, top: 160, right: 110, bottom: 260 }
];
assert.equal(zoneAt(50, 25, zones), -1);
assert.equal(zoneAt(50, 100, zones), 0);
assert.equal(zoneAt(50, 55, zones), null); // between two boxes
assert.equal(zoneAt(9.9, 100, zones), null);
assert.equal(zoneAt(10, 100, zones), 0);
assert.equal(zoneAt(109.9, 100, zones), 0);
assert.equal(zoneAt(110, 100, zones), null);
assert.equal(zoneAt(50, 59.9, zones), null);
assert.equal(zoneAt(50, 60, zones), 0);
assert.equal(zoneAt(50, 159.9, zones), 0);
assert.equal(zoneAt(50, 160, zones), 1); // boxes that touch never both answer
assert.equal(zoneAt(50, 260, zones), null);
assert.equal(zoneAt(50, 100, []), null);

// ---- Scrolling near an edge: within 48px, up to 12px a frame ----

const speed = (/** @type {number} */ y) => edgeScroll(y, 100, 500);
assert.equal(speed(300), 0);
assert.equal(speed(149), 0);
assert.equal(speed(148), 0);
assert.equal(speed(147), -1);
assert.equal(speed(100), -12);
assert.equal(speed(40), -12); // past the edge is not faster
assert.equal(speed(451), 0);
assert.equal(speed(452), 0);
assert.equal(speed(453), 1);
assert.equal(speed(500), 12);
assert.equal(speed(700), 12);
assert.ok(speed(110) < speed(130)); // nearer the edge is faster
// A low box (a phone on its side, large text) keeps a calm middle third.
assert.equal(edgeScroll(145, 100, 190), 0);
assert.equal(edgeScroll(131, 100, 190), 0);
assert.ok(edgeScroll(129, 100, 190) < 0);
assert.ok(edgeScroll(161, 100, 190) > 0);

console.log('check-sort: all checks pass');
