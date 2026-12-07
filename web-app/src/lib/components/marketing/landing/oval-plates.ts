/**
 * The two raster plates behind the signature, both cut from the settled hero frame (hero-end.png,
 * 1920x1072, identical to the scrub footage's last frame):
 * - OVAL_PLATE: the chalk oval alone, turned upright, with an alpha mask. It covers 1.2 times the
 *   OVAL_IN_FRAME box, so the flying element's box maps onto the drawn oval at every size.
 * - OVAL_WIPE: the same patch of board with the oval wiped to a faint chalk haze, laid over the
 *   footage at its true frame position when the oval lifts off, so the board's oval and the
 *   flying one are never on screen together. Feathered to transparent at its edge, where it is the
 *   frame itself.
 */
import ovalPlate from '#lib/assets/landing/oval-plate.webp';
import ovalWipe from '#lib/assets/landing/oval-wipe.webp';

export const OVAL_PLATE = ovalPlate;

/** The wipe plate and where it sits in the 1920x1072 frame, in frame pixels. */
export const OVAL_WIPE = { src: ovalWipe, x: 950, y: 489, w: 551, h: 344 } as const;
