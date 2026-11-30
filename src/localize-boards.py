"""Export EN/ZH photographic boards from the local SVG masters using Inkscape and Pillow."""
import argparse
from pathlib import Path
import re
import subprocess
from tempfile import TemporaryDirectory
import xml.etree.ElementTree as ET

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SVG = "{http://www.w3.org/2000/svg}"
ET.register_namespace("", SVG[1:-1])


def export(inkscape):
    rows = (ROOT / "src/data/board-locales.tsv").read_text(encoding="utf-8").splitlines()
    translations = {it: (en, zh) for it, en, zh in (row.split("\t") for row in rows)}
    components = ROOT / "schemi/componenti-temperature-cavedio.svg"
    for source, target, photo_box, tag_box in [
        (components, "cavedio-componenti-temperature", (36, 171, 1686, 1408), None),
        (ROOT / "schemi/flussi-foto-cavedio.svg", "cavedio-flussi", (40, 150, 2040, 1650),
         (1088, 1061, 1400, 1093)),
    ]:
        media = ROOT / "docs/media"
        with Image.open(media / f"{target}.webp") as published:
            width = published.width
            approved = published.crop(photo_box)
        for i, lang in enumerate(("en", "zh-CN")):
            doc = ET.parse(source)
            # Never render an embedded private photograph. Reuse the published, masked pixels.
            for parent in doc.iter():
                for child in parent.findall(f"{SVG}image"):
                    parent.remove(child)
            for label in doc.iter(f"{SVG}text"):
                if label.text not in translations and re.fullmatch(r"[A-Z0-9–]{1,3}", label.text):
                    continue
                label.text = translations[label.text][i]
                if lang == "zh-CN":
                    label.set("font-family", "Microsoft YaHei, sans-serif")
            with TemporaryDirectory() as tmp:
                svg = Path(tmp) / "board.svg"
                png = svg.with_suffix(".png")
                doc.write(svg, encoding="utf-8", xml_declaration=True)
                subprocess.run([inkscape, str(svg), f"--export-width={width}",
                                f"--export-filename={png}"], check=True)
                with Image.open(png) as board:
                    image = board.convert("RGB")
                    translated_tag = image.crop(tag_box) if tag_box else None
                    image.paste(approved, photo_box)
                    if translated_tag:
                        image.paste(translated_tag, tag_box)
                    image.info.clear()
                    image.save(media / f"{target}-{lang}.webp", quality=92, method=6)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--inkscape", default="inkscape")
    export(parser.parse_args().inkscape)
