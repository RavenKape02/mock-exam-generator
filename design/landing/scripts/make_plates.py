"""Cut the two oval plates from the settled hero frame (1920x1072).

oval-plate.webp: the chalk oval alone, turned upright, with an alpha mask; it covers 1.2x the
  OVAL_IN_FRAME box (w x h) so the element box maps to the drawn box.
oval-wipe.webp:  the same patch of board with the oval wiped to a faint chalk haze, axis-aligned
  in frame coordinates, feathered to transparent at its edge (outside the oval it is the frame
  itself, so it sits seamlessly on the footage).
Prints the wipe rect in frame px.
"""
import sys
import numpy as np
from PIL import Image

SRC, OUT = sys.argv[1], sys.argv[2]
img = np.asarray(Image.open(SRC).convert('RGB')).astype(np.float32)
H, W, _ = img.shape
cx, cy = 0.638 * W, 0.616 * H
bw, bh = 0.222 * W, 0.234 * H
rot = np.deg2rad(-12.5)
LUM = np.array([0.299, 0.587, 0.114], dtype=np.float32)


def gauss1d(s):
    r = int(np.ceil(s * 3))
    x = np.arange(-r, r + 1, dtype=np.float32)
    k = np.exp(-(x**2) / (2 * s * s))
    return k / k.sum()


def blur(a, s):
    k = gauss1d(s)
    pad = len(k) // 2
    out = a
    for axis in (0, 1):
        p = [(0, 0)] * a.ndim
        p[axis] = (pad, pad)
        b = np.pad(out, p, mode='edge')
        acc = np.zeros_like(out)
        for i, kv in enumerate(k):
            sl = [slice(None)] * a.ndim
            sl[axis] = slice(i, i + out.shape[axis])
            acc += kv * b[tuple(sl)]
        out = acc
    return out


def qmap(xx, yy):
    dx, dy = xx - cx, yy - cy
    u = dx * np.cos(-rot) - dy * np.sin(-rot)
    v = dx * np.sin(-rot) + dy * np.cos(-rot)
    return np.sqrt((u / (bw / 2)) ** 2 + (v / (bh / 2)) ** 2)


def smoothstep(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1)
    return t * t * (3 - 2 * t)


# Work region around the oval (frame px).
X0, X1 = int(cx - bw * 0.85), int(cx + bw * 0.85)
Y0, Y1 = int(cy - bh * 0.95), int(cy + bh * 0.95)
reg = img[Y0:Y1, X0:X1]
yy, xx = np.mgrid[Y0:Y1, X0:X1].astype(np.float32)
q = qmap(xx, yy)

# Board behind the oval: harmonic fill of the hole from its surroundings (multi-scale Jacobi).
hole = q < 1.02
known = ~hole
B = reg.copy()
B[hole] = reg[known].mean(axis=0)
for step in (8, 4, 2, 1):
    small = B[::step, ::step].copy()
    h_s = hole[::step, ::step]
    fixed = reg[::step, ::step]
    for _ in range(600 if step > 1 else 300):
        avg = 0.25 * (
            np.roll(small, 1, 0) + np.roll(small, -1, 0) + np.roll(small, 1, 1) + np.roll(small, -1, 1)
        )
        small = np.where(h_s[..., None], avg, fixed)
    up = np.repeat(np.repeat(small, step, 0), step, 1)[: B.shape[0], : B.shape[1]]
    B = np.where(hole[..., None], up, reg)
# Smooth the fill a touch so no Jacobi structure shows, keep known pixels exact.
B = np.where(hole[..., None], blur(B, 6), reg)
B_smooth = blur(np.where(hole[..., None], B, blur(reg, 10)), 10)  # low-frequency board

# Board grain: high-pass of a plain stretch of board to the left of the oval, same size.
shift = int(bw * 1.15)
donor = img[Y0:Y1, X0 - shift : X1 - shift]
grain = donor - blur(donor, 5)
grain_l = (grain @ LUM)[..., None] * 0.9 + grain * 0.1

# Chalk density inside the oval (0 board .. 1 full chalk), used for alpha and for the haze.
lum = reg @ LUM
blum = B @ LUM
dens = np.clip((lum - blum) / (214.0 - blum), 0, 1)

