import functools
import http.server
import sys
import threading
from pathlib import Path
from playwright.sync_api import sync_playwright

sys.stdout.reconfigure(encoding='utf-8')
ROOT = Path(__file__).resolve().parent.parent
SINGLE_URI = (ROOT / 'docs' / 'index.html').resolve().as_uri()
INDEX_URI = (ROOT / 'docs' / 'interna' / 'index.html').resolve().as_uri()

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

VOID_ENDPOINT_CHECK_JS = r"""
() => {
  const svg = document.querySelector('#viewport svg.vector-map');
  if (!svg) return { ok: false, dangling: ['SVG assente'] };
  const sRect = svg.getBoundingClientRect();
  const vb = svg.getAttribute('viewBox').trim().split(/[\s,]+/).map(Number);
  const scale = Math.min(sRect.width / vb[2], sRect.height / vb[3]);
  const offX = (sRect.width - vb[2] * scale) / 2;
  const offY = (sRect.height - vb[3] * scale) / 2;
  const toSvg = r => ({
    x0: (r.left - sRect.left - offX) / scale + vb[0],
    y0: (r.top - sRect.top - offY) / scale + vb[1],
    x1: (r.right - sRect.left - offX) / scale + vb[0],
    y1: (r.bottom - sRect.top - offY) / scale + vb[1]
  });

  // Tutti i box terminali / componenti validi (esclusi i grandi contenitori di zona / stanza!)
  const boxes = [...svg.querySelectorAll('rect:not(.zone-box):not(.arch-room):not(.callout-box), circle, polygon')]
    .map(el => toSvg(el.getBoundingClientRect()))
    .filter(b => (b.x1 - b.x0) > 4 && (b.x1 - b.x0) < 1380 && (b.y1 - b.y0) < 760);

  const paths = [...svg.querySelectorAll('[data-edge-id]')];
  const allPts = [];
  for (const p of paths) {
    const id = p.getAttribute('data-edge-id');
    const len = p.getTotalLength();
    const samples = [];
    for (let d = 0; d <= len; d += Math.max(4, len / 40)) samples.push(p.getPointAtLength(d));
    samples.push(p.getPointAtLength(len));
    allPts.push({ id, start: p.getPointAtLength(0), end: p.getPointAtLength(len), samples });
  }

  const hitsAnchor = (pt, selfId) => {
    // 1. Tocca o cade dentro un componente / morsetto / collettore / bocchetta (tolleranza 12u)
    for (const b of boxes) {
      if (pt.x >= b.x0 - 12 && pt.x <= b.x1 + 12 && pt.y >= b.y0 - 12 && pt.y <= b.y1 + 12) return true;
    }
    // 2. Oppure si innesta su un'altra tubazione/dorsale (giunzione a T o continuazione, tolleranza 8u)
    for (const other of allPts) {
      if (other.id === selfId) continue;
      for (const s of other.samples) {
        if (Math.hypot(pt.x - s.x, pt.y - s.y) <= 8) return true;
      }
    }
    return false;
  };

  const dangling = [];
  for (const item of allPts) {
    if (!hitsAnchor(item.start, item.id)) dangling.push(`${item.id} START (${item.start.x.toFixed(0)},${item.start.y.toFixed(0)}) nel vuoto`);
    if (!hitsAnchor(item.end, item.id)) dangling.push(`${item.id} END (${item.end.x.toFixed(0)},${item.end.y.toFixed(0)}) nel vuoto`);
  }
  return { ok: dangling.length === 0, dangling };
}
"""

