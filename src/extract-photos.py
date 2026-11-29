"""
Estrae e ritaglia esclusivamente dai manuali e dalle schede tecniche ufficiali dei costruttori
(fonti/manuali/) le foto di prodotto e i disegni tecnici dei 12 componenti dell'impianto in docs/media/*.jpg,
così che ogni apparecchio sia immediatamente e chiaramente riconoscibile senza usare foto amatoriali.
"""

from io import BytesIO
from pathlib import Path
from PIL import Image, ImageChops, ImageOps
import pymupdf

ROOT = Path(__file__).resolve().parent.parent
MANUALI = ROOT / "fonti" / "manuali"
OUT_DIR = ROOT / "docs" / "media"


def auto_trim_white(im: Image.Image, pad: int = 18, thresh: int = 246) -> Image.Image:
    rgb = im.convert("RGB")
    bg = Image.new("RGB", rgb.size, (255, 255, 255))
    diff = ImageChops.difference(rgb, bg).convert("L")
    mask = diff.point(lambda v: 255 if v > (255 - thresh) else 0)
    bbox = mask.getbbox()
    if not bbox:
        return rgb
    w, h = rgb.size
    x0 = max(0, bbox[0] - pad)
    y0 = max(0, bbox[1] - pad)
    x1 = min(w, bbox[2] + pad)
    y1 = min(h, bbox[3] + pad)
    if (x1 - x0) >= 80 and (y1 - y0) >= 80:
        return rgb.crop((x0, y0, x1, y1))
    return rgb


def flatten_to_white(im: Image.Image) -> Image.Image:
    if im.mode in ("RGBA", "LA") or (im.mode == "P" and "transparency" in im.info):
        rgba = im.convert("RGBA")
        bg = Image.new("RGBA", rgba.size, (255, 255, 255, 255))
        bg.alpha_composite(rgba)
        return bg.convert("RGB")
    return im.convert("RGB")


def save_clean_jpg(im: Image.Image, out_name: str, max_side: int = 960, quality: int = 84, trim: bool = True) -> Path:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    rgb = flatten_to_white(im)
    if trim:
        rgb = auto_trim_white(rgb, pad=18)
    w, h = rgb.size
    if max(w, h) > max_side:
        scale = max_side / float(max(w, h))
        rgb = rgb.resize((max(1, round(w * scale)), max(1, round(h * scale))), Image.Resampling.LANCZOS)
    elif w < 520:
        scale = 560.0 / float(max(1, w))
        rgb = rgb.resize((round(w * scale), round(h * scale)), Image.Resampling.LANCZOS)
    clean = Image.new("RGB", rgb.size)
    clean.paste(rgb)
    out_path = OUT_DIR / out_name
    clean.save(out_path, format="JPEG", quality=quality, optimize=True, progressive=True)
    assert len(Image.open(out_path).getexif()) == 0, f"EXIF residuo in {out_name}"
    return out_path


def extract_catalog_img(fname: str, out_name: str, box=None, trim: bool = True) -> Path:
    src = MANUALI / fname
    assert src.exists(), f"Immagine catalogo mancante: {src}"
    im = ImageOps.exif_transpose(Image.open(src))
    if box:
        w, h = im.size
        im = im.crop((round(w * box[0]), round(h * box[1]), round(w * box[2]), round(h * box[3])))
    return save_clean_jpg(im, out_name, max_side=960, quality=85, trim=trim)


def extract_pdf_xref(pdf_name: str, page_idx: int, out_name: str, pick_idx: int = 0, min_side: int = 120) -> Path:
    src = MANUALI / pdf_name
    assert src.exists(), f"PDF manuale mancante: {src}"
    doc = pymupdf.open(src)
    page = doc[page_idx]
    candidates = [im for im in page.get_images(full=True) if im[2] >= min_side and im[3] >= min_side]
    assert candidates, f"Nessuna immagine incorporata idonea in {pdf_name} p.{page_idx + 1}"
    chosen = candidates[min(pick_idx, len(candidates) - 1)]
    xref, smask = chosen[0], chosen[1]
    base = doc.extract_image(xref)
    pil_im = Image.open(BytesIO(base["image"]))
    if smask:
        try:
            mask_data = doc.extract_image(smask)
            alpha = Image.open(BytesIO(mask_data["image"])).convert("L")
            if alpha.size == pil_im.size:
                rgba = pil_im.convert("RGBA")
                rgba.putalpha(alpha)
                pil_im = rgba
        except Exception:
            pass
    doc.close()
    return save_clean_jpg(pil_im, out_name, max_side=960, quality=86, trim=True)


