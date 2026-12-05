"""Generate Oplan Aral's raster art with Seedream 5.0 Flash on fal.ai.

Run from the repo root:   python -I design/assets/generate.py [name ...]
With no names it makes every asset. Each image is saved to web-app/src/lib/assets/art/<name>.png,
and its prompt and settings are written beside it as <name>.png.json so any image can be made again.

Seedream has no transparent output, so cut-out assets are made on plain white and passed through
Bria background removal. The key is FAL_KEY in the repo's .env (git-ignored) and is never printed.
Cost (Nov 2026): Seedream 5.0 Flash $0.027 per image, Bria background removal $0.018 per image.
"""

import json
import sys
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
ENV = ROOT / ".env"
OUT = ROOT / "web-app" / "src" / "lib" / "assets" / "art"
MODEL = "bytedance/seedream/v5/flash/text-to-image"
CUTOUT = "fal-ai/bria/background/remove"

# Shared look: the "Pisara" palette in a soft matte 3D clay style. Low detail and exact counts, because
# busy small details (crowded bubble grids, floating clutter, stray marks) are where image models go wrong.
STYLE = (
    "Soft matte 3D clay render, rounded simple forms, smooth satin-matte surfaces with no glossy shine, soft "
    "diffuse studio light from the upper left, one soft contact shadow. Palette only: chalkboard green #1F8A5B, "
    "deep board green #16352B, mint #E1F3E9, chalk yellow #F2D06B, warm white, a little graphite #1D1F24. "
    "No purple, violet or lavender. Clean and uncluttered, generous empty space. No text, letters, numbers or "
    "symbols anywhere. No logos. No people."
)
BLOOM = "a flower with exactly eight identical rounded petals evenly spaced around a smooth pearl-white centre"
SHEET = (
    "a single answer sheet card printed with a small grid of exactly 20 round bubbles: 5 rows and 4 columns, "
    "perfectly aligned, large and evenly spaced. In each of the 5 rows exactly one bubble is filled solid green "
    "and the other three are empty outlines, so exactly 5 bubbles are filled in total. Nothing else is printed "
    "on the sheet"
)
ON_WHITE = "Isolated on a plain pure white background with nothing else in the frame. "

ASSETS = {
    "auth-panel": {
        "size": {"width": 1024, "height": 1536},
        "cutout": False,
        "prompt": (
            "Tall portrait still life for a log-in screen side panel, seen from a slightly high front angle. "
            f"Resting on a soft mint surface in the lower half: {SHEET}, one yellow pencil lying diagonally "
            f"across its lower corner, and two closed green books stacked beside it. Behind them, {BLOOM}, large, "
            "in green. The upper third is empty smooth background for a caption. Background: smooth vertical "
            "gradient from pale mint at the top to very pale chalk yellow at the bottom. " + STYLE
        ),
    },
    "hero": {
        "size": {"width": 1536, "height": 1024},
        "cutout": True,
        "prompt": (
            ON_WHITE + "Three-quarter view from slightly above, objects grouped tightly in the centre: "
            f"{SHEET}, tilted slightly, with one yellow pencil resting across it; an open book with blank pages to "
            f"its left; and behind them {BLOOM} in green on a short stem with two leaves, plus one smaller identical "
            "flower in chalk yellow. Wide empty margins on all sides. " + STYLE
        ),
    },
    "empty-history": {
        "size": {"width": 1024, "height": 1024},
        "cutout": True,
        "prompt": (
            ON_WHITE + "Small centred spot illustration for an empty list: a single blank answer sheet card with "
            "exactly four rows of four empty round bubbles, none filled, one yellow pencil lying beside it, and "
            "one small closed green flower bud. Calm, simple, lots of empty space. " + STYLE
        ),
    },
    "results": {
        "size": {"width": 1024, "height": 1024},
        "cutout": True,
        "prompt": (
            ON_WHITE + f"Small centred spot illustration for an exam results screen: {SHEET}, standing slightly "
            f"tilted, with {BLOOM} in green resting on its top corner and one yellow pencil leaning against it. "
            "Quietly proud mood, simple, lots of empty space. " + STYLE
        ),
    },
    "bloom": {
        "size": {"width": 1024, "height": 1024},
        "cutout": True,
        "prompt": (
            ON_WHITE + f"Seen straight from the front: {BLOOM}. Petals are solid chalkboard green #1F8A5B, a "
            "little lighter toward the centre. No stem, no leaves. Centred, filling about 80% of the frame. "
            + STYLE
        ),
    },
    "bloom-chalk": {
        "size": {"width": 1024, "height": 1024},
        "cutout": True,
        "prompt": (
            ON_WHITE + f"Seen straight from the front: {BLOOM}. Petals are solid chalk yellow #F2D06B, a little "
            "lighter toward the centre; the centre is pale green. No stem, no leaves. Centred, filling about 80% "
            "of the frame. " + STYLE
        ),
    },
}


def load_key() -> str:
    for line in ENV.read_text(encoding="utf-8").splitlines():
        if line.startswith("FAL_KEY="):
            return line.split("=", 1)[1].strip().strip('"').strip("'")
    sys.exit(f"FAL_KEY not found in {ENV}")


def call(key: str, endpoint: str, payload: dict) -> dict:
    req = urllib.request.Request(
        f"https://fal.run/{endpoint}",
        data=json.dumps(payload).encode(),
        headers={"Authorization": f"Key {key}", "Content-Type": "application/json", "User-Agent": "oplan-aral-assets"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=300) as r:
        return json.load(r)


def download(url: str) -> bytes:
    with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "oplan-aral-assets"}), timeout=120) as r:
        return r.read()


def main() -> None:
    names = sys.argv[1:] or list(ASSETS)
    key = load_key()
    OUT.mkdir(parents=True, exist_ok=True)
    for name in names:
        spec = ASSETS[name]
        payload = {"prompt": spec["prompt"], "image_size": spec["size"], "output_format": "png", "watermark": False}
        url = call(key, MODEL, payload)["images"][0]["url"]
        if spec["cutout"]:
            url = call(key, CUTOUT, {"image_url": url})["image"]["url"]
        path = OUT / f"{name}.png"
        path.write_bytes(download(url))
        sidecar = {"model": MODEL, "cutout": CUTOUT if spec["cutout"] else None, **payload}
        (OUT / f"{name}.png.json").write_text(json.dumps(sidecar, indent=2), encoding="utf-8")
        print(f"saved {path.relative_to(ROOT)}", flush=True)


if __name__ == "__main__":
    main()
