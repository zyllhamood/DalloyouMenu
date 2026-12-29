"""
Tray photos (صواني المناسبات) as the website shows them.

The owner uploads plain photos of trays shot on a white background, in any
shape and with uneven margins. ``prepare_tray_photo`` makes them match: the
background is brought to pure white, and the tray is centred in a square with
the same small margin on every side. The storefront then blends that white
into the page, so the photo needs no cutting out.
"""

import io
import uuid

from django.core.files.base import ContentFile
from PIL import Image, ImageChops, ImageOps

MAX_SIDE = 1600
MARGIN = 0.035
# A darker border than this is not a white background, and is left as it is.
WHITE_ENOUGH = 225


def _border_level(channel: Image.Image) -> int:
    """The median brightness along the photo's outer edge, for one channel."""
    w, h = channel.size
    edge = max(1, min(w, h) // 100)
    histogram = [0] * 256
    for box in ((0, 0, w, edge), (0, h - edge, w, h), (0, 0, edge, h), (w - edge, 0, w, h)):
        histogram = [a + b for a, b in zip(histogram, channel.crop(box).histogram())]
    half, seen = sum(histogram) / 2, 0
    for level, count in enumerate(histogram):
        seen += count
        if seen >= half:
            return level
    return 255


def _whiten(image: Image.Image) -> tuple[Image.Image, bool]:
    """Lift an off-white background to pure white. False when it isn't white."""
    channels = image.split()
    levels = [_border_level(c) for c in channels]
    if min(levels) < WHITE_ENOUGH:
        return image, False
    lifted = [
        c.point([min(255, round(v * 255 / level)) for v in range(256)])
        for c, level in zip(channels, levels)
    ]
    return Image.merge('RGB', lifted), True


def _tray_box(image: Image.Image):
    """The bounding box of everything clearly darker than the background."""
    r, g, b = image.split()
    darkest = ImageChops.darker(ImageChops.darker(r, g), b)
    # Shrinking first averages away dust and compression specks.
    scale = max(1, max(image.size) // 500)
    small = darkest.reduce(scale)
    box = small.point(lambda v: 255 if v < WHITE_ENOUGH else 0).getbbox()
    if box is None:
        return None
    return tuple(min(v * scale, limit) for v, limit in zip(box, image.size * 2))


def prepare_tray_photo(upload) -> ContentFile:
    """The uploaded photo as a square WebP with the tray centred on white."""
    upload.seek(0)
    image = ImageOps.exif_transpose(Image.open(upload))
    if image.mode in ('RGBA', 'LA', 'PA') or 'transparency' in image.info:
        image = image.convert('RGBA')
        backdrop = Image.new('RGBA', image.size, (255, 255, 255, 255))
        image = Image.alpha_composite(backdrop, image)
    image = image.convert('RGB')

    image, is_white = _whiten(image)
    box = (_tray_box(image) if is_white else None) or (0, 0, *image.size)
    left, top, right, bottom = box
    margin = MARGIN if is_white else 0
    side = max(1, round(max(right - left, bottom - top) * (1 + 2 * margin)))
    square = Image.new('RGB', (side, side), (255, 255, 255))
    square.paste(image, (side // 2 - (left + right) // 2, side // 2 - (top + bottom) // 2))
    if side > MAX_SIDE:
        square = square.resize((MAX_SIDE, MAX_SIDE), Image.LANCZOS)

    out = io.BytesIO()
    square.save(out, 'WEBP', quality=90, method=4)
    # A name of its own: thumbnails are cached for good by name, so none may repeat.
    return ContentFile(out.getvalue(), name=f'{uuid.uuid4().hex[:12]}.webp')
