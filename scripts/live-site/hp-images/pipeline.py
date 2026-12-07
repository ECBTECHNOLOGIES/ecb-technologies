#!/usr/bin/env python3
"""Official HP product images for ecbtechkenya.com.

Steps (run in order; see README.md):
  audit   catalogue.json      -> data/audit.json   HP products and their image status
  fetch   [--all] [--refresh] -> data/manifest.json, data/upload-plan.json
          HP Catalog Service API -> verify SKU/model -> download -> JPEG master + WebP + AVIF
  upload  (node upload.js upload data/upload-plan.json)   images into the shop
  alts    -> docs/seo/live-site/hp-image-alts.js + placeholders update
  report  -> data/report.md

Rules enforced here:
- An image is only attached to a product when the SKU is known (sku-map.json
  or an exact HP product number in the listing) AND HP's response names that
  SKU AND HP's product name matches the listing's model family. Anything else
  is recorded as "unverified" and never uploaded.
- Images are downloaded only from HP hosts named in HP's response.
- No scraping, no AI-generated images: products without official images keep
  the shop's branded placeholder and are listed in the report.
"""
import argparse
import hashlib
import html
import io
import json
import re
import sys
import time
from pathlib import Path
from urllib.parse import urlparse

import requests
from PIL import Image

from hermes import Hermes, HermesNotConfigured

HERE = Path(__file__).parent
DATA = HERE / "data"
SITE = "https://www.ecbtechkenya.com"
REPO = HERE.parents[2]
PLACEHOLDERS_JS = REPO / "docs/seo/live-site/placeholders.js"
ALTS_JS = REPO / "docs/seo/live-site/hp-image-alts.js"
SKU_MAP = HERE / "sku-map.json"
UA = {"User-Agent": "ECB-Technologies-HP-content/1.0"}

HP_NAME = re.compile(
    r"^\W*hp\b|\bhp\s|hewlett|\bomen\b|victus|elitebook|probook|elitedesk|prodesk|elite mini|eliteone|proone|zbook|"
    r"omnibook|envy|pavilion|spectre|laserjet|deskjet|officejet|scanjet|smart tank|designjet",
    re.I,
)
NOT_HP_PRODUCT = re.compile(r"ink cartridge|toner|compatible with hp", re.I)
# HP product numbers ("SKUs"): 7 characters ending in a region code, optional
# localisation suffix, e.g. 8C2J4UA, A1VH8EA#ABU.
SKU_RE = re.compile(
    r"\b(?=[0-9A-Z]*\d)(?=[0-9A-Z]*[A-Z])[0-9A-Z]{5}(?:UA|UT|EA|ET|PA|PT|AV|UC|EC|AA|LA|AT|ES|UW)(?:#[A-Z0-9]{3})?\b"
)
SERIES = [
    "elitebook", "probook", "elitedesk", "prodesk", "elite mini", "eliteone", "proone", "zbook", "omnibook",
    "victus", "omen", "envy", "pavilion", "spectre", "chromebook", "laserjet", "deskjet", "officejet",
    "scanjet", "smart tank", "designjet",
]
HP_IMAGE_HOSTS = ("hp.com", "www8-hp.com", "hpcloud.hp.com", "hp-content.com", "hpcontent.com")
SKIP_ASSET = re.compile(r"logo|icon|badge|energy|label|banner|swatch|sprite|placeholder|thumbnail_?\d{2}\b", re.I)
VIEW_ORDER = ["front", "center", "left", "right", "rear", "back", "top", "bottom", "detail", "ports", "open", "lifestyle"]


def load_json(p, default):
    p = Path(p)
    return json.loads(p.read_text()) if p.exists() else default


def save_json(p, obj):
    Path(p).parent.mkdir(parents=True, exist_ok=True)
    Path(p).write_text(json.dumps(obj, indent=1, ensure_ascii=False) + "\n")


def placeholder_ids():
    s = PLACEHOLDERS_JS.read_text()
    return set(int(x) for x in re.findall(r"\d+", s.split("Set([", 1)[1].split("]", 1)[0]))


def clean(s):
    s = html.unescape(re.sub(r"<[^>]+>", " ", s or ""))
    return re.sub(r"\s+", " ", s).strip()


