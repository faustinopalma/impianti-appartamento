import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

sys.stdout.reconfigure(encoding='utf-8')
ROOT = Path(__file__).resolve().parent.parent
INDEX_URI = (ROOT / 'docs' / 'index.html').resolve().as_uri()

OVERLAP_CHECK_JS = r"""
() => {
  const svg = document.querySelector('#machine-site:not([hidden]) svg.vector-map') || document.querySelector('#viewport svg.vector-map');
  if (!svg) return { ok: false, reason: 'SVG non trovato' };
  const texts = [...svg.querySelectorAll('text')].filter(t => {
    const st = getComputedStyle(t);
    return st.display !== 'none' && st.visibility !== 'hidden' && t.textContent.trim().length > 0;
  });
  const sRect = svg.getBoundingClientRect();
  const vb = (svg.getAttribute('viewBox') || '0 0 1000 1000').trim().split(/[\s,]+/).map(Number);
  const scale = Math.max(0.05, Math.min(sRect.width / Math.max(1, vb[2]), sRect.height / Math.max(1, vb[3])));
  // Converte i bounding rect reali (con eventuali transform/rotate già applicati) in unità SVG invarianti allo zoom
  const rects = [];
  for (const t of texts) {
    const r = t.getBoundingClientRect();
    if (r.width >= 1 && r.height >= 1) {
      rects.push({
        txt: t.textContent.trim(),
        x0: (r.left - sRect.left) / scale,
        y0: (r.top - sRect.top) / scale,
        x1: (r.right - sRect.left) / scale,
        y1: (r.bottom - sRect.top) / scale
      });
    }
  }
  const clashes = [];
  for (let i = 0; i < rects.length; i++) {
    for (let j = i + 1; j < rects.length; j++) {
      const a = rects[i], b = rects[j];
      const ix = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0);
      const iy = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0);
      if (ix > 4 && iy > 3.5) {
        clashes.push(`${a.txt} <-> ${b.txt} (${ix.toFixed(1)}x${iy.toFixed(1)})`);
      }
    }
  }
  return { ok: clashes.length === 0, clashes, svgW: sRect.width, svgH: sRect.height, viewBox: svg.getAttribute('viewBox') };
}
"""

