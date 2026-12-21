"""Derive logo variants from public/image.png (supplied master artwork).

Keys out the opaque off-white background, trims, and writes:
  public/logo-dark.png        colour lockup (paper surfaces)   1200px wide
  public/logo-light.png       pale recolour (night surfaces)   1200px wide
  public/logo-mark.png        swoosh-O crop, colour            460px wide
  public/logo-mark-light.png  swoosh-O crop, pale              460px wide
  public/favicon.png          favicon tile (mark on paper)     512px

Usage:  pip install pillow numpy  (or --target a local dir)
        python3 scripts/make-logo-variants.py
Paths are resolved relative to this script's project root.
"""
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / 'public' / 'image.png'
BG = np.array([247.0, 247.0, 247.0])


def key_background(rgba: np.ndarray) -> np.ndarray:
    arr = rgba.astype(np.float32).copy()
    dist = np.sqrt(((arr[..., :3] - BG) ** 2).sum(axis=2))
    arr[..., 3] = np.clip((dist - 16.0) / 34.0, 0.0, 1.0) * 255.0
    return arr


def trim(arr: np.ndarray, pad: int = 4) -> np.ndarray:
    ys, xs = np.where(arr[..., 3] > 12)
    h, w = arr.shape[:2]
    y0, x0 = max(0, int(ys.min()) - pad), max(0, int(xs.min()) - pad)
    y1, x1 = min(h - 1, int(ys.max()) + pad), min(w - 1, int(xs.max()) + pad)
    return arr[y0 : y1 + 1, x0 : x1 + 1]


def to_light(rgba: np.ndarray) -> np.ndarray:
    arr = rgba.copy()
    r, g, b = arr[..., 0], arr[..., 1], arr[..., 2]
    lum = 0.299 * r + 0.587 * g + 0.114 * b
    blue = (b > r + 20) & (b >= g - 6)
    teal = (~blue) & (g > r + 18) & (g >= b - 28)
    dark = ~(blue | teal)
    out = arr.copy()
    f = np.clip(0.42 + 0.62 * (lum / 150.0), 0.42, 1.05)
    out[..., 0] = np.where(blue, 127 * f, out[..., 0])
    out[..., 1] = np.where(blue, 195 * f, out[..., 1])
    out[..., 2] = np.where(blue, 239 * f, out[..., 2])
    f2 = np.clip(0.5 + 0.55 * (lum / 140.0), 0.5, 1.05)
    out[..., 0] = np.where(teal, 43 * f2, out[..., 0])
    out[..., 1] = np.where(teal, 174 * f2, out[..., 1])
    out[..., 2] = np.where(teal, 133 * f2, out[..., 2])
    f3 = np.clip(0.8 + 0.2 * (lum / 90.0), 0.8, 1.0)
    out[..., 0] = np.where(dark, 247 * f3, out[..., 0])
    out[..., 1] = np.where(dark, 245 * f3, out[..., 1])
    out[..., 2] = np.where(dark, 240 * f3, out[..., 2])
    return out


def save(arr: np.ndarray, path: Path, max_w: int):
    im = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), 'RGBA')
    if im.width > max_w:
        im = im.resize((max_w, round(im.height * max_w / im.width)), Image.LANCZOS)
    im.save(path, optimize=True)
    print(f'{path.relative_to(ROOT)}: {im.width}x{im.height}')


def main():
    keyed = key_background(np.array(Image.open(SRC).convert('RGBA')))
    dark, light = trim(keyed), trim(to_light(keyed))
    save(dark, ROOT / 'public' / 'logo-dark.png', 1200)
    save(light, ROOT / 'public' / 'logo-light.png', 1200)

    h, w = dark.shape[:2]
    mark_dark = trim(dark[: int(h * 0.68), : int(w * 0.335)])
    mark_light = trim(light[: int(h * 0.68), : int(w * 0.335)])
    save(mark_dark, ROOT / 'public' / 'logo-mark.png', 460)
    save(mark_light, ROOT / 'public' / 'logo-mark-light.png', 460)

    mark_im = Image.fromarray(np.clip(mark_dark, 0, 255).astype(np.uint8), 'RGBA')
    tile = Image.new('RGBA', (512, 512), (247, 245, 240, 255))
    mw = 400
    mh = round(mark_im.height * mw / mark_im.width)
    mark_im = mark_im.resize((mw, mh), Image.LANCZOS)
    tile.alpha_composite(mark_im, ((512 - mw) // 2, (512 - mh) // 2))
    tile.save(ROOT / 'public' / 'favicon.png', optimize=True)
    print('public/favicon.png: 512x512')


if __name__ == '__main__':
    main()