def listing_name(row):
    # The admin list appends "ID: 0000xxxx SKU: ..." to the name.
    return re.sub(r"\s*ID:\s*\d+.*$", "", clean(row.get("name", ""))).strip()


# ---------------------------------------------------------------- audit
def page_images(slug):
    r = requests.get(f"{SITE}/item/{slug}", headers=UA, timeout=40)
    if r.status_code != 200:
        return None, []
    thumbs = re.findall(r'class="ecb-pd-thumb[^"]*"\s+data-src="([^"]+)"', r.text)
    # data-o holds the original when the worker rewrote data-src.
    origs = re.findall(r'class="ecb-pd-thumb[^"]*"[^>]*?data-o="([^"]+)"', r.text)
    return r.text, origs or thumbs


def image_size(url):
    try:
        b = requests.get(url, headers=UA, timeout=40).content
        return Image.open(io.BytesIO(b)).size
    except Exception:
        return None


def cmd_audit(args):
    rows = load_json(args.catalogue, [])
    ph = placeholder_ids()
    out = []
    for row in rows:
        if "selected>Activated" not in (row.get("status") or ""):
            continue
        name = listing_name(row)
        if not HP_NAME.search(name) or NOT_HP_PRODUCT.search(name):
            continue
        rec = {"id": int(row["id"]), "name": name, "slug": row["slug"], "category_id": row.get("cat")}
        text = name + " " + clean(row.get("details"))
        rec["skus_in_listing"] = sorted(set(SKU_RE.findall(text.upper())))
        if rec["id"] in ph:
            rec.update(images=0, status="placeholder")
        else:
            _, imgs = page_images(row["slug"])
            size = image_size(imgs[0]) if imgs else None
            rec.update(images=len(imgs), main_px=size)
            if not imgs:
                rec["status"] = "no image"
            elif not size or min(size) < 500:
                rec["status"] = "low resolution"
            elif len(imgs) < 2:
                rec["status"] = "single photo"
            else:
                rec["status"] = "ok"
        out.append(rec)
        print(f"{rec['id']:>5} {rec['status']:<15} {name[:70]}", flush=True)
    save_json(DATA / "audit.json", {"generated": now(), "products": out})
    print(f"{len(out)} HP products; written {DATA / 'audit.json'}")


def now():
    return time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())


# ---------------------------------------------------------------- fetch
def walk(o, path=()):
    if isinstance(o, dict):
        yield path, o
        for k, v in o.items():
            yield from walk(v, path + (k,))
    elif isinstance(o, list):
        for i, v in enumerate(o):
            yield from walk(v, path + (i,))


def norm_sku(s):
    return re.sub(r"#.*$", "", str(s or "")).strip().upper()


def response_identity(resp):
    """Every SKU-like and name-like value in HP's response."""
    skus, names = set(), set()
    for _, d in walk(resp):
        for k, v in d.items():
            if not isinstance(v, (str, int)):
                continue
            kl = k.lower()
            if kl in ("sku", "productnumber", "partnumber", "product_number", "skunumber", "productsku"):
                skus.add(norm_sku(v))
            if kl in ("productname", "name", "title", "prodname", "productdescription", "shortdescription"):
                names.add(clean(str(v)))
    return skus, names


def family_tokens(name):
    n = name.lower()
    series = next((s for s in SERIES if s in n), None)
    nums = re.findall(r"\b(g\d{1,2}|\d{2,4}[a-z]?|\d{2}-[a-z]{2}\d{4}[a-z]{2})\b", n)
    # model numbers that sit right after the series word (e.g. "840 g11", "800 g6")
    model = []
    if series:
        tail = n.split(series, 1)[1]
        model = re.findall(r"\b(g\d{1,2}|\d{2,4})\b", tail)[:2]
    return series, model, nums


def verify(listing, sku, resp):
    skus, names = response_identity(resp)
    if norm_sku(sku) not in skus:
        return False, f"HP response does not name SKU {sku} (got {sorted(skus)[:5]})"
    series, model, _ = family_tokens(listing)
    hp_names = " | ".join(sorted(names)).lower()
    if series and series not in hp_names:
        return False, f"HP product name does not mention '{series}': {hp_names[:120]}"
    missing = [m for m in model if not re.search(rf"\b{re.escape(m)}\b", hp_names)]
    if missing:
        return False, f"HP product name lacks model token(s) {missing}: {hp_names[:120]}"
    return True, (sorted(names) or [""])[0]


