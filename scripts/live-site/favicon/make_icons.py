# Favicon set for the live shop (served by the speed worker via favicons.js).
#
#   pdftocairo -png -transp -r 600 -singlefile docs/seo/live-site/favicon/src/LOGO_FIX_1.pdf /tmp/logo600
#   pdftocairo -svg docs/seo/live-site/favicon/src/LOGO_FIX_1.pdf /tmp/logo.svg
#   python3 scripts/live-site/favicon/make_icons.py /tmp/logo600.png /tmp/logo.svg docs/seo/live-site/favicon
#   python3 scripts/live-site/favicon/build_favicons_js.py docs/seo/live-site/favicon docs/seo/live-site/favicons.js
#
# favicon.ico (16-256) and favicon-16/32/48/96.png and favicon.svg: the red ECB
# mark only, edge to edge (the tagline is unreadable below ~96 px).
# apple-touch-icon (180), 192 and 512: the full logo with the tagline.
import sys, re
import numpy as np
from PIL import Image, ImageFilter
src, svg_in, out = sys.argv[1], sys.argv[2], sys.argv[3]
im = Image.open(src).convert("RGBA")
a = np.array(im)[:, :, 3]
rows = (a > 0).any(1)
runs, s = [], None
for i, v in enumerate(rows):
    if v and s is None: s = i
    if not v and s is not None: runs.append((s, i - 1)); s = None
if s is not None: runs.append((s, len(rows) - 1))
(ey0, ey1), (ty0, ty1) = runs[0], runs[-1]
def colbox(y0, y1):
    c = np.where((a[y0:y1 + 1] > 0).any(0))[0]; return c.min(), c.max()
ex0, ex1 = colbox(ey0, ey1)
fx0, fx1 = colbox(ey0, ty1)
mark = im.crop((ex0, ey0, ex1 + 1, ey1 + 1))
full = im.crop((fx0, ey0, fx1 + 1, ty1 + 1))
print("mark", mark.size, "full", full.size)

def square(art, size, pad):
    # art scaled to fit inside size with `pad` fraction of the side on each edge, on white
    inner = size * (1 - 2 * pad)
    w, h = art.size
    k = inner / max(w, h)
    nw, nh = max(1, round(w * k)), max(1, round(h * k))
    # downscale in steps for quality
    small = art.resize((nw, nh), Image.LANCZOS, reducing_gap=3.0)
    bg = Image.new("RGBA", (size, size), (255, 255, 255, 255))
    bg.alpha_composite(small, ((size - nw) // 2, (size - nh) // 2))
    return bg.convert("RGB")

# Small sizes: the ECB mark only, nearly edge to edge (the tagline is unreadable below ~96 px).
def mark_icon(size):
    pad = 1.0 / size if size <= 48 else 0.04
    return square(mark, size, pad)
def full_icon(size):
    return square(full, size, 0.04)

ico_sizes = [16, 24, 32, 48, 64, 96, 128, 256]
# ICO entries must be RGBA PNGs (32-bit), or Next.js and some readers reject the file.
ico_imgs = [mark_icon(s).convert("RGBA") for s in ico_sizes]
ico_imgs[-1].save(f"{out}/favicon.ico", format="ICO", sizes=[(s, s) for s in ico_sizes], append_images=ico_imgs[:-1])
for s in (16, 32, 48, 96):
    mark_icon(s).save(f"{out}/favicon-{s}.png", optimize=True)
full_icon(180).save(f"{out}/favicon-180.png", optimize=True)
full_icon(192).save(f"{out}/favicon-192.png", optimize=True)
full_icon(512).save(f"{out}/favicon-512.png", optimize=True)
mark_icon(512).save(f"{out}/src/ecb-mark-512.png", optimize=True)

# SVG: keep only the red ECB path, square white viewBox around it.
svg = open(svg_in).read()
paths = re.findall(r"<path [^>]*/>", svg, re.S)
red = [p for p in paths if 'fill="rgb(100%, 0%, 0%)"' in p]
assert len(red) == 1
d = re.search(r' d="([^"]+)"', red[0]).group(1)
nums = [float(n) for n in re.findall(r"-?\d+\.?\d*", d)]
xs, ys = nums[0::2], nums[1::2]
x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys)
side = (x1 - x0) / (1 - 2 * 0.04)
cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
vb = f"{cx - side/2:.2f} {cy - side/2:.2f} {side:.2f} {side:.2f}"
dd = re.sub(r"(\d+\.\d{2})\d+", r"\1", d)
out_svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}">'
           f'<rect x="{cx - side/2:.2f}" y="{cy - side/2:.2f}" width="{side:.2f}" height="{side:.2f}" fill="#fff"/>'
           f'<path fill="#f00" d="{dd}"/></svg>\n')
open(f"{out}/favicon.svg", "w").write(out_svg)
print("svg bytes", len(out_svg), "bbox", x0, y0, x1, y1)
