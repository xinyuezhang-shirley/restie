"""Rusty's cushion in matcha green (round 7): the recolored room painted it
orange, and an orange cat asleep on an orange cushion disappears. Finds the
cushion inside the basket (saturated orange, the basket is paler honey) and
turns it matcha, keeping the painting's light and texture. Used by
build-room.py; the source paintings stay untouched."""

import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

BED = dict(cx=170, cy=1082, rx=127, ry=86)
MATCHA_HUE = 78  # degrees


def cushion_mask(day: Image.Image) -> Image.Image:
    hsv = np.asarray(day.convert("HSV")).astype(float)
    h, s = hsv[..., 0] * 360 / 255, hsv[..., 1] / 255
    yy, xx = np.ogrid[: day.height, : day.width]
    inside = ((xx - BED["cx"]) / BED["rx"]) ** 2 + ((yy - BED["cy"]) / BED["ry"]) ** 2 <= 1
    m = inside & (s > 0.62) & (h < 29.5)
    m = ndimage.binary_opening(m, iterations=2)
    lab, n = ndimage.label(m)
    if n:
        sizes = ndimage.sum(m, lab, range(1, n + 1))
        m = lab == (1 + int(np.argmax(sizes)))
    m = ndimage.binary_dilation(ndimage.binary_fill_holes(ndimage.binary_closing(m, iterations=4)), iterations=1)
    return Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.5))


def tint(im: Image.Image, mask: Image.Image) -> Image.Image:
    hsv = np.asarray(im.convert("HSV")).astype(float)
    out = hsv.copy()
    out[..., 0] = MATCHA_HUE * 255 / 360
    out[..., 1] = hsv[..., 1] * 0.34
    out[..., 2] = np.clip(hsv[..., 2] * 0.8, 0, 255)
    green = Image.fromarray(out.astype(np.uint8), "HSV").convert("RGB")
    return Image.composite(green, im, mask)