def extract_images(resp):
    """Image assets from HP's response, generic over its JSON layout: any object
    holding an image URL, with whatever view/size metadata sits beside it."""
    found = {}
    for path, d in walk(resp):
        url = None
        for k, v in d.items():
            if isinstance(v, str) and re.match(r"https?://", v) and (
                re.search(r"\.(jpe?g|png|webp|tiff?)(\?|$)", v, re.I) or "image" in k.lower() or k.lower() in ("url", "href", "imageurl", "src")
            ):
                url = v
                break
        if not url:
            continue
        host = urlparse(url).hostname or ""
        if not host.endswith(HP_IMAGE_HOSTS):
            continue
        meta = {k: v for k, v in d.items() if isinstance(v, (str, int, float)) and v != url}
        text = " ".join(str(v) for v in meta.values()) + " " + url + " " + " ".join(map(str, path))
        if SKIP_ASSET.search(text) and not re.search(r"product ?image|productimage", text, re.I):
            continue
        view = next((v for v in VIEW_ORDER if re.search(rf"\b{v}", text, re.I)), "product")
        if view == "center":
            view = "front"
        if view == "back":
            view = "rear"
        width = 0
        for k in ("pixelWidth", "width", "imageWidth", "pixel_width"):
            try:
                width = max(width, int(str(meta.get(k, 0)).split()[0]))
            except ValueError:
                pass
        found.setdefault(url, {"url": url, "view": view, "width": width, "meta": meta})
    # keep the largest file per (view, original filename stem)
    best = {}
    for im in found.values():
        stem = re.sub(r"[_-]?\d{2,4}x\d{2,4}|[_-](small|medium|large|thumb|hi|lo)\b", "", Path(urlparse(im["url"]).path).stem, flags=re.I)
        key = (im["view"], stem.lower())
        if key not in best or im["width"] > best[key]["width"]:
            best[key] = im
    return sorted(best.values(), key=lambda i: (VIEW_ORDER.index(i["view"]) if i["view"] in VIEW_ORDER else 99, -i["width"]))


def alt_text(listing, view):
    base = re.split(r"[,|(]", listing)[0].strip()
    base = re.sub(r"\s+", " ", base)
    v = {"front": "front view", "left": "left side view", "right": "right side view", "rear": "rear view",
         "top": "top view", "bottom": "underside view", "detail": "close-up", "ports": "ports",
         "open": "open view", "lifestyle": "in use", "product": "product photo"}[view]
    return f"{base} – {v} (official HP image)"


def process(b, out_base):
    im = Image.open(io.BytesIO(b))
    im.load()
    if im.mode in ("RGBA", "LA", "P"):
        im = im.convert("RGBA")
        bg = Image.new("RGB", im.size, (255, 255, 255))
        bg.paste(im, mask=im.split()[-1])
        im = bg
    else:
        im = im.convert("RGB")
    w, h = im.size
    if min(w, h) < 400:
        raise ValueError(f"too small ({w}x{h})")
    master = im.copy()
    master.thumbnail((2000, 2000), Image.LANCZOS)
    out_base.parent.mkdir(parents=True, exist_ok=True)
    master.save(out_base.with_suffix(".jpg"), "JPEG", quality=90, optimize=True, progressive=True)
    web = im.copy()
    web.thumbnail((1600, 1600), Image.LANCZOS)
    web.save(out_base.with_suffix(".webp"), "WEBP", quality=82, method=6)
    web.save(out_base.with_suffix(".avif"), "AVIF", quality=60)
    return {"px": [w, h], "master_px": list(master.size)}


def resolve_sku(rec, skumap):
    m = skumap.get(str(rec["id"]))
    if m and m.get("sku"):
        return m["sku"].strip().upper(), "sku-map.json" + (f" ({m.get('source')})" if m.get("source") else "")
    if len(rec.get("skus_in_listing", [])) == 1:
        return rec["skus_in_listing"][0], "listing text"
    return None, None


