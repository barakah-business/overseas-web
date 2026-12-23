"""Derive logo variants from the supplied master artwork in public/.

Masters (added 2026-12-23, replacing the previous single lockup master):
  public/logo-master-wordmark.png  "Overseas" wordmark with swoosh O
  public/logo-master-mark.png      swoosh mark only

Both are transparent PNGs with generous padding and some background-removal
fringe. This script cleans low-alpha/dust pixels, trims, and writes:
  public/logo-dark.png        wordmark, colour (paper surfaces)   1200px wide
  public/logo-light.png       wordmark, pale recolour (night)     1200px wide
  public/logo-mark.png        swoosh mark, colour                  600px wide
  public/logo-mark-light.png  swoosh mark, pale                    600px wide
  public/favicon.png          mark on paper tile                   512px

Usage:  PYTHONPATH=<libs> python3 scripts/make-logo-variants.py
        (pip install --target <libs> pillow numpy)
Paths are resolved relative to this script's project root.
"""
from collections import deque
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
WORDMARK_SRC = ROOT / 'public' / 'logo-master-wordmark.png'
MARK_SRC = ROOT / 'public' / 'logo-master-mark.png'


def clean(arr: np.ndarray) -> np.ndarray:
    """Drop near-transparent fringe pixels and tiny isolated dust components."""
    out = arr.copy()
    out[..., 3] = np.where(out[..., 3] < 40, 0, out[..., 3])
    mask = out[..., 3] > 40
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
        if len(xs) >= 300:  # letters/swoosh are large; dust speckles are not
            keep[cid] = True
    out[..., 3] = np.where(keep[labels], out[..., 3], 0)
    return out


def trim(arr: np.ndarray, pad: int = 6) -> np.ndarray:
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
    out = arr.copy()
    f = np.clip(0.42 + 0.62 * (lum / 150.0), 0.42, 1.05)
    out[..., 0] = np.where(blue, 127 * f, out[..., 0])
    out[..., 1] = np.where(blue, 195 * f, out[..., 1])
    out[..., 2] = np.where(blue, 239 * f, out[..., 2])
    f2 = np.clip(0.5 + 0.55 * (lum / 140.0), 0.5, 1.05)
    out[..., 0] = np.where(teal, 43 * f2, out[..., 0])
    out[..., 1] = np.where(teal, 174 * f2, out[..., 1])
    out[..., 2] = np.where(teal, 133 * f2, out[..., 2])
    return out


def save(arr: np.ndarray, path: Path, max_w: int):
    im = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), 'RGBA')
    if im.width > max_w:
        im = im.resize((max_w, round(im.height * max_w / im.width)), Image.LANCZOS)
    im.save(path, optimize=True)
    print(f'{path.relative_to(ROOT)}: {im.width}x{im.height}')


def main():
    wordmark = clean(np.array(Image.open(WORDMARK_SRC).convert('RGBA')))
    mark = clean(np.array(Image.open(MARK_SRC).convert('RGBA')))

    save(trim(wordmark), ROOT / 'public' / 'logo-dark.png', 1200)
    save(trim(to_light(wordmark)), ROOT / 'public' / 'logo-light.png', 1200)
    save(trim(mark), ROOT / 'public' / 'logo-mark.png', 600)
    save(trim(to_light(mark)), ROOT / 'public' / 'logo-mark-light.png', 600)

    mark_im = Image.fromarray(np.clip(trim(mark), 0, 255).astype(np.uint8), 'RGBA')
    tile = Image.new('RGBA', (512, 512), (247, 245, 240, 255))
    scale = min(440 / mark_im.width, 440 / mark_im.height)
    mark_im = mark_im.resize((round(mark_im.width * scale), round(mark_im.height * scale)), Image.LANCZOS)
    tile.alpha_composite(mark_im, ((512 - mark_im.width) // 2, (512 - mark_im.height) // 2))
    tile.save(ROOT / 'public' / 'favicon.png', optimize=True)
    print(f'public/favicon.png: {tile.width}x{tile.height}')


if __name__ == '__main__':
    main()
