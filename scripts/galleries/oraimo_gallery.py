#!/usr/bin/env python3
"""Official Oraimo gallery photos for the shop's Oraimo listings. Runs on your
own computer, in a visible browser (headless=False).

  pip3 install playwright pillow && python3 -m playwright install chromium
  python3 oraimo_gallery.py            # all models in oraimo-models.json
  python3 oraimo_gallery.py OTW-324    # only some

For each model code: search https://ke.oraimo.com/search?q=<CODE>, open the
result whose page states that model code, take the product gallery images
(largest version, no logos/icons/badges/payment/UI images) and save them to
./oraimo_galleries/<CODE>/<CODE>_1.webp ... Writes gallery_manifest.json
(code -> product page, image files, shop product ids) and unmatched.log.
A page is only accepted if it states the model code (or, for listings without
a code, all of the name's model words), so nothing is matched by guesswork.
"""
import json
import re
import sys
import time
from pathlib import Path
from urllib.parse import quote, urljoin

from playwright.sync_api import sync_playwright

try:
    from PIL import Image
except ImportError:
    Image = None

HERE = Path(__file__).parent
OUT = Path.cwd() / "oraimo_galleries"
MODELS = json.loads((HERE / "oraimo-models.json").read_text())
# Model codes known from the boxes (listings that don't name one).
CODE_OVERRIDES = {"NAME:Oraimo 4-in-1 Blender": "OBL-581A"}
SKIP = re.compile(r"logo|icon|payment|badge|sprite|avatar|flag|banner|placeholder|loading|qr|app-?store|google-?play|social", re.I)
MIN_W = 600
PAUSE_S = 3


def norm(s):
    return re.sub(r"[^a-z0-9]", "", s.lower())


def target(key):
    """(search query, required tokens) for a models-file key."""
    code = CODE_OVERRIDES.get(key) or (None if key.startswith("NAME:") else key)
    if code:
        return code, [norm(code)]
    name = re.sub(r"(?i)^oraimo\s+", "", key[5:])
    words = [w for w in re.findall(r"[A-Za-z0-9-]+", name) if not re.fullmatch(r"(?i)wireless|earbuds|earphones|headphones|neckband|power|bank", w)]
    return name, [norm(w) for w in words]


GALLERY_JS = r"""() => {
  const pick = (img) => {
    const c = [];
    const ss = img.getAttribute('srcset') || img.getAttribute('data-srcset') || '';
    if (ss) { const best = ss.split(',').map(s => s.trim().split(/\s+/)).sort((a, b) => parseFloat(b[1] || 0) - parseFloat(a[1] || 0))[0]; if (best) c.push(best[0]); }
    for (const a of ['data-zoom-image', 'data-zoom', 'data-large', 'data-full', 'data-src', 'src']) { const v = img.getAttribute(a); if (v) c.push(v); }
    const link = img.closest('a'); if (link && /\.(jpe?g|png|webp)(\?|$)/i.test(link.href)) c.unshift(link.href);
    return c.map(u => new URL(u, location.href).href).find(u => /^https?:/.test(u));
  };
  const sel = '[class*="gallery"] img, [class*="swiper"] img, [class*="carousel"] img, [class*="slick"] img, [class*="product-media"] img, [class*="fotorama"] img, [class*="preview"] img, [class*="product-image"] img';
  let imgs = [...document.querySelectorAll(sel)];
  if (!imgs.length) imgs = [...document.querySelectorAll('main img, img')].filter(i => (i.naturalWidth || 0) >= 500);
  return imgs.map(i => ({ url: pick(i), alt: i.alt || '', w: i.naturalWidth || 0 })).filter(x => x.url);
}"""


def main():
    only = set(sys.argv[1:])
    OUT.mkdir(exist_ok=True)
    manifest_path = OUT / "gallery_manifest.json"
    manifest = json.loads(manifest_path.read_text()) if manifest_path.exists() else {}
    unmatched = []
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=False)
        ctx = browser.new_context(viewport={"width": 1366, "height": 900})
        page = ctx.new_page()
        for key, products in MODELS.items():
            query, need = target(key)
            label = CODE_OVERRIDES.get(key) or (key if not key.startswith("NAME:") else re.sub(r"\W+", "-", query).strip("-"))
            if only and label not in only:
                continue
            if label in manifest and manifest[label].get("images"):
                continue
            try:
                page.goto(f"https://ke.oraimo.com/search?q={quote(query)}", wait_until="domcontentloaded", timeout=60000)
                page.wait_for_timeout(4000)
                links = page.eval_on_selector_all("a[href]", "as => as.map(a => [a.getAttribute('href'), (a.innerText || '').trim()])")
                cands = []
                for href, text in links:
                    url = urljoin(page.url, href)
                    if not re.search(r"oraimo\.com/.+", url) or re.search(r"search|cart|account|login|category|/blog|#", url):
                        continue
                    score = sum(t in norm(url + " " + text) for t in need)
                    if score and url not in [c[1] for c in cands]:
                        cands.append((score, url))
                cands.sort(key=lambda c: -c[0])
                found = None
                for _, url in cands[:4]:
                    page.goto(url, wait_until="domcontentloaded", timeout=60000)
                    page.wait_for_timeout(3500)
                    body = norm(page.inner_text("body"))
                    if all(t in body for t in need):
                        found = url
                        break
                if not found:
                    unmatched.append(f"{label}\tno product page stating the model ({len(cands)} candidates)")
                    print("NO MATCH", label)
                    continue
                items, seen = page.evaluate(GALLERY_JS), set()
                folder = OUT / re.sub(r"[^\w\-]", "_", label)
                folder.mkdir(exist_ok=True)
                saved = []
                for it in items:
                    u = it["url"]
                    if u in seen or SKIP.search(u + " " + it["alt"]):
                        continue
                    seen.add(u)
                    r = ctx.request.get(u)
                    ctype = r.headers.get("content-type", "")
                    if not r.ok or not ctype.startswith("image/") or len(r.body()) < 15000:
                        continue
                    ext = {"image/webp": "webp", "image/png": "png", "image/avif": "avif"}.get(ctype.split(";")[0], "jpg")
                    f = folder / f"{label}_{len(saved) + 1}.{ext}"
                    f.write_bytes(r.body())
                    if Image:
                        try:
                            if Image.open(f).size[0] < MIN_W:
                                f.unlink()
                                continue
                        except Exception:
                            f.unlink()
                            continue
                    saved.append(str(f.relative_to(Path.cwd())))
                    if len(saved) >= 8:
                        break
                manifest[label] = {"query": query, "product_url": found, "images": saved,
                                   "shop_products": products, "retrieved": time.strftime("%Y-%m-%d")}
                manifest_path.write_text(json.dumps(manifest, indent=1))
                print(f"{label}: {len(saved)} image(s) from {found}")
                if not saved:
                    unmatched.append(f"{label}\tpage found but no gallery images kept: {found}")
            except Exception as e:
                unmatched.append(f"{label}\terror: {str(e)[:150]}")
                print("ERROR", label, e)
            time.sleep(PAUSE_S)
        browser.close()
    (OUT / "unmatched.log").write_text("\n".join(unmatched) + "\n")
    print(f"Done. Manifest: {manifest_path}. Not matched: {len(unmatched)} (see unmatched.log)")


if __name__ == "__main__":
    main()
