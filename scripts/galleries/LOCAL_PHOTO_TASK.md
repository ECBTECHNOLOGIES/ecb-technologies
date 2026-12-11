# Collect official product photos (run on the owner's Mac)

## Round 2 (11 Dec 2026): every product needs 4 photos of 800 px+

The owner's rule: **every product has at least 4 photos, each at least
800 px on its short side**. `image-gaps.tsv` lists the 651 products that
fall short (id, name, slug, photos now, photos of 800 px+, photos needed,
sizes of the small ones), 1,769 photos in all. Work through it brand by
brand (HP 195, Lenovo 108, Dell 58, Samsung 40, Epson 34, TCL 22, ...),
with the sources and rules below. For these products save **4–6 photos**
(front view first) of at least 800 px, and say in the manifest whether each
product's photos should **replace** the current ones (`"replace": true`
when the current ones are small or wrong) or be **added** to them.
Hand back on a new branch `claude/product-photos-round2` (same layout as
below). Refurbished (Ex-UK) models use the manufacturer's photos of the
same model, e.g. psref.lenovo.com for ThinkPads, HP support pages for
EliteBooks, Dell's product pages for Latitude/XPS/Precision.

## Round 1

`placeholder-products.txt` lists the 94 shop listings that have no photo
(`id | name | slug`; the live page is https://www.ecbtechkenya.com/item/<slug>).
Find genuine manufacturer photos for each one in a **visible** browser
(Playwright `headless=False`, or by hand) and hand them back through git.

## Sources (official or licensed only)

- Oraimo (24): ke.oraimo.com product pages. `oraimo_gallery.py` automates it.
- Dell (11): Icecat (`dell_gallery.py`, icecat.biz search), or dell.com
  support/product pages for that exact model.
- HP (35): hp.com product/support pages for that exact model, or Icecat.
- Lenovo (3): psref.lenovo.com or lenovo.com for that exact model.
- SanDisk (4): shop.sandisk.com / westerndigital.com. Logitech H540:
  logitech.com or Icecat.
- North Bayou arms, Z033/Z044 mounts, DYL-2, Zeno MP1, Xstrike, ONIKUMA,
  MEETION, B033, iSmart, 5-in-1 game combo: the brand's own site or its
  official store on Jumia/Kilimall.

## Rules

- Accept a page only if it states the **same model** (model code, or series
  + model number + form factor, e.g. "OptiPlex 7090 Micro", "EliteDesk 800
  G2 Mini"). CPU/RAM/SSD may differ, the chassis may not. Unsure? Skip it and
  list it as unmatched.
- No watermarked reseller photos, no individual sellers' photos (e.g. Jiji),
  no AI-generated images, no logos, energy labels or badges.
- 4 to 6 photos per product, front view first. Save as JPEG, longest side
  max 1600 px, quality 85, at least 800 px on the short side.
- Be gentle with each site: one product at a time, a few seconds apart, and
  respect any login or access block.

## Hand-back

1. `git checkout -b claude/product-photos-incoming origin/main`
2. Save the photos as `incoming-photos/<id>/<n>.jpg` (n = 1 is the main image).
3. Write `incoming-photos/manifest.json`:
   `{"<id>": {"page_url": "...", "page_title": "...", "match": "what on the page proves the model", "images": [{"file": "<id>/1.jpg", "source_url": "..."}]}}`
4. Write `incoming-photos/unmatched.txt` (id, name, reason).
5. Commit and `git push -u origin claude/product-photos-incoming`.

The cloud session then checks each match, uploads the photos to the shop,
updates `placeholders.js` and deploys.
