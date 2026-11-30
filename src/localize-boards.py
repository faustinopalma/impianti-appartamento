"""Export the three editions of both closed-cabinet boards from their local SVG masters."""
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
    for source, target, width in [
        (components, "cavedio-componenti-temperature", 2580),
        (ROOT / "schemi/flussi-foto-cavedio.svg", "cavedio-flussi", 2760),
    ]:
        media = ROOT / "docs/media"
        for i, lang in enumerate(("it", "en", "zh-CN")):
            doc = ET.parse(source)
            for label in doc.iter(f"{SVG}text"):
                if lang == "it":
                    continue
                if label.text not in translations and re.fullmatch(r"[A-Z0-9–]{1,3}", label.text):
                    continue
                label.text = translations[label.text][i - 1]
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
                    image.info.clear()
                    suffix = "" if lang == "it" else f"-{lang}"
                    image.save(media / f"{target}{suffix}.webp", quality=92, method=6)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--inkscape", default="inkscape")
    export(parser.parse_args().inkscape)