def cmd_fetch(args):
    audit = load_json(DATA / "audit.json", None)
    if not audit:
        sys.exit("Run the audit step first.")
    skumap = load_json(SKU_MAP, {})
    manifest = load_json(DATA / "manifest.json", {"products": {}})
    hermes = Hermes()
    plan = []
    todo = [p for p in audit["products"] if args.all or p["status"] != "ok"]
    if args.only:
        keep = set(args.only.split(","))
        todo = [p for p in todo if str(p["id"]) in keep]
    for rec in todo:
        pid = str(rec["id"])
        entry = {"id": rec["id"], "name": rec["name"], "slug": rec["slug"], "audit_status": rec["status"], "checked": now()}
        sku, sku_src = resolve_sku(rec, skumap)
        if not sku:
            entry.update(result="no-sku", note="No HP product number known: add it to sku-map.json (label under the device / on the box).")
            manifest["products"][pid] = {**manifest["products"].get(pid, {}), **entry}
            print(f"{pid:>5} no-sku        {rec['name'][:60]}")
            continue
        entry.update(sku=sku, sku_source=sku_src)
        try:
            resp, meta = hermes.content(sku, refresh=args.refresh)
        except HermesNotConfigured:
            entry.update(result="awaiting-api-access", note="SKU known; HP Catalog Service API access not set up yet.")
            manifest["products"][pid] = entry
            print(f"{pid:>5} awaiting-api  {sku}  {rec['name'][:50]}")
            continue
        except PermissionError as e:
            sys.exit(str(e))
        except Exception as e:
            entry.update(result="api-error", note=str(e)[:300])
            manifest["products"][pid] = entry
            print(f"{pid:>5} api-error     {e}")
            continue
        entry["api"] = meta
        ok, why = verify(rec["name"], sku, resp)
        if not ok:
            entry.update(result="unverified", note=why)
            manifest["products"][pid] = entry
            print(f"{pid:>5} unverified    {why[:90]}")
            continue
        entry["hp_product_name"] = why
        images = extract_images(resp)[: args.max_images]
        if not images:
            entry.update(result="no-images", note="HP's response for this SKU lists no product images.")
            manifest["products"][pid] = entry
            print(f"{pid:>5} no-images     {sku}")
            continue
        saved, seen = [], set()
        for n, im in enumerate(images, 1):
            try:
                r = requests.get(im["url"], headers=UA, timeout=60)
                r.raise_for_status()
                if len(r.content) > 25_000_000:
                    raise ValueError("file over 25 MB")
                digest = hashlib.sha256(r.content).hexdigest()
                if digest in seen:
                    continue
                seen.add(digest)
                base = DATA / "images" / pid / f"{n:02d}-{im['view']}"
                info = process(r.content, base)
                saved.append({
                    "view": im["view"], "source_url": im["url"], "sha256": digest, "retrieved": now(),
                    "alt": alt_text(rec["name"], im["view"]), "hp_metadata": im["meta"], **info,
                    "files": {ext: str(base.with_suffix("." + ext).relative_to(HERE)) for ext in ("jpg", "webp", "avif")},
                })
            except Exception as e:
                saved.append({"view": im["view"], "source_url": im["url"], "error": str(e)[:200]})
        good = [s for s in saved if "error" not in s]
        entry.update(
            result="retrieved" if good else "download-failed",
            images=saved,
            attribution="Official HP product image, HP Catalog Service API (HP Inc.). Used to promote and sell HP products, per HP's partner terms.",
            permission="HP Catalog Service API partner access (requestor: set in HP_HERMES_REQUESTOR)",
        )
        manifest["products"][pid] = entry
        print(f"{pid:>5} {entry['result']:<13} {len(good)} image(s)  {sku}  {rec['name'][:50]}")
        if good:
            replace_main = rec["status"] in ("placeholder", "no image", "low resolution")
            plan.append({
                "id": rec["id"], "slug": rec["slug"],
                "main": str((HERE / good[0]["files"]["jpg"])) if replace_main else None,
                "gallery": [str(HERE / g["files"]["jpg"]) for g in (good[1:] if replace_main else good)][:8],
                "alts": [g["alt"] for g in good],
            })
    manifest["updated"] = now()
    save_json(DATA / "manifest.json", manifest)
    save_json(DATA / "upload-plan.json", plan)
    print(f"Manifest: {DATA / 'manifest.json'}; upload plan: {len(plan)} product(s).")