PIPE_VISIBILITY_CHECK_JS = r"""
() => {
  const svg = document.querySelector('#viewport svg.vector-map');
  if (!svg) return { ok: true, issues: [] };
  const issues = [];
  const topGroups = [...svg.children].filter(el => el.tagName.toLowerCase() === 'g');
  // Ordine atteso in finalizeSvg: [0]=zones, [1]=pipes+dots, [2]=flow-layer, [3]=nodes
  if (topGroups.length >= 4) {
    const zonesG = topGroups[0], pipesG = topGroups[1], flowG = topGroups[2], nodesG = topGroups[3];
    if (!flowG.classList.contains('flow-layer')) {
      issues.push('flow-layer non si trova tra pipes e nodes');
    }
    if (nodesG.querySelector('.arch-room')) {
      issues.push('.arch-room trovato in nodesG: coprirebbe le tubazioni!');
    }
    if (pipesG.querySelectorAll('[data-edge-id]').length === 0) {
      issues.push('Nessun tracciato [data-edge-id] nel layer pipesG');
    }
  }
  for (const p of svg.querySelectorAll('[data-edge-id]')) {
    const cs = getComputedStyle(p);
    const sw = parseFloat(cs.strokeWidth || '0');
    if (cs.stroke === 'none' || sw < 1.5) {
      issues.push(`Tracciato invisibile ${p.getAttribute('data-edge-id')} (stroke=${cs.stroke}, width=${sw})`);
    }
  }
  const diag = svg.getAttribute('data-diagram') || '';
  if (['piano13', 'piano14', 'loc_sala', 'loc_camera1', 'loc_studio', 'loc_camera3'].includes(diag)) {
    const progPaths = [...svg.querySelectorAll('[data-grad-t0]')];
    if (progPaths.length < 2) {
      issues.push(`Transizione progressiva mancante in ${diag} (trovati ${progPaths.length} [data-grad-t0])`);
    }
    const gradCount = svg.querySelectorAll('defs linearGradient').length;
    if (gradCount < 6) {
      issues.push(`Gradienti progressivi insufficienti in ${diag} (${gradCount})`);
    }
  }
  return { ok: issues.length === 0, issues };
}
"""

HEADER_FITS_JS = "() => document.getElementById('theme-btn').getBoundingClientRect().right <= document.querySelector('header').getBoundingClientRect().right + 1"


