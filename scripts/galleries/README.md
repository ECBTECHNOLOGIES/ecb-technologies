# Oraimo and Dell gallery scripts (run on your own computer)

These need a normal browser on your own computer. ke.oraimo.com refuses
server traffic, and Icecat shows a browser check. They don't run from the
cloud session.

```bash
cd scripts/galleries
pip3 install playwright pillow
python3 -m playwright install chromium
python3 oraimo_gallery.py     # -> ./oraimo_galleries/<CODE>/, gallery_manifest.json, unmatched.log
python3 dell_gallery.py       # -> ./dell_galleries/<model>/, dell_gallery_manifest.json, unmatched.log
```

- `oraimo-models.json`: the shop's 47 Oraimo listings, by model code
  (`OTW-324`, `OPB-7100`, `OCM-30` …). Listings without a code in their name
  are keyed `NAME:<name>`. The 4-in-1 Blender uses `OBL-581A` from its box.
- `dell-models.json`: the shop's 69 Dell listings grouped into 46 lookup keys
  (series + model number + form factor, e.g. "Dell Latitude 7390 2-in-1",
  "Dell Optiplex 7090 Micro"; accessories by model code, e.g. "Dell MS116").
- A page is accepted only when it states the model code, or the series +
  model number for Dell, so wrong products aren't matched by guesswork.
  Everything else goes to `unmatched.log`.
- Both scripts pause between models and skip models already in their
  manifest, so a rerun continues where it stopped.

Afterwards, zip `oraimo_galleries/` and `dell_galleries/` and send them in the
Claude chat. The photos are checked against the manifests and uploaded to
the matching shop listings.
