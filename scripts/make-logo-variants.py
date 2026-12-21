"""Derive logo variants from public/image.png (supplied master artwork).

Keys out the opaque off-white background, trims, and writes:
  public/logo-dark.png        colour lockup (paper surfaces)   1200px wide
  public/logo-light.png       pale recolour (night surfaces)   1200px wide
  public/logo-mark.png        swoosh-O crop, colour            600px wide
  public/logo-mark-light.png  swoosh-O crop, pale              600px wide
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


def swoosh_only(arr: np.ndarray) -> np.ndarray:
    """Keep only connected components in the swoosh zone (centroid x < 33% of
    width, y < 62% of height) — separates the O from the following 'v', which
    overlaps it in x-projection and defeats a rectangular crop."""
    from collections import deque

    mask = arr[..., 3] > 40
    h, w = mask.shape
    labels = np.zeros((h, w), dtype=np.int32)
    current = 0
    for sy in range(h):
        row = mask[sy]
        for sx in range(w):
            if not row[sx] or labels[sy, sx]:
                continue
            current += 1
            queue = deque([(sy, sx)])
            labels[sy, sx] = current
            while queue:
                y, x = queue.popleft()
                for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    ny, nx = y + dy, x + dx
                    if 0 <= ny < h and 0 <= nx < w and mask[ny, nx] and not labels[ny, nx]:
                        labels[ny, nx] = current
                        queue.append((ny, nx))
    keep = np.zeros(h * w, dtype=bool)
    for cid in range(1, current + 1):
        ys, xs = np.where(labels == cid)
        if len(xs) < 80:  # ignore dust
            continue
        if xs.mean() < w * 0.33 and ys.mean() < h * 0.62:
            keep[cid] = True
    keep_mask = keep[labels]
    # Dilate by 1px so anti-aliased fringe pixels survive.
    dil = keep_mask.copy()
    dil[1:, :] |= keep_mask[:-1, :]
    dil[:-1, :] |= keep_mask[1:, :]
    dil[:, 1:] |= keep_mask[:, :-1]
    dil[:, :-1] |= keep_mask[:, 1:]
    out = arr.copy()
    out[..., 3] = np.where(dil, out[..., 3], 0)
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

    def clip_v_zone(arr: np.ndarray) -> np.ndarray:
        # The 'v' touches the swoosh (one connected component) and overlaps it
        # in x-projection. The v stem is blue while the swoosh band it crosses
        # is teal, so mask only blue-dominant pixels in the v zone
        # (x > 29% of width, y > 32% of height) — teal stays intact.
        out = arr.copy()
        h, w = out.shape[:2]
        r, g, b = out[..., 0].astype(int), out[..., 1].astype(int), out[..., 2].astype(int)
        blue = (b > r + 30) & (b > g + 10)
        zone = np.zeros((h, w), dtype=bool)
        zone[int(h * 0.32) :, int(w * 0.29) :] = True
        out[..., 3] = np.where(zone & blue, 0, out[..., 3])
        return out

    mark_dark = trim(clip_v_zone(swoosh_only(dark)))
    mark_light = trim(clip_v_zone(swoosh_only(light)))
    save(mark_dark, ROOT / 'public' / 'logo-mark.png', 600)
    save(mark_light, ROOT / 'public' / 'logo-mark-light.png', 600)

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