def check_single_atlas(page, browser):
    def check_view(label):
        end_res = page.evaluate(VOID_ENDPOINT_CHECK_JS)
        assert end_res['ok'], f"Circuito nel vuoto in {label}: {end_res['dangling']}"
        vis_res = page.evaluate(PIPE_VISIBILITY_CHECK_JS)
        assert vis_res['ok'], f"Tracciati coperti in {label}: {vis_res['issues']}"
        for season in ['winter', 'summer', 'peak']:
            page.locator(f'#season-{season}').click()
            res = page.evaluate(OVERLAP_CHECK_JS)
            assert res['ok'], f"Sovrapposizione testo in {label} ({season}): {res['clashes']}"

    assert page.locator('#profile-single').get_attribute('aria-current') == 'page'
    assert page.locator('#profile-attico').get_attribute('href') == 'interna/'
    for width in [1920, 1440, 1280]:
        page.set_viewport_size({'width': width, 'height': 900})
        page.wait_for_function(HEADER_FITS_JS, timeout=3000)
    page.set_viewport_size({'width': 1440, 'height': 900})
    assert page.locator('#step-tab-0').get_attribute('aria-pressed') == 'true'
    assert page.locator('#step-tab-4').count() == 0
    assert page.evaluate('document.documentElement.scrollHeight <= window.innerHeight + 1')
    for target_id in ['cavedio', 'piano', 'controllo']:
        page.locator('#step-tab-0').click()
        page.locator(f'#viewport [data-drill-step="{target_id}"]').first.click()
        assert page.locator(f'#viewport svg[data-diagram="{target_id}"]').count() == 1, f'Drill-down fallito verso {target_id}'
    for step_idx, diag_id in enumerate(['insieme', 'cavedio', 'piano', 'controllo']):
        page.locator(f'#step-tab-{step_idx}').click()
        assert page.locator(f'#viewport svg[data-diagram="{diag_id}"]').count() == 1
        check_view(diag_id)

    power_nodes = page.locator('#viewport [data-open-machine="quadro_qea"]')
    assert power_nodes.count() == 0
    page.locator('#with-power').check()
    assert power_nodes.count() == 2
    page.locator('#with-power').uncheck()
    for experiment in ['heat', 'dry']:
        page.locator(f'#control-tools [data-experiment="{experiment}"]').click()
        assert page.locator('#lab-run').inner_text() == 'Pausa'
        assert 'P13' not in page.locator('#popup-body').inner_text()
        page.locator('#close-popup').click()

    page.locator('#step-tab-2').click()
    for rid in ['loc_sala', 'loc_camera', 'loc_bagno', 'loc_apparati']:
        page.locator(f'#viewport [data-drill-step="{rid}"]').first.click()
        assert page.locator(f'#viewport svg[data-diagram="{rid}"]').count() == 1, f'Vista locale {rid} non aperta'
        assert page.locator(f'#room-subbar button[data-drill-step="{rid}"]').get_attribute('aria-pressed') == 'true'
        check_view(rid)
        page.locator('#sg-back-overview').click()
        assert page.locator('#viewport svg[data-diagram="piano"]').count() == 1

    page.locator('#step-tab-1').click()
    page.locator('#viewport [data-open-machine="valvola_sauter"]').first.click()
    for mid in page.locator('#ms-select option').evaluate_all('opts => opts.map(o => o.value)'):
        page.select_option('#ms-select', mid)
        for index, mode in enumerate(page.locator('#ms-modes button').all()):
            mode.click()
            res = page.evaluate(OVERLAP_CHECK_JS)
            assert res['ok'], f"Spaccato {mid}[{index}]: {res['clashes']}"
    page.keyboard.press('Escape')

    page.locator('#sim-btn').click()
    presets = page.locator('[data-sim-preset]').evaluate_all('els => els.map(e => e.dataset.simPreset)')
    assert 'summer_p14_only' not in presets and len(presets) >= 4
    for preset in presets:
        page.locator(f'[data-sim-preset="{preset}"]').click()
        body = page.locator('#popup-body').inner_text()
        assert 'P14' not in body and 'Studio' not in body, preset
    page.locator('#close-popup').click()

    assert page.locator('#chapter-tab').inner_text() == '📷 5 · Foto'
    page.locator('#chapter-tab').click()
    assert page.locator('#photo-chapter [data-board$="-p14"]').count() == 0
    page.locator('#photo-chapter [data-board="plc-p13"]').click()
    page.wait_for_function("document.querySelector('#board-image').complete && document.querySelector('#board-image').naturalWidth >= 2000")
    page.locator('#board-to-map').click()
    assert page.locator('#viewport svg[data-diagram="piano"]').count() == 1

    for language in ['en', 'zh-CN']:
        page.select_option('#site-language', language)
        assert page.locator('#profile-attico').inner_text().strip() != ''
        for tab in range(4):
            page.locator(f'#step-tab-{tab}').click()
            rooms = page.locator('#room-subbar button[data-drill-step]').evaluate_all(
                'buttons => buttons.map(b => b.dataset.drillStep)') if tab == 2 else []
            for room in rooms or [None]:
                if room:
                    page.locator(f'#room-subbar [data-drill-step="{room}"]').click()
                for season in ['winter', 'summer', 'peak']:
                    page.locator(f'#season-{season}').click()
                    res = page.evaluate(OVERLAP_CHECK_JS)
                    assert res['ok'], f"{language} {room or tab} {season}: {res['clashes']}"
    page.select_option('#site-language', 'it')

    page.set_viewport_size({'width': 780, 'height': 390})
    assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth + 1')
    page.set_viewport_size({'width': 1440, 'height': 900})


