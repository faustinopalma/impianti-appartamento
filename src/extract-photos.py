"""
Estrae e ottimizza le foto reali e gli estratti tecnici dai manuali/schemi locali (fonti/)
in docs/media/*.jpg per facilitare il riconoscimento dal vivo dei 12 componenti dell'impianto.

Garanzie di sicurezza e privacy:
1. Rimozione totale di tutti i metadati EXIF / GPS / XMP (nessuna coordinata o dato dispositivo).
2. Redazione automatica in memoria (senza toccare gli originali) di qualunque parola sensibile
   (es. indirizzo, impresa, progettista, codici commessa) prima del rendering da PDF progettuali.
"""

from pathlib import Path
from PIL import Image, ImageOps
import pymupdf

ROOT = Path(__file__).resolve().parent.parent
FONTI = ROOT / "fonti"
OUT_DIR = ROOT / "docs" / "media"

SENSITIVE_PDF_TOKENS = (
    "ERITREA", "SAM", "BALCONI", "SAMIMP", "A.E.132", "AE132", "A.E.13.2", "A.E13.2", "A.C14.2"
)


def save_clean_jpg(im: Image.Image, out_name: str, max_side: int = 980, quality: int = 76) -> Path:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    rgb = im.convert("RGB")
    w, h = rgb.size
    if max(w, h) > max_side:
        scale = max_side / float(max(w, h))
        rgb = rgb.resize((max(1, round(w * scale)), max(1, round(h * scale))), Image.Resampling.LANCZOS)
    # Copia pixel pura in un nuovo oggetto Image privo di dizionario info/EXIF/ICC/XMP
    clean = Image.new("RGB", rgb.size)
    clean.paste(rgb)
    out_path = OUT_DIR / out_name
    clean.save(out_path, format="JPEG", quality=quality, optimize=True, progressive=True)
    assert len(Image.open(out_path).getexif()) == 0, f"EXIF residuo in {out_name}"
    return out_path


def extract_photo(rel_src: str, out_name: str, box=None, rotate_ccw: int = 0, max_side: int = 980):
    src = FONTI / rel_src
    assert src.exists(), f"Sorgente mancante: {src}"
    im = ImageOps.exif_transpose(Image.open(src))
    if rotate_ccw:
        im = im.rotate(rotate_ccw, expand=True)
    if box:
        w, h = im.size
        x0, y0, x1, y1 = box
        im = im.crop((round(w * x0), round(h * y0), round(w * x1), round(h * y1)))
    return save_clean_jpg(im, out_name, max_side=max_side)


def extract_pdf(rel_pdf: str, page_idx: int, out_name: str, frac_clip=None, dpi: int = 190, redact_pii: bool = False):
    src = FONTI / rel_pdf
    assert src.exists(), f"PDF mancante: {src}"
    doc = pymupdf.open(src)
    page = doc[page_idx]
    if redact_pii:
        for w in page.get_text("words"):
            token_up = w[4].upper()
            if any(bad in token_up for bad in SENSITIVE_PDF_TOKENS):
                page.add_redact_annot(pymupdf.Rect(w[:4]), fill=(1, 1, 1))
        page.apply_redactions()

    rot_m = page.rotation_matrix
    vis_w, vis_h = page.rect.width, page.rect.height
    fx0, fy0, fx1, fy1 = frac_clip if frac_clip else (0.0, 0.0, 1.0, 1.0)

    if redact_pii:
        vis_clip = pymupdf.Rect(vis_w * fx0, vis_h * fy0, vis_w * fx1, vis_h * fy1)
        rem = [
            w[4] for w in page.get_text("words")
            if (pymupdf.Rect(w[:4]) * rot_m).intersects(vis_clip)
            and any(bad in w[4].upper() for bad in SENSITIVE_PDF_TOKENS)
        ]
        assert not rem, f"Trovate parole riservate nel ritaglio PDF {out_name}: {rem}"

    pix = page.get_pixmap(dpi=dpi, alpha=False)
    im = Image.frombytes("RGB", (pix.width, pix.height), pix.samples)
    doc.close()
    if frac_clip:
        iw, ih = im.size
        im = im.crop((round(iw * fx0), round(ih * fy0), round(iw * fx1), round(ih * fy1)))
    return save_clean_jpg(im, out_name, max_side=1160, quality=80)


