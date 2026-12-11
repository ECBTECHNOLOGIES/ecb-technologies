"""Shared image normaliser for the photo-fill work.

Every gallery image is made the same way: flattened on white, trimmed to the
product, centred on a square white canvas with a margin, JPEG quality 88.
The canvas is 1000-1600 px; product pixels are never enlarged.
"""
import io
import urllib.request
from PIL import Image, ImageChops

UA = {"User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36"}
MIN_CANVAS, MAX_CANVAS, MARGIN = 1000, 1600, 0.06


def fetch(url, referer=None):
    h = dict(UA)
    if referer:
        h["Referer"] = referer
    b = urllib.request.urlopen(urllib.request.Request(url, headers=h), timeout=60).read()
    if b[:2] == b"\x1f\x8b":
        import gzip
        b = gzip.decompress(b)
    return b


def flatten(img):
    if img.mode in ("P", "PA"):
        img = img.convert("RGBA")
    if img.mode in ("RGBA", "LA"):
        bg = Image.new("RGB", img.size, (255, 255, 255))
        bg.paste(img, mask=img.convert("RGBA").split()[-1])
        return bg
    return img.convert("RGB")


def trim(img, tol=12):
    bg = Image.new("RGB", img.size, (255, 255, 255))
    diff = ImageChops.difference(img, bg).convert("L").point(lambda p: 255 if p > tol else 0)
    box = diff.getbbox()
    return img.crop(box) if box else img


def square(data_or_img):
    img = data_or_img if isinstance(data_or_img, Image.Image) else Image.open(io.BytesIO(data_or_img))
    img = trim(flatten(img))
    w, h = img.size
    longest = max(w, h)
    canvas = int(min(MAX_CANVAS, max(MIN_CANVAS, longest / (1 - 2 * MARGIN))))
    inner = int(canvas * (1 - 2 * MARGIN))
    if longest > inner:
        s = inner / longest
        img = img.resize((max(1, round(w * s)), max(1, round(h * s))), Image.LANCZOS)
        w, h = img.size
    out = Image.new("RGB", (canvas, canvas), (255, 255, 255))
    out.paste(img, ((canvas - w) // 2, (canvas - h) // 2))
    return out, (longest)


def save(img, path):
    img.save(path, "JPEG", quality=88, optimize=True, progressive=True)