def check_http_behaviour(browser):
    """Bandiere, cronologia, tema e cursori: servono via http perché la cronologia non è attiva su file://."""
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *args): pass

    server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(ROOT / 'docs')))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    root = f'http://127.0.0.1:{server.server_port}/'
    heading = lambda page: page.locator('#step-heading').inner_text()
    for path in ['', 'interna/']:
        context = browser.new_context(viewport={'width': 1024, 'height': 768})
        def fresh():
            page = context.new_page()
            page.goto(root + path)
            return page

        page = fresh()
        flags = set()
        for lang in ['it', 'en', 'zh-CN']:
            page.select_option('#site-language', lang)
            page.wait_for_function("getComputedStyle(document.querySelector('#site-language')).backgroundImage.startsWith('url(')")
            flag = page.locator('#site-language').evaluate('el => getComputedStyle(el).backgroundImage')
            assert flag.startswith('url('), (path, lang, flag)
            flags.add(flag)
            videos = page.locator('#sg-videos a').evaluate_all('els => els.map(a => a.href)')
            assert set(videos) == {'https://youtu.be/xxt-tX1yKvs', 'https://youtu.be/PQAzHjAoquI'}, (path, lang, videos)
            assert videos[0].endswith('PQAzHjAoquI' if lang == 'zh-CN' else 'xxt-tX1yKvs'), (path, lang, videos)
            assert page.evaluate("""() => [...document.querySelectorAll('header button, header a, header select')]
                .filter(el => el.offsetWidth).every(el => { const r = el.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth + 1; })"""), (path, lang, 'testata fuori schermo')
        assert len(flags) == 3, (path, flags)
        assert page.locator('#sg-videos').is_visible(), path
        page.locator('#step-tab-1').click()
        assert not page.locator('#sg-videos').is_visible(), path
        page.locator('#step-tab-0').click()
        page.set_viewport_size({'width': 900, 'height': 800})
        page.wait_for_function("(() => { const h = document.querySelector('header'); return h.scrollWidth <= h.clientWidth + 1; })()")
        page.select_option('#site-language', 'it')

        page.locator('#sim-btn').click()
        slider = page.locator('#slider-p13Temp')
        slider.scroll_into_view_if_needed()
        box, start = slider.bounding_box(), float(slider.input_value())
        x, y = box['x'] + 8 + (box['width'] - 16) * (start - 18) / 14, box['y'] + box['height'] / 2
        page.mouse.move(x, y)
        page.mouse.down()
        page.mouse.move(x - 60, y, steps=10)
        page.mouse.up()
        expected = max(18, start - 60 / (box['width'] - 16) * 14)
        assert abs(float(slider.input_value()) - expected) < .6, (path, start, slider.input_value(), expected)
        page.close()

        page = fresh()
        page.locator('#step-tab-1').click()
        view = heading(page)
        page.locator('#sg-drill [data-open-machine]').first.click()
        page.go_back()
        page.locator('#machine-site').wait_for(state='hidden')
        assert heading(page) == view, (path, heading(page))
        page.go_forward()
        page.locator('#machine-site').wait_for(state='visible')
        page.reload()
        page.locator('#machine-site').wait_for(state='visible')
        page.locator('#ms-to-map').click()
        page.locator('#machine-site').wait_for(state='hidden')
        assert heading(page) == view, (path, heading(page))
        page.close()

        page = fresh()
        page.locator('#chapter-tab').click()
        page.locator('#tags-btn').click()
        page.locator('[data-locate-tag]').click()
        page.locator('#viewport').wait_for(state='visible')
        page.locator('#theme-btn').click()
        theme = page.evaluate('document.documentElement.dataset.theme')
        page.locator('#profile-single' if path else '#profile-attico').click()
        page.wait_for_load_state()
        assert page.evaluate('document.documentElement.dataset.theme') == theme, path
        context.close()
    server.shutdown()