def extract_pdf_crop(pdf_name: str, page_idx: int, out_name: str, frac_clip, dpi: int = 230, trim: bool = True, ext_path: Path = None) -> Path:
    src = ext_path if ext_path else (MANUALI / pdf_name)
    assert src.exists(), f"PDF mancante: {src}"
    doc = pymupdf.open(src)
    page = doc[page_idx]
    fx0, fy0, fx1, fy1 = frac_clip
    vw, vh = page.rect.width, page.rect.height
    vis_rect = pymupdf.Rect(vw * fx0, vh * fy0, vw * fx1, vh * fy1)
    raw_clip = (vis_rect * page.derotation_matrix).normalize()
    pix = page.get_pixmap(dpi=dpi, clip=raw_clip, alpha=False)
    im = Image.frombytes("RGB", (pix.width, pix.height), pix.samples)
    doc.close()
    return save_clean_jpg(im, out_name, max_side=1120, quality=85, trim=trim)


def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    for old in OUT_DIR.glob("*.jpg"):
        old.unlink()

    outputs = []

    # 1. modulo_utenza — Catalogo ufficiale Ulteria MODUS + schema tipico modulo d'utenza
    outputs.append(extract_catalog_img("ulteria_modus_product.png", "mod-ulteria-prodotto.jpg", trim=True))
    outputs.append(extract_catalog_img("ulteria_modus_dyn.jpg", "mod-ulteria-interno.jpg", trim=False))
    mes_pdf = ROOT.parent / "schema-centrale-termica" / "private" / "Mes 600 S Schema centrale rev.3.pdf"
    outputs.append(extract_pdf_crop("", 0, "mod-schema-tipo.jpg", (0.044, 0.585, 0.145, 0.858), dpi=240, trim=True, ext_path=mes_pdf))

    # 2. valvola_sauter — Datasheet SAUTER AXT 201/211 (foto studio 1674x2034 + montaggio + quote)
    outputs.append(extract_pdf_xref("Sauter axt211f112 1072833.pdf", 0, "sauter-axt-prodotto.jpg", pick_idx=0, min_side=300))
    outputs.append(extract_pdf_crop("Sauter axt211f112 1072833.pdf", 5, "sauter-axt-montaggio.jpg", (0.28, 0.38, 0.78, 0.62), dpi=280))
    outputs.append(extract_pdf_crop("Sauter axt211f112 1072833.pdf", 8, "sauter-axt-quote.jpg", (0.06, 0.24, 0.94, 0.68), dpi=250))

    # 3. pompa_taco — Manuale e scheda tecnica Taco ES2 (foto prodotto + esploso organi + selettore curve)
    outputs.append(extract_pdf_crop("5f511c44e5f08_TACO ES2 PURE C40.pdf", 0, "taco-es2-prodotto.jpg", (0.03, 0.10, 0.34, 0.37), dpi=320))
    outputs.append(extract_pdf_crop("circulation-pump-es2-taco-installation-operating-instructions.pdf", 16, "taco-es2-esploso.jpg", (0.05, 0.18, 0.95, 0.92), dpi=230))
    outputs.append(extract_pdf_crop("5f511c44e5f08_TACO ES2 PURE C40.pdf", 1, "taco-es2-curve.jpg", (0.05, 0.06, 0.95, 0.55), dpi=240))

    # 4. valvola_tech — Datasheet RBM Serie 306 / TECH 230 V NC (foto studio 1071x1264 + quote + fissaggio)
    outputs.append(extract_pdf_xref("PROD_306_Documents_DataSheet_1.pdf", 0, "tech-306-prodotto.jpg", pick_idx=0, min_side=400))
    outputs.append(extract_pdf_crop("PROD_306_Documents_DataSheet_1.pdf", 2, "tech-306-quote.jpg", (0.46, 0.06, 0.95, 0.30), dpi=280))
    outputs.append(extract_pdf_crop("PROD_306_Documents_InstructionManual_1.pdf", 0, "tech-306-fissaggio.jpg", (0.46, 0.05, 0.68, 0.25), dpi=340))

    # 5. contatore_elf2 — Manuale e catalogo ufficiale Apator ELF 2 (foto studio + moduli + installazione)
    outputs.append(extract_pdf_xref("apator_elf2_manual.pdf", 0, "elf2-prodotto.jpg", pick_idx=2, min_side=500))
    outputs.append(extract_pdf_xref("apator_elf2_catalogue.pdf", 1, "elf2-frontale-moduli.jpg", pick_idx=0, min_side=400))
    outputs.append(extract_pdf_crop("apator_elf2_catalogue.pdf", 4, "elf2-installazioni.jpg", (0.06, 0.28, 0.94, 0.86), dpi=230))

    # 6. collettore_rbm — Catalogo e datasheet RBM Serie 1002.B in polimero anticondensa
    outputs.append(extract_catalog_img("rbm_1002b_product.jpg", "rbm-1002b-prodotto.jpg", trim=True))
    outputs.append(extract_pdf_xref("rbm_collettori_polimero_1002b.pdf", 4, "rbm-1002b-flussometro.jpg", pick_idx=0, min_side=600))
    outputs.append(extract_pdf_crop("rbm_collettori_polimero_1002b.pdf", 7, "rbm-1002b-terminali.jpg", (0.10, 0.53, 0.52, 0.90), dpi=260))

    # 7. pavimento_radiante — Datasheet RBM Kilma-Super-Strong (foto pannello bugnato + posa + accessori)
    outputs.append(extract_pdf_xref("rbm_kilma_super_strong.pdf", 0, "kilma-pannello-prodotto.jpg", pick_idx=0, min_side=400))
    outputs.append(extract_pdf_crop("rbm_kilma_super_strong.pdf", 3, "kilma-sezione-bugna.jpg", (0.08, 0.08, 0.92, 0.49), dpi=240))
    outputs.append(extract_pdf_crop("rbm_kilma_super_strong.pdf", 6, "kilma-componenti-sistema.jpg", (0.48, 0.08, 0.95, 0.65), dpi=250))

    # 8. deumidificatore_rnw — Manuale tecnico RDZ RNW 411 (foto unità + esploso attacchi + plenum/sifone)
    outputs.append(extract_pdf_crop("ManualeTecnico_RNW411_DEUMIDIFICATORE.pdf", 0, "rnw411-prodotto.jpg", (0.14, 0.43, 0.86, 0.72), dpi=280))
    outputs.append(extract_pdf_crop("ManualeTecnico_RNW411_DEUMIDIFICATORE.pdf", 8, "rnw411-esploso-attacchi.jpg", (0.05, 0.06, 0.95, 0.92), dpi=230))
    outputs.append(extract_pdf_crop("ManualeTecnico_RNW411_DEUMIDIFICATORE.pdf", 14, "rnw411-plenum-sifone.jpg", (0.08, 0.78, 0.92, 0.96), dpi=280))

    # 9. scheda_rdz — Manuale RDZ RNW 411 (schema scheda 0701801.03 + morsetti consensi + pannello LED)
    outputs.append(extract_pdf_crop("ManualeTecnico_RNW411_DEUMIDIFICATORE.pdf", 34, "rdz-schema-scheda.jpg", (0.04, 0.05, 0.96, 0.94), dpi=230))
    outputs.append(extract_pdf_crop("ManualeTecnico_RNW411_DEUMIDIFICATORE.pdf", 18, "rdz-morsetti-id.jpg", (0.06, 0.08, 0.94, 0.92), dpi=230))
    outputs.append(extract_pdf_crop("ManualeTecnico_RNW411_DEUMIDIFICATORE.pdf", 24, "rdz-pannello-led.jpg", (0.06, 0.08, 0.94, 0.88), dpi=230))

    # 10. plc_evco — Manuale hardware EVCO c-pro 3 giga (foto studio 1771x885 + mappa porte + morsettiere)
    outputs.append(extract_pdf_xref("evco cpro3.pdf", 0, "evco-cpro3-prodotto.jpg", pick_idx=0, min_side=600))
    outputs.append(extract_pdf_crop("evco cpro3 epg9b.pdf", 12, "evco-cpro3-descrizione.jpg", (0.06, 0.12, 0.94, 0.88), dpi=230))
    outputs.append(extract_pdf_crop("evco cpro3 epg9b.pdf", 14, "evco-cpro3-connessioni.jpg", (0.06, 0.12, 0.94, 0.90), dpi=230))

    # 11. pannello_epj_sonde — Manuali EVCO EPJgraph, Ulteria Domo e NewtOhm SMART SND-mTH
    outputs.append(extract_pdf_xref("c-pro 3 OEM HRV 144CP3OHE404.pdf", 40, "evco-epjgraph-prodotto.jpg", pick_idx=1, min_side=400))
    outputs.append(extract_pdf_crop("Manuale Domo_Ulteria.pdf", 1, "domo-schermata-manuale.jpg", (0.26, 0.45, 0.76, 0.70), dpi=280))
    outputs.append(extract_catalog_img("newtohm_snd_mth_product.png", "newtohm-snd-mth-prodotto.jpg", trim=True))

    # 12. quadro_qea — Schede prodotto ufficiali BTicino (GA8813A10 RCBO, F321N portafusibili, 044223 trasf. 100VA)
    outputs.append(extract_pdf_crop("bticino_btdin_ga8813a_rcbo.pdf", 0, "bticino-ga8813a10.jpg", (0.06, 0.12, 0.94, 0.74), dpi=260))
    outputs.append(extract_pdf_crop("bticino_f321n_portafusibile.pdf", 0, "bticino-f321n.jpg", (0.05, 0.16, 0.95, 0.36), dpi=280))
    outputs.append(extract_pdf_crop("bticino_044223_trasformatore_100va.pdf", 0, "bticino-trasf-044223.jpg", (0.05, 0.08, 0.34, 0.28), dpi=340))

    total_kb = sum(p.stat().st_size for p in outputs) / 1024.0
    print(f"Estratte {len(outputs)} immagini da manuali/schede tecniche in docs/media/ — peso totale: {total_kb:.0f} KB")
    for p in outputs:
        with Image.open(p) as im:
            w, h = im.size
            assert w >= 180 and h >= 120, f"Dimensioni ridotte per {p.name}: {w}x{h}"


if __name__ == "__main__":
    main()
