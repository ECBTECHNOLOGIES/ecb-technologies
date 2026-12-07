"""Offline checks for the HP pipeline: SKU/model verification, image picking,
alt text and WebP/AVIF output. Run: python3 test_pipeline.py"""
import io, tempfile
from pathlib import Path
from PIL import Image
import pipeline as P

RESP = {"products": [{"sku": "A1BC2EA#ABU", "productName": "HP EliteBook 840 G11 Notebook PC",
    "images": [
        {"imageUrl": "https://ssl-product-images.www8-hp.com/digmedialib/prodimg/lowres/c08.png", "orientation": "Center facing", "pixelWidth": "400"},
        {"imageUrl": "https://ssl-product-images.www8-hp.com/digmedialib/prodimg/knowledgebase/c08.png", "orientation": "Center facing", "pixelWidth": "2000"},
        {"imageUrl": "https://ssl-product-images.www8-hp.com/digmedialib/prodimg/knowledgebase/c09.png", "orientation": "Left facing", "pixelWidth": "2000"},
        {"imageUrl": "https://ssl-product-images.www8-hp.com/digmedialib/prodimg/knowledgebase/logo.png", "type": "Logo"},
        {"imageUrl": "https://example.com/elsewhere.jpg", "orientation": "Rear"}]}]}

def test_verify():
    name = "HP EliteBook 840 G11 Ultra 7, 16GB RAM, 512GB SSD"
    assert P.verify(name, "A1BC2EA", RESP)[0]
    assert not P.verify(name, "ZZZZ9EA", RESP)[0], "wrong SKU must fail"
    assert not P.verify("HP EliteBook 640 G11 Ultra 5", "A1BC2EA", RESP)[0], "wrong model must fail"
    assert not P.verify("HP ProBook 440 G11", "A1BC2EA", RESP)[0], "wrong series must fail"

def test_extract():
    ims = P.extract_images(RESP)
    urls = [i["url"] for i in ims]
    assert urls[0].endswith("knowledgebase/c08.png"), urls     # front first, largest kept
    assert not any("lowres" in u for u in urls)
    assert not any("logo" in u for u in urls)
    assert not any("example.com" in u for u in urls)            # HP hosts only
    assert [i["view"] for i in ims] == ["front", "left"]

def test_process_and_alt():
    b = io.BytesIO(); Image.new("RGBA", (1200, 900), (0, 0, 0, 0)).save(b, "PNG")
    with tempfile.TemporaryDirectory() as d:
        info = P.process(b.getvalue(), Path(d) / "01-front")
        for ext in ("jpg", "webp", "avif"):
            assert (Path(d) / f"01-front.{ext}").stat().st_size > 0
        assert Image.open(Path(d) / "01-front.jpg").getpixel((5, 5)) == (255, 255, 255)  # transparency -> white
    assert P.alt_text("HP EliteBook 840 G11 Ultra 7, 16GB RAM", "left") == "HP EliteBook 840 G11 Ultra 7 – left side view (official HP image)"

def test_sku_pattern():
    assert P.SKU_RE.findall("HP 8C2J4UA laptop A1VH8EA#ABU") == ["8C2J4UA", "A1VH8EA#ABU"]
    assert P.SKU_RE.findall("HP 840 G11 16GB 512GB") == []

if __name__ == "__main__":
    for k, f in list(globals().items()):
        if k.startswith("test_"): f(); print("ok", k)
