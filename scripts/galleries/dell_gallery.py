#!/usr/bin/env python3
"""Official Dell gallery photos via Icecat, one gallery per chassis. Runs on
your own computer, in a visible browser (headless=False): Icecat shows a
short browser check; if it asks you anything, answer it in the window.

  pip3 install playwright pillow && python3 -m playwright install chromium
  python3 dell_gallery.py                        # every key in dell-models.json
  python3 dell_gallery.py "Dell Latitude 7390"   # only some

dell-models.json groups the shop's Dell listings by lookup key: series + model
number + form factor (e.g. "Dell Latitude 7390 2-in-1", "Dell Optiplex 7090
Micro"), ignoring CPU/RAM/SSD so identical chassis share one gallery;
accessories and monitors use their exact model code (e.g. "Dell MS116").

For each key: search https://icecat.biz/en/search?keyword=<key>, open the first
Dell result whose title states the series AND the model number (and "2-in-1"
exactly when the key has it), and download that product's gallery photos
from images.icecat.biz at full size. Photos narrower than 800 px, logos,
energy labels and badges are dropped. Writes ./dell_galleries/<slug>/,
dell_gallery_manifest.json (each shop product id -> folder) and
unmatched.log. Icecat images are the manufacturer's own photos, licensed for
use by online shops.
"""
import json
import re
import sys
import time
from pathlib import Path
from urllib.parse import quote, urljoin

from playwright.sync_api import sync_playwright
from PIL import Image

HERE = Path(__file__).parent
OUT = Path.cwd() / "dell_galleries"
MODELS = json.loads((HERE / "dell-models.json").read_text())
SKIP = re.compile(r"logo|energy|label|badge|icon|sticker|certif|award|thumb", re.I)
MIN_W = 800
PAUSE_S = 4


def slug(s):
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")


def tokens(key):
    k = key.lower().replace("optiplex", "optiplex")
    parts = k.split()
    series = next((p for p in parts[1:] if not re.search(r"\d", p)), None)
    number = next((p for p in parts if re.fullmatch(r"e?\d{4}|[a-z]{1,3}\d{3,4}[a-z]{0,3}|[a-z]{2}\d{5}", p)), None)
    return series, number, "2-in-1" in k, "micro" in k, "all-in-one" in k


def title_ok(key, title):
    t = title.lower().replace("2in1", "2-in-1").replace("2 in 1", "2-in-1")
    series, number, two, micro, aio = tokens(key)
    if "dell" not in t or (series and series not in t) or (number and not re.search(rf"\b{re.escape(number)}\b", t)):
        return False
    if two != ("2-in-1" in t):
        return False
    if micro and "micro" not in t and "mff" not in t:
        return False
    if aio and not re.search(r"all-in-one|aio", t):
        return False
    return True


def wait_for_results(page, timeout_s=90):
    for _ in range(timeout_s):
        if page.query_selector("a[href*='/p/dell']"):
            return True
        page.wait_for_timeout(1000)
    return False


def main():
    only = set(sys.argv[1:])
    OUT.mkdir(exist_ok=True)
    mpath = OUT / "dell_gallery_manifest.json"
    manifest = json.loads(mpath.read_text()) if mpath.exists() else {"galleries": {}, "products": {}}
    unmatched = []
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=False)
        ctx = browser.new_context(viewport={"width": 1366, "height": 900})
        page = ctx.new_page()
        for key, group in MODELS.items():
            if only and key not in only:
                continue
            folder_name = slug(key)
            if manifest["galleries"].get(folder_name, {}).get("images"):
                continue
            try:
                page.goto(f"https://icecat.biz/en/search?keyword={quote(key)}", wait_until="domcontentloaded", timeout=90000)
                if not wait_for_results(page):
                    unmatched.append(f"{key}\tno Dell results (or the browser check was not passed)")
                    print("NO RESULTS", key)
                    continue
                links = page.eval_on_selector_all("a[href*='/p/dell']", "as => as.map(a => [a.href, (a.innerText || a.title || '').trim()])")
                seen, found = set(), None
                for href, text in links[:12]:
                    url = urljoin(page.url, href)
                    if url in seen:
                        continue
                    seen.add(url)
                    if text and not title_ok(key, text):
                        continue
                    page.goto(url, wait_until="domcontentloaded", timeout=90000)
                    page.wait_for_timeout(3000)
                    h1 = (page.inner_text("h1") if page.query_selector("h1") else "") or page.title()
                    if title_ok(key, h1):
                        found = (url, h1.strip())
                        break
                if not found:
                    unmatched.append(f"{key}\tno Icecat product whose title states the model")
                    print("NO MATCH", key)
                    continue
                urls = page.evaluate("""() => [...document.querySelectorAll('img, a[href]')]
                    .map(e => [e.currentSrc || e.src || e.href || '', e.alt || e.title || ''])
                    .filter(([u]) => /images\\.icecat\\.biz\\/img\\/(gallery|norm)/.test(u))""")
                folder = OUT / folder_name
                folder.mkdir(exist_ok=True)
                saved, done = [], set()
                for u, alt in urls:
                    full = re.sub(r"/img/gallery_(mediums|thumbs|lows|raw)/", "/img/gallery/", u.split("?")[0])
                    full = re.sub(r"_(medium|thumb|low)(\.\w+)$", r"\2", full)
                    if full in done or SKIP.search(full + " " + alt):
                        continue
                    done.add(full)
                    r = ctx.request.get(full)
                    if not r.ok or not r.headers.get("content-type", "").startswith("image/"):
                        continue
                    f = folder / f"{folder_name}_{len(saved) + 1}.jpg"
                    f.write_bytes(r.body())
                    try:
                        w, h = Image.open(f).size
                    except Exception:
                        f.unlink()
                        continue
                    if w < MIN_W:
                        f.unlink()
                        continue
                    saved.append({"file": str(f.relative_to(Path.cwd())), "source_url": full, "px": [w, h], "alt": alt})
                    if len(saved) >= 10:
                        break
                manifest["galleries"][folder_name] = {"lookup_key": key, "icecat_url": found[0], "icecat_title": found[1],
                                                       "images": saved, "retrieved": time.strftime("%Y-%m-%d"), "type": group["type"]}
                for prod in group["products"]:
                    manifest["products"][str(prod["id"])] = {"name": prod["name"], "gallery": folder_name}
                mpath.write_text(json.dumps(manifest, indent=1))
                print(f"{key}: {len(saved)} image(s) from {found[1][:60]}")
                if not saved:
                    unmatched.append(f"{key}\tproduct found but no photos of 800 px+: {found[0]}")
            except Exception as e:
                unmatched.append(f"{key}\terror: {str(e)[:150]}")
                print("ERROR", key, e)
            time.sleep(PAUSE_S)
        browser.close()
    (OUT / "unmatched.log").write_text("\n".join(unmatched) + "\n")
    print(f"Done. Manifest: {mpath}. Not matched: {len(unmatched)} (see unmatched.log)")


if __name__ == "__main__":
    main()