def main():
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel='msedge', headless=False)
        page = browser.new_page(viewport={'width': 1440, 'height': 900})
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.goto(SINGLE_URI, wait_until='domcontentloaded')
        check_single_atlas(page, browser)
        assert not errors, f'Errori JS nell’atlante singolo piano: {errors}'
        page.goto(INDEX_URI, wait_until='domcontentloaded')
        assert page.locator('#profile-attico').get_attribute('aria-current') == 'page'
        assert page.locator('#profile-single').get_attribute('href') == '../'
        page.wait_for_function(HEADER_FITS_JS, timeout=3000)

        # 1. Verifica che la Home Page sia Livello 0 · Vista d'Insieme a Blocchi senza scroll pagina
        assert page.locator('#step-tab-0').get_attribute('aria-pressed') == 'true', 'La Home Page deve essere Insieme a Blocchi'
        assert page.locator('#viewport svg[data-diagram="insieme"]').count() == 1
        assert page.locator('#sg-back-overview').is_hidden(), 'In Livello 0 il pulsante Torna a Insieme deve essere nascosto'
        assert page.evaluate('document.documentElement.scrollHeight <= window.innerHeight + 1'), 'Overflow verticale pagina'
        assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth + 1'), 'Overflow orizzontale pagina'

        # 1b. Verifica Drill-Down cliccando direttamente ciascun blocco SVG nella Vista d'Insieme -> apre la relativa vista e risale!
        for target_id in ['cavedio', 'piano14', 'piano13', 'controllo']:
            assert page.locator('#viewport svg[data-diagram="insieme"]').count() == 1
            page.locator(f'#viewport [data-drill-step="{target_id}"]').first.click()
            assert page.locator(f'#viewport svg[data-diagram="{target_id}"]').count() == 1, f'Drill-down fallito verso {target_id}'
            assert page.locator('#sg-back-overview').is_visible()
            assert page.locator('#side-guide .sg-how-card').count() >= 3
            assert page.locator('#sg-photos').is_visible() == (target_id == 'cavedio')
            if target_id == 'cavedio':
                for board in ['flow', 'parts']:
                    page.locator(f'#sg-photos [data-board="{board}"]').click()
                    assert page.locator('#photo-chapter').is_visible()
                    assert page.locator(f'#photo-chapter [data-board="{board}"]').get_attribute('aria-pressed') == 'true'
                    page.wait_for_function("document.querySelector('#board-image').naturalWidth >= 2000")
                    page.locator('#board-zoom').click()
                    viewer = page.locator('#board-viewer')
                    assert viewer.evaluate('el => el.matches(":modal") && el.clientWidth === innerWidth && el.clientHeight === innerHeight')
                    assert page.locator('#board-full-image').get_attribute('alt') == page.locator('#board-image').get_attribute('alt')
                    page.locator('#board-full-image').click()
                    assert not viewer.is_visible()
                    assert len(page.context.pages) == 1
                    page.locator('#board-to-map').click()
            page.locator('#sg-back-overview').click()

        # 2. Controlla tutte le 5 viste macro + tutte le 8 viste reali dei locali x 3 regimi = 39 viste senza sovrapposizioni!
        for step_idx, diag_id in [(0, 'insieme'), (1, 'cavedio'), (2, 'piano13'), (3, 'piano14'), (4, 'controllo')]:
            page.locator(f'#step-tab-{step_idx}').click()
            assert page.locator(f'#viewport svg[data-diagram="{diag_id}"]').count() == 1
            end_res = page.evaluate(VOID_ENDPOINT_CHECK_JS)
            assert end_res['ok'], f" Circuito aperto/nel vuoto in {diag_id}: {end_res['dangling']}"
            vis_res = page.evaluate(PIPE_VISIBILITY_CHECK_JS)
            assert vis_res['ok'], f"Tracciati non visibili/coperti in {diag_id}: {vis_res['issues']}"
            for season in ['winter', 'summer', 'peak']:
                page.locator(f'#season-{season}').click()
                res = page.evaluate(OVERLAP_CHECK_JS)
                assert res['ok'], f"Sovrapposizione testo in {diag_id} ({season}): {res['clashes']}"
                flow_items = page.locator('#viewport .flow-layer > *').count()
                assert flow_items >= 2, f'Animazione flussi assente in {diag_id} ({season})'

        # 2a-bis. Verifica Zoom Semantico sui singoli locali reali (P13 + P14): clic sulla pianta -> vista locale dedicata -> zero linee nel vuoto -> ritorno!
        panel = page.locator('#viewport')
        power_nodes = panel.locator('[data-open-machine="quadro_qea"]')
        assert power_nodes.count() == 0 and panel.locator('[data-edge-id^="ctrl-q"]').count() == 0
        page.locator('#with-power').check()
        assert power_nodes.count() == 2 and panel.locator('[data-edge-id^="ctrl-q"]').count() >= 5
        page.locator('#with-power').uncheck()
        assert power_nodes.count() == 0
        for experiment, idle, active in [('heat', 'senza richiesta', 'OUT1'), ('dry', 'aperto', 'ID2 · il RNW')]:
            page.locator(f'#control-tools [data-experiment="{experiment}"]').click()
            assert page.locator('#lab-run').inner_text() == 'Pausa'
            page.locator('#lab-pulse').click()
            assert '60 s' in page.locator('#lab-action').inner_text()
            page.wait_for_function("v => document.querySelector('#lab-action').textContent.includes(v)", arg=active)
            page.wait_for_function("v => document.querySelector('#lab-action').textContent.includes(v)", arg=idle)
            page.locator('#lab-run').click()
            assert len(page.locator('#lab-chart polyline').get_attribute('points').split()) > 2
            page.locator('#lab-reset').click()
            assert page.locator('#lab-reading').inner_text().startswith('0 min')
            if experiment == 'heat':
                page.wait_for_function("document.querySelector('#lab-chart circle').cx.baseVal.value === 522", timeout=40000)
                page.wait_for_function("""document.querySelector('#lab-reading').textContent.startsWith('61 min') &&
                    document.querySelector('#lab-chart circle').cx.baseVal.value === 42 &&
                    document.querySelector('#lab-chart polyline').points.length === 1""")
            page.locator('#close-popup').click()

        for tab_idx, floor_id, room_ids in [
            (2, 'piano13', ['loc_sala', 'loc_disimpegno_p13', 'loc_bagno1', 'loc_camera1']),
            (3, 'piano14', ['loc_studio', 'loc_vano_p14', 'loc_bagno2', 'loc_camera3'])
        ]:
            page.locator(f'#step-tab-{tab_idx}').click()
            assert page.locator('#room-subbar').is_visible(), f'Subbar locali mancante su {floor_id}'
            for rid in room_ids:
                # Clicca il locale direttamente sulla planimetria SVG
                page.locator(f'#viewport [data-drill-step="{rid}"]').first.click()
                assert page.locator(f'#viewport svg[data-diagram="{rid}"]').count() == 1, f'Mancata apertura vista locale {rid}'
                assert page.locator(f'#step-tab-{tab_idx}').get_attribute('aria-pressed') == 'true', 'Il tab del piano deve restare attivo dentro il locale'
                assert page.locator(f'#room-subbar button[data-drill-step="{rid}"]').get_attribute('aria-pressed') == 'true'
                end_res = page.evaluate(VOID_ENDPOINT_CHECK_JS)
                assert end_res['ok'], f"Circuito aperto/nel vuoto nel locale {rid}: {end_res['dangling']}"
                vis_res = page.evaluate(PIPE_VISIBILITY_CHECK_JS)
                assert vis_res['ok'], f"Tracciati non visibili/coperti nel locale {rid}: {vis_res['issues']}"
                for season in ['winter', 'summer', 'peak']:
                    page.locator(f'#season-{season}').click()
                    res = page.evaluate(OVERLAP_CHECK_JS)
                    assert res['ok'], f"Sovrapposizione testo nel locale {rid} ({season}): {res['clashes']}"
                # Risali alla planimetria del piano tramite il pulsante contestuale
                page.locator('#sg-back-overview').click()
                assert page.locator(f'#viewport svg[data-diagram="{floor_id}"]').count() == 1

        # 2b. Verifica Pan & Zoom e pulsante Tutta larghezza sulla vista Cavedio Tecnico
        page.locator('#step-tab-1').click()
        assert page.locator('#room-subbar').is_hidden(), 'Su Cavedio la subbar dei locali di piano deve essere nascosta'
        vb_initial = page.locator('#viewport svg.vector-map').get_attribute('viewBox')
        assert vb_initial == '0.0 0.0 1520.0 880.0', f'ViewBox iniziale Cavedio inatteso: {vb_initial}'

        page.locator('#pz-in').click()
        page.mouse.move(520, 420)
        page.mouse.wheel(0, -240)
        vb_zoomed = page.locator('#viewport svg.vector-map').get_attribute('viewBox')
        assert vb_zoomed != vb_initial, 'Lo zoom non ha aggiornato il viewBox'

        vis_center = page.evaluate("""() => {
          const vp = document.getElementById('viewport').getBoundingClientRect();
          for (const el of document.querySelectorAll('#viewport [data-open-machine]')) {
            const r = el.getBoundingClientRect();
            const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
            if (r.width > 20 && cx > vp.left + 80 && cx < vp.right - 140 && cy > vp.top + 80 && cy < vp.bottom - 100) {
              return { x: cx, y: cy };
            }
          }
          return { x: vp.left + vp.width / 2, y: vp.top + vp.height / 2 };
        }""")
        sx, sy = vis_center['x'], vis_center['y']
        page.mouse.move(sx, sy)
        page.mouse.down()
        page.mouse.move(sx - 120, sy - 70, steps=8)
        page.mouse.up()
        vb_panned = page.locator('#viewport svg.vector-map').get_attribute('viewBox')
        assert vb_panned != vb_zoomed, f'Il trascinamento Pan non ha traslato la mappa ({vb_panned} == {vb_zoomed})'
        assert page.locator('#machine-site').is_hidden(), 'Il trascinamento Pan non deve aprire lo spaccato per errore'

        page.locator('[data-cam-id="fit"]').click()
        assert page.locator('[data-cam-id="fit"]').get_attribute('aria-pressed') == 'true'
        assert page.locator('#pz-readout').inner_text() == '100%'

        # Toggle Tutta larghezza / Mostra spiegazione
        page.locator('#toggle-guide-btn').click()
        assert page.locator('#side-guide').is_hidden()
        page.locator('#toggle-guide-btn').click()
        assert page.locator('#side-guide').is_visible()

        page.select_option('#pz-layer', 'hyd')
        assert page.locator('#viewport svg.vector-map').get_attribute('data-layer-filter') == 'hyd'
        page.select_option('#pz-layer', 'elec')
        assert page.locator('#viewport svg.vector-map').get_attribute('data-layer-filter') == 'elec'
        page.select_option('#pz-layer', 'all')

        # Tema scuro / chiaro
        page.locator('#theme-btn').click()
        assert page.evaluate('document.documentElement.getAttribute("data-theme")') in ('dark', 'light')
        page.locator('#theme-btn').click()

        # 3. Drill-Down Livello 1 -> Livello 2: clic su SAUTER nel Cavedio apre lo spaccato interno e mostra "Torna a Cavedio Tecnico"
        page.locator('#viewport [data-open-machine="valvola_sauter"]').first.click()
        assert not page.locator('#machine-site').is_hidden(), 'Il clic sul componente deve aprire subito lo spaccato interno'
        assert 'Cavedio Tecnico' in page.locator('#ms-to-map').inner_text()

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
            for tab in ['photos', 'logic', 'config', 'organs']:
                page.locator(f'#ms-tab-{tab}').click()
                if tab == 'photos':
                    imgs_ok = page.evaluate("""() => {
                      const imgs = [...document.querySelectorAll('#ms-panel-content .ms-photo-card img')];
                      return imgs.length >= 2 && imgs.every(i => i.complete && i.naturalWidth >= 300);
                    }""")
                    assert imgs_ok, f'Foto non caricate correttamente nel tab Foto per {mid}'
                else:
                    assert len(page.locator('#ms-panel-content').inner_text().strip()) > 30
            # Verifica anche la striscia rapida di miniature e il Lightbox ingrandibile
            quick_ok = page.evaluate("""() => {
              const imgs = [...document.querySelectorAll('#ms-quick-photos img')];
              return imgs.length >= 2 && imgs.every(i => i.complete && i.naturalWidth >= 300);
            }""")
            assert quick_ok, f'Miniature rapide non caricate per {mid}'
        # Testa apertura/scorrimento/chiusura Lightbox fotografico senza uscire dallo spaccato
        page.locator('#ms-quick-photos [data-open-photo="0"]').click()
        assert page.locator('#photo-dialog').evaluate('d => d.open'), 'Il Lightbox foto non si è aperto'
        assert page.evaluate('document.getElementById("pd-img").complete && document.getElementById("pd-img").naturalWidth >= 400')
        page.locator('#pd-next').click()
        assert page.locator('#pd-counter').inner_text().startswith('2 /')
        page.keyboard.press('Escape')
        assert not page.locator('#photo-dialog').evaluate('d => d.open'), 'Esc deve chiudere prima il Lightbox foto'
        assert not page.locator('#machine-site').is_hidden(), 'Chiuso il Lightbox, lo spaccato deve restare aperto'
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

        # 5. Verifica Esploratore Sigle e localizzazione automatica nella vista dedicata (es. COL13 -> Piano 13)
        page.locator('#tags-btn').click()
        page.locator('[data-select-tag="COL13"]').click()
        page.locator('[data-locate-tag="COL13"]').click()
        assert page.locator('#viewport svg[data-diagram="piano13"]').count() == 1
        assert page.locator('#viewport .highlighted').count() >= 1

        # Cambio lingua a caldo: conserva vista e stagione; localizza anche le tavole.
        page.locator('#step-tab-1').click()
        page.locator('#season-winter').click()
        italian_title = page.locator('#step-heading').inner_text()
        italian_map = page.locator('#viewport svg text').all_text_contents()
        for language in ['en', 'zh-CN', 'it']:
            page.locator('#step-tab-1').click()
            page.locator('#season-winter').click()
            page.select_option('#site-language', language)
            assert page.locator('html').get_attribute('lang') == language
            assert page.locator('#viewport svg[data-diagram="cavedio"]').count() == 1
            assert page.locator('#season-winter').get_attribute('aria-pressed') == 'true'
            assert (page.locator('#step-heading').inner_text() == italian_title) == (language == 'it')
            assert (page.locator('#viewport svg text').all_text_contents() == italian_map) == (language == 'it')
            suffix = '' if language == 'it' else '-' + language
            page.locator('#chapter-tab').click()
            for board, stem in [('flow', 'flussi'), ('parts', 'componenti-temperature')]:
                page.locator(f'#photo-chapter [data-board="{board}"]').click()
                src = page.locator('#board-image').get_attribute('src')
                assert src == f'../media/cavedio-{stem}{suffix}.webp' and (ROOT / 'docs' / 'interna' / src).is_file()
            page.locator('#board-to-map').click()
            if language != 'it':
                def check_labels(context):
                    result = page.evaluate(OVERLAP_CHECK_JS)
                    assert result['ok'], f"{language} {context}: {result.get('clashes', result)}"

                for tab in range(5):
                    page.locator(f'#step-tab-{tab}').click()
                    substeps = page.locator('#room-subbar button[data-drill-step]').evaluate_all(
                        'buttons => buttons.map(b => b.dataset.drillStep)') if tab in (2, 3) else []
                    for step in substeps or [None]:
                        if step:
                            page.locator(f'#room-subbar [data-drill-step="{step}"]').click()
                        for season in ['winter', 'summer', 'peak']:
                            page.locator(f'#season-{season}').click()
                            check_labels((step or tab, season))
                page.locator('#step-tab-1').click()
                page.locator('#viewport [data-open-machine="valvola_sauter"]').first.click()
                for mid in machine_ids:
                    page.select_option('#ms-select', mid)
                    for index, mode in enumerate(page.locator('#ms-modes button').all()):
                        mode.click()
                        check_labels((mid, index))
                page.keyboard.press('Escape')
        page.select_option('#site-language', 'zh-CN')
        page.reload()
        assert page.locator('#site-language').input_value() == 'zh-CN'
        page.select_option('#site-language', 'it')

        # 6. Verifica viewport mobile landscape (780x390) e avviso rotazione portrait (390x844)
        page.set_viewport_size({'width': 780, 'height': 390})
        assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth + 1')
        page.set_viewport_size({'width': 390, 'height': 844})
        assert page.locator('#orientation').is_visible()
        page.locator('#chapter-tab').click()
        page.locator('#photo-chapter [data-board="parts"]').click()
        assert page.locator('#board-image').is_visible()
        page.locator('#board-image').click()
        assert page.locator('#board-viewer').bounding_box() == {'x': 0, 'y': 0, 'width': 390, 'height': 844}
        page.keyboard.press('Escape')
        assert not page.locator('#board-viewer').is_visible()
        touch = browser.new_page(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True)
        touch.goto(INDEX_URI + '#foto')
        touch.locator('#photo-chapter [data-board="plc-p14"]').tap()
        touch.locator('#board-image').tap()
        touch.locator('#board-full-image').tap()
        assert touch.locator('#board-pan').evaluate('el => el.scrollWidth > el.clientWidth && el.scrollTop > 0')
        touch.locator('#board-dismiss').tap()
        assert not touch.locator('#board-viewer').is_visible()
        touch.close()
        assert not page.locator('#orientation').is_visible()
        page.locator('#board-to-map').click()
        assert page.locator('#orientation').is_visible()
        page.set_viewport_size({'width': 1440, 'height': 900})
        page.wait_for_function("document.querySelector('#chapter-tab').innerText === '📷 6 · Foto'")
        for kind in ['collettore', 'plc']:
            for floor in [13, 14]:
                board = f'{kind}-p{floor}'
                page.locator('#chapter-tab').click()
                page.locator(f'#photo-chapter [data-board="{board}"]').click()
                page.wait_for_function(
                    """name => { const img = document.querySelector('#board-image');
                    return img.currentSrc.endsWith('/' + name + '.webp') && img.complete && img.naturalWidth >= 2000; }""",
                    arg=board)
                page.locator('#board-to-map').click()
                assert page.locator(f'#viewport svg[data-diagram="piano{floor}"]').is_visible()

        check_http_behaviour(browser)
        assert not errors, f'Errori JS rilevati: {errors}'
        print('VERIFICA COMPLETA MS EDGE SUPERATA: 5 Viste Drill-Down (Insieme, Cavedio, P13, P14, Controllo), 12 spaccati interni, 0 incroci e 0 sovrapposizioni OK!', flush=True)
        page.close()
        browser.close()
    import os
    os._exit(0)

if __name__ == '__main__':
    main()