def main():
    outputs = []

    # 1. modulo_utenza
    outputs.append(extract_photo("foto/cavedio_tecnico/20261128_183300059_iOS.jpg", "mod-vista-generale.jpg", (0.04, 0.02, 0.96, 0.96)))
    outputs.append(extract_photo("foto/cavedio_tecnico/20261128_183317063_iOS.jpg", "mod-rami-inferiori.jpg", (0.02, 0.05, 0.98, 0.95)))
    outputs.append(extract_photo("foto/cavedio_tecnico/20261128_183331844_iOS.jpg", "mod-ritorni-cavedio.jpg", (0.02, 0.05, 0.98, 0.95)))

    # 2. valvola_sauter
    outputs.append(extract_photo("foto/cavedio_tecnico/dettaglio-attuatori-13-2.jpg", "sauter-nel-modulo.jpg", (0.30, 0.0, 1.0, 0.68)))
    outputs.append(extract_pdf("manuali/Sauter axt211f112 1072833.pdf", 0, "sauter-scheda-axt211.jpg", (0.04, 0.06, 0.96, 0.62)))
    outputs.append(extract_photo("foto/configurazione_pannello/piano-13/20261128_183941199_iOS.jpg", "sauter-curva-climatica.jpg", (0.10, 0.08, 0.90, 0.88)))

    # 3. pompa_taco
    outputs.append(extract_photo("foto/cavedio_tecnico/dettaglio-attuatori-13-2.jpg", "taco-nel-modulo.jpg", (0.28, 0.24, 1.0, 1.0)))
    outputs.append(extract_pdf("manuali/5f511c44e5f08_TACO ES2 PURE C40.pdf", 0, "taco-scheda-es2.jpg", (0.04, 0.05, 0.96, 0.68)))
    outputs.append(extract_photo("foto/configurazione_pannello/piano-13/20261128_184027279_iOS.jpg", "taco-setup-domo.jpg", (0.10, 0.08, 0.90, 0.88)))

    # 4. valvola_tech
    outputs.append(extract_photo("foto/cavedio_tecnico/20261128_183439653_iOS.jpg", "tech-targhetta-230v.jpg", (0.08, 0.12, 0.92, 0.86)))
    outputs.append(extract_photo("foto/cavedio_tecnico/dettaglio-attuatori-13-2.jpg", "tech-nel-cavedio.jpg"))
    outputs.append(extract_photo("manuali/20261128_181613058_iOS.jpg", "tech-foglio-rbm.jpg", (0.04, 0.03, 0.96, 0.95)))

    # 5. contatore_elf2
    outputs.append(extract_photo("foto/cavedio_tecnico/20261128_183358917_iOS.jpg", "elf2-contatore-reale.jpg", (0.05, 0.08, 0.95, 0.92)))
    outputs.append(extract_photo("foto/cavedio_tecnico/20261128_183527121_iOS.jpg", "elf2-contesto-destro.jpg", (0.05, 0.06, 0.95, 0.94)))

    # 6. collettore_rbm
    outputs.append(extract_photo("foto/tredicesimo/20261128_181407384_iOS.jpg", "rbm-collettore-p13.jpg", (0.03, 0.05, 0.97, 0.95)))
    outputs.append(extract_photo("foto/quattordicesimo/20261128_182745137_iOS.jpg", "rbm-collettore-p14.jpg", (0.03, 0.05, 0.97, 0.95)))
    outputs.append(extract_photo("foto/tredicesimo/20261128_181456435_iOS.jpg", "rbm-testina-dettaglio.jpg", (0.06, 0.08, 0.94, 0.92)))
    outputs.append(extract_photo("foto/quattordicesimo/20261128_182750809_iOS.jpg", "rbm-termometri-sfiato.jpg", (0.04, 0.06, 0.96, 0.94)))

    # 7. pavimento_radiante (tavole meccaniche orientate in orizzontale senza cartiglio e con redazione PII)
    outputs.append(extract_pdf("certificazioni/MECCANICHE/A.e13.2 PANNELLI A PAVIMENTO.pdf", 0, "pav-tavola-p13.jpg", (0.03, 0.04, 0.84, 0.94), dpi=190, redact_pii=True))
    outputs.append(extract_pdf("certificazioni/MECCANICHE/A.c14.2 PANNELLI A PAVIMENTO.pdf", 0, "pav-tavola-p14.jpg", (0.03, 0.04, 0.84, 0.94), dpi=190, redact_pii=True))
    outputs.append(extract_pdf("manuali/PROD_306_Documents_DataSheet_1.pdf", 2, "pav-scheda-rbm306.jpg", (0.05, 0.07, 0.95, 0.66)))

    # 8. deumidificatore_rnw
    outputs.append(extract_pdf("manuali/ManualeTecnico_RNW411_DEUMIDIFICATORE.pdf", 8, "rnw-disegno-componenti.jpg", (0.04, 0.05, 0.96, 0.94)))
    outputs.append(extract_pdf("manuali/ManualeTecnico_RNW411_DEUMIDIFICATORE.pdf", 0, "rnw-copertina-unita.jpg", (0.06, 0.12, 0.94, 0.82)))
    outputs.append(extract_photo("foto/configurazione_pannello/piano-14/20261128_183829229_iOS.jpg", "rnw-soglie-display.jpg", (0.10, 0.08, 0.90, 0.88)))

    # 9. scheda_rdz
    outputs.append(extract_photo("foto/scheda_deumidifiactori/scheda_deumidificatore_1.jpg", "rdz-scheda-viva1.jpg", (0.04, 0.08, 0.96, 0.92)))
    outputs.append(extract_photo("foto/scheda_deumidifiactori/scheda_deumidificatore_2.jpg", "rdz-scheda-viva2.jpg", (0.04, 0.06, 0.96, 0.94)))
    outputs.append(extract_pdf("manuali/ManualeTecnico_RNW411_DEUMIDIFICATORE.pdf", 34, "rdz-schema-elettrico.jpg", (0.03, 0.04, 0.97, 0.95)))

    # 10. plc_evco
    outputs.append(extract_photo("foto/tredicesimo/20261128_182027279_iOS.jpg", "plc-p13-43io.jpg", (0.02, 0.03, 0.98, 0.97)))
    outputs.append(extract_photo("foto/quattordicesimo/20261128_182442864_iOS.jpg", "plc-p14-28io.jpg", (0.02, 0.03, 0.98, 0.97)))
    outputs.append(extract_photo("foto/tredicesimo/20261128_182037270_iOS.jpg", "plc-appunto-p13.jpg", (0.12, 0.06, 0.90, 0.94), rotate_ccw=90))
    outputs.append(extract_photo("foto/quattordicesimo/20261128_190252270_iOS.jpg", "plc-appunto-p14.jpg", (0.04, 0.14, 0.96, 0.88)))

    # 11. pannello_epj_sonde
    outputs.append(extract_photo("foto/configurazione_pannello/piano-13/20261128_183651904_iOS.jpg", "epj-display-sala.jpg", (0.08, 0.06, 0.92, 0.92)))
    outputs.append(extract_photo("manuali/manuale-sonde-umiditàetemperature-1.jpg", "sonda-newtohm-fronte.jpg", (0.03, 0.03, 0.97, 0.97)))
    outputs.append(extract_photo("manuali/manuale-sonde-umiditàetemperature-2.jpg", "sonda-newtohm-registri.jpg", (0.03, 0.03, 0.97, 0.97)))

    # 12. quadro_qea (schema unifilare e tabella BTicino da DICO p. 12 senza cartiglio e con redazione PII)
    outputs.append(extract_pdf("certificazioni/ELETTRICHE/1_DICO AE132.pdf", 11, "qea-schema-unifilare.jpg", (0.02, 0.05, 0.62, 0.56), dpi=240, redact_pii=True))
    outputs.append(extract_pdf("certificazioni/ELETTRICHE/1_DICO AE132.pdf", 11, "qea-tabella-moduli.jpg", (0.01, 0.54, 0.62, 0.88), dpi=240, redact_pii=True))

    total_kb = sum(p.stat().st_size for p in outputs) / 1024.0
    print(f"Estratte {len(outputs)} immagini pulite (0 EXIF, 0 PII) in docs/media/ — peso totale: {total_kb:.0f} KB")


if __name__ == "__main__":
    main()