# ---------------------------------------------------------------- alts
def cmd_alts(args):
    """After upload: map the shop's file names to the alt text, and take the
    products off the placeholder list."""
    manifest = load_json(DATA / "manifest.json", {"products": {}})
    plan = {str(p["id"]): p for p in load_json(DATA / "upload-plan.json", [])}
    uploaded = load_json(DATA / "upload-log.json", {})
    alts = {}
    done_ids = set()
    for pid, p in plan.items():
        if not uploaded.get(pid, {}).get("ok"):
            continue
        _, imgs = page_images(p["slug"])
        paths = [urlparse(u).path for u in imgs]
        ours = paths if p["main"] else paths[len(paths) - len(p["gallery"]):]
        for path, alt in zip(ours, p["alts"]):
            alts[path] = alt
        manifest["products"][pid]["shop_paths"] = ours
        done_ids.add(int(pid))
    old = {}
    if ALTS_JS.exists():
        m = re.search(r"HP_IMAGE_ALTS = (\{.*\});", ALTS_JS.read_text(), re.S)
        old = json.loads(m.group(1)) if m else {}
    old.update(alts)
    head = ALTS_JS.read_text().split("export const HP_IMAGE_ALTS")[0] if ALTS_JS.exists() else ""
    ALTS_JS.write_text(head + "export const HP_IMAGE_ALTS = " + json.dumps(old, ensure_ascii=False, indent=0) + ";\n")
    s = PLACEHOLDERS_JS.read_text()
    ids = [int(x) for x in re.findall(r"\d+", s.split("Set([", 1)[1].split("]", 1)[0])]
    keep = [i for i in ids if i not in done_ids or not plan[str(i)]["main"]]
    s = re.sub(r"Set\(\[[^\]]*\]\)", "Set([" + ", ".join(map(str, keep)) + "])", s, count=1)
    PLACEHOLDERS_JS.write_text(s)
    save_json(DATA / "manifest.json", manifest)
    print(f"{len(alts)} alt texts; {len(ids) - len(keep)} product(s) off the placeholder list. Deploy the speed worker next.")


# ---------------------------------------------------------------- report
def cmd_report(args):
    audit = load_json(DATA / "audit.json", {"products": []})
    manifest = load_json(DATA / "manifest.json", {"products": {}})
    P = audit["products"]
    from collections import Counter
    st = Counter(p["status"] for p in P)
    res = Counter(m.get("result", "not attempted") for m in manifest["products"].values())
    imgs = sum(len([i for i in m.get("images", []) if "error" not in i]) for m in manifest["products"].values())
    L = [f"# HP product images: report ({now()[:10]})", "",
         f"- HP products identified (active listings): **{len(P)}**"]
    L += [f"  - {k}: {v}" for k, v in st.most_common()]
    L += [f"- Official HP images retrieved: **{imgs}** for {res.get('retrieved', 0)} product(s)", "",
          "## Results by product", "", "| ID | Product | Image status | SKU | Result | Note |", "|---|---|---|---|---|---|"]
    for p in P:
        m = manifest["products"].get(str(p["id"]), {})
        if p["status"] == "ok" and not m:
            continue
        L.append(f"| {p['id']} | {p['name'][:70]} | {p['status']} | {m.get('sku', '')} | {m.get('result', 'not attempted')} | {str(m.get('note', '')).replace('|', '/')[:120]} |")
    unv = [m for m in manifest["products"].values() if m.get("result") == "unverified"]
    L += ["", "## Could not be verified (not uploaded)", ""] + ([f"- {m['id']} {m['name']}: {m['note']}" for m in unv] or ["- none"])
    (DATA / "report.md").write_text("\n".join(L) + "\n")
    print(f"Written {DATA / 'report.md'}")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    a = sub.add_parser("audit"); a.add_argument("catalogue", help="admin product dump (node upload.js dump)"); a.set_defaults(f=cmd_audit)
    f = sub.add_parser("fetch"); f.add_argument("--all", action="store_true", help="also products that already have good photos")
    f.add_argument("--refresh", action="store_true", help="ignore the 30-day API cache")
    f.add_argument("--only", help="comma-separated product ids"); f.add_argument("--max-images", type=int, default=8); f.set_defaults(f=cmd_fetch)
    sub.add_parser("alts").set_defaults(f=cmd_alts)
    sub.add_parser("report").set_defaults(f=cmd_report)
    args = ap.parse_args()
    args.f(args)


if __name__ == "__main__":
    main()