def main():
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel='msedge', headless=False)
        page = browser.new_page(viewport={'width': 1440, 'height': 900})
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.goto(INDEX_URI, wait_until='domcontentloaded')

        # 1. Verifica che la Home Page sia la Versione 1 Semplificata (1 Piano + 1 Deumidificatore) senza scroll pagina
        assert page.locator('#step-tab-0').get_attribute('aria-pressed') == 'true', 'La Home Page deve essere la Versione 1 Semplificata'
        assert page.locator('#viewport svg[data-diagram="semplificato"]').count() == 1
        assert page.evaluate('document.documentElement.scrollHeight <= window.innerHeight + 1'), 'Overflow verticale pagina'
        assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth + 1'), 'Overflow orizzontale pagina'

        # 2. Controlla entrambe le versioni (Semplificata + Completa) x 3 regimi + zero sovrapposizioni etichette SVG
        for step_idx, diag_id in [(0, 'semplificato'), (1, 'completo')]:
            page.locator(f'#step-tab-{step_idx}').click()
            assert page.locator(f'#viewport svg[data-diagram="{diag_id}"]').count() == 1
            for season in ['winter', 'summer', 'peak']:
                page.locator(f'#season-{season}').click()
                res = page.evaluate(OVERLAP_CHECK_JS)
                assert res['ok'], f"Sovrapposizione testo in {diag_id} ({season}): {res['clashes']}"
                flow_items = page.locator('#viewport .flow-layer > *').count()
                assert flow_items > 8, f'Animazione flussi assente in {diag_id} ({season})'

        # 2b. Verifica interattiva del Pan & Zoom e filtro flussi sulla Versione 2 Completa (2940x1960)
        page.locator('#step-tab-1').click()
        vb_initial = page.locator('#viewport svg.vector-map').get_attribute('viewBox')
        assert vb_initial == '0.0 0.0 2940.0 1960.0', f'ViewBox iniziale inatteso: {vb_initial}'

        # Zoom in con pulsante + e con rotellina mouse
        page.locator('#pz-in').click()
        page.mouse.move(720, 450)
        page.mouse.wheel(0, -240)
        vb_zoomed = page.locator('#viewport svg.vector-map').get_attribute('viewBox')
        assert vb_zoomed != vb_initial, 'Lo zoom non ha aggiornato il viewBox'
        zoom_pct = int(page.locator('#pz-readout').inner_text().replace('%', ''))
        assert zoom_pct > 125, f'Atteso zoom > 125%, letto {zoom_pct}%'

        # Pan trascinando direttamente partendo sopra un componente visibile nel viewport: deve spostare il viewBox SENZA aprire lo spaccato!
        vp_box = page.locator('#viewport').bounding_box()
        assert vp_box is not None
        vis_center = page.evaluate("""() => {
          const vp = document.getElementById('viewport').getBoundingClientRect();
          for (const el of document.querySelectorAll('#viewport [data-open-machine]')) {
            const r = el.getBoundingClientRect();
            const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
            if (r.width > 20 && cx > vp.left + 80 && cx < vp.right - 180 && cy > vp.top + 80 && cy < vp.bottom - 120) {
              return { x: cx, y: cy };
            }
          }
          return { x: vp.left + vp.width / 2, y: vp.top + vp.height / 2 };
        }""")
        sx, sy = vis_center['x'], vis_center['y']
        page.mouse.move(sx, sy)
        page.mouse.down()
        page.mouse.move(sx - 140, sy - 80, steps=8)
        page.mouse.up()
        vb_panned = page.locator('#viewport svg.vector-map').get_attribute('viewBox')
        assert vb_panned != vb_zoomed, f'Il trascinamento Pan non ha traslato la mappa ({vb_panned} == {vb_zoomed})'
        assert page.locator('#machine-site').is_hidden(), 'Il trascinamento Pan non deve aprire lo spaccato per errore'

        # Salti rapidi camera (Piano 14, Piano 13, Cavedio, Panoramica) e filtro livelli
        for cam_id in ['p14', 'p13', 'cavedio', 'rnw', 'fit']:
            page.locator(f'[data-cam-id="{cam_id}"]').click()
            assert page.locator(f'[data-cam-id="{cam_id}"]').get_attribute('aria-pressed') == 'true'
        assert page.locator('#pz-readout').inner_text() == '100%'

        page.select_option('#pz-layer', 'hyd')
        assert page.locator('#viewport svg.vector-map').get_attribute('data-layer-filter') == 'hyd'
        page.select_option('#pz-layer', 'elec')
        assert page.locator('#viewport svg.vector-map').get_attribute('data-layer-filter') == 'elec'
        page.select_option('#pz-layer', 'all')

        # Tema scuro / chiaro
        page.locator('#theme-btn').click()
        assert page.evaluate('document.documentElement.getAttribute("data-theme")') in ('dark', 'light')
        page.locator('#theme-btn').click()

        # 3. Clic normale su un nodo e verifica ingresso DIRETTO nello spaccato interno + tutti i 12 componenti
        page.locator('#viewport [data-open-machine="collettore_rbm"]').first.click()
        assert not page.locator('#machine-site').is_hidden(), 'Il clic sul componente deve aprire subito lo spaccato interno'

        machine_ids = page.locator('#ms-select option').evaluate_all('opts => opts.map(o => o.value)')
        assert len(machine_ids) == 12, f'Attesi 12 componenti, trovati {len(machine_ids)}'

        all_cutaway_clashes = []
        for mid in machine_ids:
            page.select_option('#ms-select', mid)
            mode_count = page.locator('#ms-modes button').count()
            for mi in range(mode_count):
                page.locator('#ms-modes button').nth(mi).click()
                res = page.evaluate(OVERLAP_CHECK_JS)
                if not res['ok']:
                    all_cutaway_clashes.append(f"{mid}[{mi}]: {res['clashes']}")
            # Verifica organi cliccabili e le 3 schede tecniche (Organi, Fisica/Logica, Configurazione)
            pins = page.locator('#ms-canvas .part-pin').count()
            if pins > 1:
                page.locator('#ms-canvas .part-pin').nth(1).click()
                assert page.locator('#ms-canvas .organ-focus').count() >= 1
            for tab in ['logic', 'config', 'organs']:
                page.locator(f'#ms-tab-{tab}').click()
                assert len(page.locator('#ms-panel-content').inner_text().strip()) > 30
        assert not all_cutaway_clashes, 'Sovrapposizioni negli spaccati:\n' + '\n'.join(all_cutaway_clashes)

        # Torna alla mappa con Esc
        page.keyboard.press('Escape')
        assert page.locator('#machine-site').is_hidden(), 'Esc deve riportare alla mappa'

        # 4. Verifica Simulatore interattivo (incluso caso blocco acqua > 24 °C e caso solo P14 52% UR)
        page.locator('#sim-btn').click()
        assert page.locator('#popup').evaluate('d => d.open')
        page.locator('[data-sim-preset="water_warm_fault"]').click()
        assert 'SOLO FAN' in page.locator('#popup-body').inner_text()
        page.locator('[data-sim-preset="summer_p14_only"]').click()
        assert '52%' in page.locator('#popup-body').inner_text()
        page.locator('#close-popup').click()

        # 5. Verifica Esploratore Sigle e localizzazione sulla Mappa Completa
        page.locator('#tags-btn').click()
        page.locator('[data-select-tag="COL13"]').click()
        page.locator('[data-locate-tag="COL13"]').click()
        assert page.locator('#viewport .highlighted').count() >= 1

        # 6. Verifica viewport mobile landscape (780x390) e avviso rotazione portrait (390x844)
        page.set_viewport_size({'width': 780, 'height': 390})
        assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth + 1')
        page.set_viewport_size({'width': 390, 'height': 844})
        assert page.locator('#orientation').is_visible()

        assert not errors, f'Errori JS rilevati: {errors}'
        print('VERIFICA COMPLETA MS EDGE SUPERATA: Home Semplificata + Mappa Completa Pan&Zoom (0 incroci, 0 sovrapposizioni), 12 spaccati interni e simulatore OK!')
        browser.close()

if __name__ == '__main__':
    main()
