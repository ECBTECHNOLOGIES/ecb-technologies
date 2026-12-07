# Official HP product images

Gets genuine HP product photos from **HP's Catalog Service API (Hermes)**,
checks they belong to the right product, and uploads them to the shop's own
image storage (the GeniusCart product image and gallery). Products it can't
verify keep the shop's branded placeholder. It never generates or scrapes
images.

## Status (7 Dec 2026)

- 253 active HP listings. 218 have 2+ real photos of at least 500 px.
  **35 are still on the text-card placeholder** (`data/report.md`).
- **No HP images retrieved yet.** HP only gives API access to approved
  partners, and ECB has no credentials yet (see "HP access" below).
- None of the 35 listings names an exact HP product number (SKU). Fill them
  in `sku-map.json` from the label under each device or on its box
  ("P/N" or "Product No.", e.g. `8C2J4UA` or `A1VH8EA#ABU`).

## HP access (one-off, done by ECB)

| Source | What it is | Access |
|---|---|---|
| **HP Catalog Service API (Hermes)**: syndication.inc.hp.com/content/serviceAPI | JSON API: specs, product images (URLs), rich media, by SKU | Free for qualifying HP partners/resellers. Needs HP approval, OAuth credentials **and a whitelisted server IP** |
| HP Content Aggregator for Products (CAP): syndication.inc.hp.com/content/cap | Same content as XML files delivered to your sFTP | HP ID sign-in plus partner approval |
| HP DAM: assetmanager.hp.com | HP's image library (Widen) | HP ID (SAML) sign-in; HP grants access per partner |

Steps for the API, from HP's "Hermes API PROD - External Access" guide:

1. Create an HP OneID at <https://developers.hp.com/> ("Join or Sign in").
2. Request the **Hermes API** group. In "Use case", give the website and say
   the content is for product pages. Add your HP **Partner ID** if you have one
   (it speeds approval).
3. When approved, open My API Credentials → APIs → **Production** only. Tick
   `hermes.pdb.api` and create. After approval you receive a **Client ID**, a
   **Secret** and a **Requestor** name from the HP admin.
4. Email **hermesapi@hp.com** the IP address of the machine that will run
   this script. HP only accepts calls from whitelisted IPs, so it must be a
   static IP: an office line, a VPS, or the shop's hosting server (217.20.120.93)
   if it can run Python. Cloud sandboxes and GitHub Actions change IPs and
   won't work.
5. Set the credentials as environment variables on that machine (never put
   them in the repo):
   `HP_HERMES_CLIENT_ID`, `HP_HERMES_CLIENT_SECRET`, `HP_HERMES_REQUESTOR`.
   Optional: `HP_HERMES_COUNTRY` (default `US`), `HP_HERMES_LAYOUT`
   (default `All-Specs`), `HP_HERMES_ENDPOINT` (default `productcontent`).

HP's terms: use the content only to promote and sell HP products. Caching is
mandatory. Send 1–2 SKUs per call (10 at most). Calls at the same time are
limited. The client sends 1 SKU per call, one call at a time with a 1 s gap,
caches responses for 30 days and backs off on 429/5xx.

## Run

Requirements: Python 3 with `requests` and `Pillow` (WebP + AVIF), Node with
Playwright. `ECB_EMAIL` / `ECB_PASSWORD` must be set for the admin steps.

```bash
cd scripts/live-site/hp-images
node upload.js dump data/catalogue.json    # all products from the admin
python3 pipeline.py audit data/catalogue.json
python3 pipeline.py fetch                  # missing/inadequate only; --all for every HP product
node upload.js upload data/upload-plan.json
python3 pipeline.py alts                   # alt texts + placeholder list, then deploy the speed worker
python3 pipeline.py report
```

To pick up **new HP products** automatically, run the same six lines from cron
on the whitelisted machine, e.g. daily at 02:15:
`15 2 * * * cd …/hp-images && ./run.sh >> run.log 2>&1` (a `run.sh` with the
lines above). New listings without a known SKU appear in `data/report.md`
as `no-sku` until their number is added to `sku-map.json`.

## How images are verified (never guessed)

An image is attached to a product only when **all** of these hold:

1. The SKU comes from `sku-map.json` (entered by ECB from the device label)
   or is the single exact HP product number found in the listing text.
2. HP's response for that call names the same SKU.
3. HP's product name contains the listing's series (EliteBook, ProDesk, Victus …)
   and model tokens (e.g. `840`, `G11`).
4. The image URL is on an HP host given in HP's response, and the file is a
   real image at least 400 px on its short side.

If 2 or 3 fails, the result is `unverified` and nothing is uploaded. The
report lists those for review. Logos, energy labels, badges and banners are
skipped. Duplicates (same file hash) are dropped. The largest copy of each
view is kept, ordered front, left, right, rear, top, detail, lifestyle.

## What is stored

- **The shop**: a JPEG master (max 2000 px, white background, quality 90) as the
  main image (only for placeholder, missing or low-resolution listings) and
  up to 8 gallery images. Existing owner photos are never replaced.
- **Delivery**: the speed worker serves every product image through
  Cloudflare image resizing with `format=auto`, so browsers get **AVIF or
  WebP** at the size they need (`srcset` 400–1200 px, thumbnails 144 px,
  viewer 1600 px).
- `data/images/<id>/NN-view.{jpg,webp,avif}`: local copies, including
  pre-made WebP (q82) and AVIF (q60) files. Not committed.
- `data/manifest.json`: for each product, the SKU and where it came from,
  HP's product name, each image's source URL, view, size, SHA-256,
  retrieval date, alt text, HP metadata, attribution and permission note,
  plus the shop file paths after upload.
- `docs/seo/live-site/hp-image-alts.js`: shop image path → alt text, e.g.
  "HP EliteBook 840 G11 – left side view (official HP image)". The worker
  uses it for the main image and gallery.

## Fallback

A listing without a verified official image keeps the branded placeholder
card (`placeholders.js`) and appears in the report as `no-sku`,
`awaiting-api-access`, `unverified`, `no-images`, `download-failed` or
`api-error`. The other legitimate routes are photos of ECB's own stock, or
images from HP's DAM once HP grants access.

## Tests

`python3 test_pipeline.py` checks SKU/model verification, image selection
(HP hosts only, no logos, largest per view), alt text and WebP/AVIF output.
It runs against a mock HP response.
