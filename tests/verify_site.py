import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

sys.stdout.reconfigure(encoding='utf-8')
ROOT = Path(__file__).resolve().parent.parent
INDEX_URI = (ROOT / 'docs' / 'index.html').resolve().as_uri()

OVERLAP_CHECK_JS = """
() => {
  const svg = document.querySelector('#machine-site:not([hidden]) svg.vector-map') || document.querySelector('#viewport svg.vector-map');
  if (!svg) return { ok: false, reason: 'SVG non trovato' };
  const texts = [...svg.querySelectorAll('text')].filter(t => {
    const st = getComputedStyle(t);
    return st.display !== 'none' && st.visibility !== 'hidden' && t.textContent.trim().length > 0;
  });
  const rects = texts.map(t => ({ txt: t.textContent.trim(), r: t.getBoundingClientRect(), p: t.closest('.part-pin') }));
  const clashes = [];
  for (let i = 0; i < rects.length; i++) {
    for (let j = i + 1; j < rects.length; j++) {
      const a = rects[i].r, b = rects[j].r;
      if (a.width < 1 || b.width < 1) continue;
      const ix = Math.min(a.right, b.right) - Math.max(a.left, b.left);
      const iy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (ix > 4 && iy > 3.5) {
        clashes.push(`${rects[i].txt} <-> ${rects[j].txt} (${ix.toFixed(1)}x${iy.toFixed(1)})`);
      }
    }
  }
  const sRect = svg.getBoundingClientRect();
  return { ok: clashes.length === 0, clashes, svgW: sRect.width, svgH: sRect.height };
}
"""

def main():
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel='msedge', headless=False)
        page = browser.new_page(viewport={'width': 1440, 'height': 900})
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.goto(INDEX_URI, wait_until='domcontentloaded')

        # 1. Verifica che apra direttamente sulla Vista 2 (Mappa Dinamica Completa P13+P14) senza scroll pagina
        assert page.locator('#step-tab-1').get_attribute('aria-pressed') == 'true', 'Deve aprirsi sulla Mappa Completa'
        assert page.evaluate('document.documentElement.scrollHeight <= window.innerHeight + 1'), 'Overflow verticale pagina'
        assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth + 1'), 'Overflow orizzontale pagina'

        # 2. Controlla tutte le 3 viste x 3 regimi x temi + zero sovrapposizioni etichette SVG
        for step_idx in [0, 1, 2]:
            page.locator(f'#step-tab-{step_idx}').click()
            for season in ['winter', 'summer', 'peak']:
                page.locator(f'#season-{season}').click()
                res = page.evaluate(OVERLAP_CHECK_JS)
                assert res['ok'], f"Sovrapposizione testo in vista {step_idx} ({season}): {res['clashes']}"
                flow_items = page.locator('#viewport .flow-layer > *').count()
                assert flow_items > 5, f'Animazione flussi assente in vista {step_idx} ({season})'

        # Tema scuro / chiaro
        page.locator('#theme-btn').click()
        assert page.evaluate('document.documentElement.getAttribute("data-theme")') in ('dark', 'light')
        page.locator('#theme-btn').click()

        # 3. Torna su Mappa Completa, clicca un nodo e verifica ingresso DIRETTO nello spaccato interno + tutti i 12 componenti
        page.locator('#step-tab-1').click()
        page.locator('#viewport [data-open-machine="modulo_utenza"]').first.click()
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
        print('VERIFICA COMPLETA MS EDGE SUPERATA: 3 mappe dinamiche, 12 spaccati interni, 0 sovrapposizioni, simulatore e responsive OK!')
        browser.close()

if __name__ == '__main__':
    main()
