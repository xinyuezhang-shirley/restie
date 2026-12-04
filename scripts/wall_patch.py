"""Paint the room painting's own picture frames out of the wall (round 7: the
keepsake frames are square now and drawn by the app, so the painted tall and
wide rectangles would peek out around them). Each frame's box is filled with
the wall around it (a smooth blend of its edges) plus the wall's own paper
texture borrowed from just above. Used by build-room.py."""

import numpy as np
from PIL import Image, ImageFilter

# painted frames on the 941x1672 room (with their shadows), measured on room-day
PAINTED = [(678, 228, 806, 391), (813, 261, 916, 375), (693, 395, 900, 506)]


def _fill(a: np.ndarray, box) -> None:
    x0, y0, x1, y1 = box
    h, w = y1 - y0, x1 - x0
    left, right = a[y0:y1, x0 - 4 : x0 - 1].mean(1), a[y0:y1, x1 + 1 : x1 + 4].mean(1)
    top, bot = a[y0 - 4 : y0 - 1, x0:x1].mean(0), a[y1 + 1 : y1 + 4, x0:x1].mean(0)
    tx = np.linspace(0, 1, w)[None, :, None]
    ty = np.linspace(0, 1, h)[:, None, None]
    horiz = left[:, None, :] * (1 - tx) + right[:, None, :] * tx
    vert = top[None, :, :] * (1 - ty) + bot[None, :, :] * ty
    # trust whichever pair of edges is closer
    wx = np.minimum(tx, 1 - tx) * w
    wy = np.minimum(ty, 1 - ty) * h
    smooth = (horiz * wy + vert * wx) / (wx + wy + 1e-6)
    # paper texture: the wall just above, minus its blur
    src = a[max(0, y0 - h - 8) : y0 - 8, x0:x1]
    if src.shape[0] < h:
        src = np.concatenate([src] * (h // max(1, src.shape[0]) + 1))[:h]
    blur = np.asarray(Image.fromarray(src.astype(np.uint8)).filter(ImageFilter.GaussianBlur(6))).astype(float)
    a[y0:y1, x0:x1] = np.clip(smooth + (src - blur), 0, 255)


def unframe(im: Image.Image) -> Image.Image:
    a = np.asarray(im).astype(float)
    for box in PAINTED:
        _fill(a, box)
    return Image.fromarray(a.astype(np.uint8))