# Wiped board: fill + grain + a faint pale haze of erased chalk, smeared along the strokes.
haze = blur(dens, 7) * 0.65 + blur(dens, 18) * 0.35
haze *= smoothstep(1.15, 0.7, q)
dust = np.array([214.0, 221.0, 208.0], dtype=np.float32)
wiped = B + grain_l * smoothstep(1.02, 0.9, q)[..., None]
wiped = wiped + (dust - wiped) * (0.07 * haze)[..., None]
inside = smoothstep(1.06, 0.98, q)[..., None]
wiped = wiped * inside + reg * (1 - inside)

# Wipe plate alpha: solid over the oval, feathering away to nothing by q 1.32.
wa = smoothstep(1.32, 1.08, q)
ys, xs = np.nonzero(wa > 0.002)
wy0, wy1, wx0, wx1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
rgba = np.dstack([np.clip(wiped, 0, 255), wa * 255])[wy0:wy1, wx0:wx1]
Image.fromarray(rgba.round().astype(np.uint8), 'RGBA').save(f'{OUT}/oval-wipe.webp', quality=86, method=6)
Image.fromarray(np.clip(wiped, 0, 255).round().astype(np.uint8)).save(f'{OUT}/check-wiped.png')
print('wipe rect', X0 + wx0, Y0 + wy0, wx1 - wx0, wy1 - wy0)

# Oval plate: upright, 1.2x the box, sampled from the frame with bilinear filtering. Its pixel
# grid has the 8:5 shape of the element that shows it (OvalStrip's 480x300 box), so the browser
# draws it at its own aspect ratio; the oval's slightly wider 1.7:1 box is fitted to 8:5 here.
PW = round(bw * 1.2)
PH = round(PW * 5 / 8)
jj, ii = np.mgrid[0:PH, 0:PW].astype(np.float32)
u = (ii + 0.5) / PW * (bw * 1.2) - bw * 0.6
v = (jj + 0.5) / PH * (bh * 1.2) - bh * 0.6
sx = cx + u * np.cos(rot) - v * np.sin(rot) - X0 - 0.5
sy = cy + u * np.sin(rot) + v * np.cos(rot) - Y0 - 0.5


def sample(a, sx, sy):
    x0 = np.clip(np.floor(sx).astype(int), 0, a.shape[1] - 2)
    y0 = np.clip(np.floor(sy).astype(int), 0, a.shape[0] - 2)
    fx = (sx - x0)[..., None] if a.ndim == 3 else sx - x0
    fy = (sy - y0)[..., None] if a.ndim == 3 else sy - y0
    return (
        a[y0, x0] * (1 - fx) * (1 - fy)
        + a[y0, x0 + 1] * fx * (1 - fy)
        + a[y0 + 1, x0] * (1 - fx) * fy
        + a[y0 + 1, x0 + 1] * fx * fy
    )


P = sample(reg, sx, sy)
PB = sample(B, sx, sy)
pq = np.sqrt((u / (bw / 2)) ** 2 + (v / (bh / 2)) ** 2)
pd = np.clip((P @ LUM - PB @ LUM) / (214.0 - PB @ LUM), 0, 1)
# Solid wherever the chalk is laid down (the grain between strokes is kept as colour, not holes);
# partial only in the ragged edge; nothing past the drawn edge.
a = np.clip(pd * 1.7, 0, 1) * smoothstep(1.02, 0.95, pq)
interior = smoothstep(0.84, 0.72, pq)
a = np.maximum(a, interior)
safe = np.maximum(a, 1e-3)[..., None]
col = np.where(a[..., None] > 0.02, PB + (P - PB) / safe, P)
col = np.clip(col, 0, 255)
# Soften the grain between strokes a quarter, so the pits read as chalk texture, not dirt.
col = col + (blur(col, 2.5) - col) * (0.25 * interior)[..., None]
plate = np.dstack([col, a * 255])
Image.fromarray(plate.round().astype(np.uint8), 'RGBA').save(f'{OUT}/oval-plate.webp', quality=88, method=6)
print('plate size', PW, PH)

# Previews: plate over the wiped board at its true pose, and over paper / the dark rail.
Image.fromarray(plate.round().astype(np.uint8), 'RGBA').save(f'{OUT}/check-plate.png')
