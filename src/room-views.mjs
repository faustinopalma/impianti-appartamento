// Generatore delle 8 viste dedicate ad alta aderenza reale dei singoli locali e vani tecnici (Livello 2 · Zoom Semantico sui Locali):
// Tutti i circuiti idraulici e aeraulici sono rappresentati come ANELLI CHIUSI completi (mandata + ritorno sul rispettivo collettore/plenum),
// senza linee che terminano nel vuoto e senza la vecchia scala a chiocciola.

export function renderRoomView(stepKey, ctx) {
  const {
    single = false, season, isWinter, isSummer, isPeak, supT, retT,
    esc, line, makeGrad, jDot, pill, ctaBtn, wrapNode, wrapDrill, rotor, finalizeSvg
  } = ctx;

  const W = 1560, H = 880;
  let zones = '', pipes = '', nodes = '', dots = '';

  // Disegna bocchetta lineare a alette 300x150 o 200x150 vista dal vivo a parete/veletta (testi sempre sotto o a lato, mai attraversati dai canali)
  const airGrille = (x, y, w, h, code, sub, tone = 'success', labelPos = 'below') => {
    let g = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="var(--cp-surface)" stroke="var(--cp-${tone})" stroke-width="2"/>`;
    g += `<rect x="${x + 6}" y="${y + 6}" width="${w - 12}" height="${h - 12}" rx="3" fill="var(--cp-surface-soft)" stroke="var(--cp-border-strong)" stroke-width="1"/>`;
    for (let ly = y + 12; ly < y + h - 10; ly += 7) {
      g += `<line x1="${x + 10}" y1="${ly}" x2="${x + w - 10}" y2="${ly}" stroke="var(--cp-border-strong)" stroke-width="1.4"/>`;
    }
    if (labelPos === 'above') {
      g += `<text class="svg-label svg-temp" x="${x + w / 2}" y="${y - 7}" font-size="10.6" text-anchor="middle">${esc(code)}</text>`;
      if (sub) g += `<text class="svg-label svg-sub" x="${x + w / 2}" y="${y + h + 15}" font-size="9.8" text-anchor="middle">${esc(sub)}</text>`;
    } else {
      g += `<text class="svg-label svg-temp" x="${x + w / 2}" y="${y + h + 14}" font-size="10.4" text-anchor="middle">${esc(code)}</text>`;
      if (sub) g += `<text class="svg-label svg-sub" x="${x + w / 2}" y="${y + h + 28}" font-size="9.5" text-anchor="middle">${esc(sub)}</text>`;
    }
    return g;
  };

  // Disegna placca murale 503 realistica della sonda NewtOhm SND-mTH
  const wallProbe503 = (x, y, title, mbCode, setpointTxt, tagList = 'SND MBUS') => {
    const inner =
      `<rect class="machine-card" x="${x}" y="${y}" width="188" height="114" rx="12"/>` +
      `<rect x="${x + 14}" y="${y + 16}" width="66" height="44" rx="6" fill="var(--cp-surface-soft)" stroke="var(--cp-border-strong)" stroke-width="1.8"/>` +
      `<rect x="${x + 24}" y="${y + 24}" width="46" height="28" rx="3" fill="var(--cp-surface)" stroke="var(--cp-border)" stroke-width="1.2"/>` +
      // Feritoie reali micro-ventilazione su placca 503
      `<line x1="${x + 30}" y1="${y + 31}" x2="${x + 64}" y2="${y + 31}" stroke="var(--cp-border-strong)" stroke-width="1.5"/>` +
      `<line x1="${x + 30}" y1="${y + 37}" x2="${x + 64}" y2="${y + 37}" stroke="var(--cp-border-strong)" stroke-width="1.5"/>` +
      `<line x1="${x + 30}" y1="${y + 43}" x2="${x + 64}" y2="${y + 43}" stroke="var(--cp-border-strong)" stroke-width="1.5"/>` +
      `<circle cx="${x + 63}" cy="${y + 27}" r="2.2" fill="var(--cp-success)"/>` +
      `<text class="svg-label svg-title" x="${x + 132}" y="${y + 31}" font-size="12" text-anchor="middle">${esc(title)}</text>` +
      `<text class="svg-label svg-temp" x="${x + 132}" y="${y + 49}" font-size="10.4" text-anchor="middle">${esc(mbCode)}</text>` +
      `<text class="svg-label svg-sub" x="${x + 94}" y="${y + 78}" font-size="10.2" text-anchor="middle">${esc(setpointTxt)}</text>` +
      pill(x + 94, y + 98, 'Placca 503 · T + UR', 9.6);
    return wrapNode('pannello_epj_sonde', 1, tagList, `${title} (${mbCode}) · Clicca per spaccato interno sonda`, inner);
  };

  // Disegna stratigrafia pavimento in spaccato trasparente (Parquet/Gres + Massetto + Isolante bugnato Kilma Super Strong)
  const floorSlabBox = (x, y, w, h, surfaceLabel, active = true) => {
    let s = `<g opacity="${active ? '1' : '.62'}">`;
    s += `<rect class="machine-card" x="${x}" y="${y}" width="${w}" height="${h}" rx="14"/>`;
    s += `<rect x="${x + 10}" y="${y + 36}" width="${w - 20}" height="${h - 46}" rx="10" fill="var(--cp-surface-soft)" stroke="var(--cp-border)" stroke-width="1.3"/>`;
    // Trama listoni parquet / fughe piastrelle in semitrasparenza
    for (let px = x + 90; px < x + w - 30; px += 96) {
      s += `<line x1="${px}" y1="${y + 38}" x2="${px}" y2="${y + h - 12}" stroke="var(--cp-border)" stroke-width="1" stroke-dasharray="10 8" opacity=".55"/>`;
    }
    s += `<text class="svg-label svg-title" x="${x + 22}" y="${y + 24}" font-size="13">${esc(surfaceLabel)}</text>`;
    s += `</g>`;
    return s;
  };

  // Genera serpentina planare singola tra collettore superiore ySup e collettore inferiore yRet con cambio di colore progressivo lungo la lunghezza!
  const addFloorLoop = (idPrefix, x0, x1, ySup, yRet, active, label, loopGroupSup, loopGroupRet) => {
    const yA = ySup + 22, yB = ySup + 54, yC = ySup + 86, yD = ySup + 118;
    pipes += line(`${idPrefix}-in`, [[x0, ySup], [x0, yA], [x1 - 18, yA], [x1 - 18, yB], [x0 + 18, yB], [x0 + 18, yC], [x1, yC], [x1, yD], [x0 + 34, yD], [x0 + 34, yRet]],
      supT, retT, { groupId: loopGroupSup || `${idPrefix}-g`, thin: true, animated: active, dim: !active, marker: false, exchangeIdx: [1, 8] });
    if (loopGroupRet && loopGroupRet !== loopGroupSup) {
      dots += jDot(x0, ySup, active ? supT : 'border-strong');
      dots += jDot(x0 + 34, yRet, active ? retT : 'border-strong');
    }
    nodes += `<g style="pointer-events:none"><rect x="${(x0 + x1) / 2 - 66}" y="${ySup + 60}" width="132" height="20" rx="5" fill="var(--cp-surface)" stroke="var(--cp-border)" stroke-width="1"/><text class="svg-label svg-temp" x="${(x0 + x1) / 2}" y="${ySup + 74}" font-size="10" text-anchor="middle">${esc(label)}</text></g>`;
  };

  // Disegna scaldasalviette elettrico autonomo IRSAP Ares nei bagni
  const towelWarmer = (x, y) => {
    let g = `<g class="out-of-scope" style="opacity:.72">`;
    g += `<rect x="${x}" y="${y}" width="84" height="156" rx="8" fill="var(--cp-surface)" stroke="var(--cp-border-strong)" stroke-width="1.6" stroke-dasharray="4 3"/>`;
    g += `<line x1="${x + 16}" y1="${y + 14}" x2="${x + 16}" y2="${y + 132}" stroke="var(--cp-border-strong)" stroke-width="4" stroke-linecap="round"/>`;
    g += `<line x1="${x + 68}" y1="${y + 14}" x2="${x + 68}" y2="${y + 132}" stroke="var(--cp-border-strong)" stroke-width="4" stroke-linecap="round"/>`;
    for (let ry = y + 22; ry <= y + 122; ry += 14) {
      g += `<line x1="${x + 16}" y1="${ry}" x2="${x + 68}" y2="${ry}" stroke="var(--cp-border-strong)" stroke-width="2.6"/>`;
    }
    g += `<rect x="${x + 60}" y="${y + 134}" width="16" height="14" rx="3" fill="var(--cp-border-strong)"/>`;
    g += `<text class="svg-label svg-sub" x="${x + 42}" y="${y - 8}" font-size="9.8" text-anchor="middle">IRSAP Ares 230V</text>`;
    g += `<text class="svg-label svg-sub" x="${x + 42}" y="${y + 170}" font-size="9.2" text-anchor="middle">(Elettrico autonomo)</text>`;
    g += `</g>`;
    return g;
  };

  // Morsetto/terminale di continuità impiantistica (collega in modo chiuso ogni circuito al locale/collettore adiacente senza mai finire nel vuoto)
  const portBox = (x, y, w, h, targetStep, title, sub, tags = '') =>
    wrapDrill(targetStep, tags, `${title} · ${sub}`,
      `<rect class="drill-frame" x="${x}" y="${y}" width="${w}" height="${h}" rx="10"/>` +
      `<text class="svg-label svg-title" x="${x + w / 2}" y="${y + h / 2 - (sub ? 4 : -4)}" font-size="10.8" text-anchor="middle">${esc(title)}</text>` +
      (sub ? `<text class="svg-label svg-sub" x="${x + w / 2}" y="${y + h / 2 + 12}" font-size="9.4" text-anchor="middle">${esc(sub)}</text>` : '')
    );

  // Barra inferiore di navigazione "cammina tra i locali adiacenti"
  const navDoorBar = (backStep, backLabel, links) => {
    let b = wrapDrill(backStep, '', backLabel, ctaBtn(168, 854, backLabel, 268, 30, 11.8));
    links.forEach((lk, idx) => {
      const cx = 520 + idx * 330;
      b += wrapDrill(lk.step, lk.tags || '', lk.label,
        `<rect class="drill-frame" x="${cx - 152}" y="838" width="304" height="32" rx="16"/>` +
        `<text class="svg-label svg-title" x="${cx}" y="859" font-size="11.8" text-anchor="middle">${esc(lk.label)}</text>`
      );
    });
    return b;
  };

  // ============================================================================
  // 1) P13 · SALA / SOGGIORNO (h. 5,80 m + Scala) + ANGOLO COTTURA + RIPOSTIGLIO
  // ============================================================================
  if (stepKey === 'loc_sala') {
    zones += `<text class="svg-label svg-title" x="42" y="28" font-size="15.5">PIANO 13 · Dettaglio Locale: SALA / SOGGIORNO e ANGOLO COTTURA (29,1 m²)</text>`;
    zones += `<text class="svg-label svg-sub" x="1518" y="28" font-size="11.8" text-anchor="end">4 anelli pavimento (OUT 8) · Display EPJgraph CANbus · 2 bocchette aria 300×150 (M220 + M170)</text>`;

    // 1. SX: Apparati elettrici e di regolazione collegati a parte (QE-A + PLC P13)
    zones += `<rect class="zone-box" x="40" y="48" width="308" height="534" rx="16"/>`;
    zones += `<text class="zone-caption" x="194" y="74" text-anchor="middle">Apparati Elettrici e Controllo (a parte)</text>`;

    nodes += wrapNode('quadro_qea', isWinter ? 0 : 1, 'Q3 Q4 TR3', 'Quadro Elettrico Generale Appartamento QE-A',
      `<rect class="machine-card" x="62" y="92" width="264" height="154" rx="12"/>` +
      `<text class="svg-label svg-title" x="194" y="116" font-size="12.8" text-anchor="middle">Quadro Elettrico QE-A (a muro)</text>` +
      `<rect class="machine-sub" x="78" y="128" width="70" height="68" rx="6"/>` +
      `<text class="svg-label svg-temp" x="113" y="152" font-size="10.5" text-anchor="middle">Q3</text>` +
      `<text class="svg-label svg-sub" x="113" y="170" font-size="9.4" text-anchor="middle">DOMO 43</text>` +
      `<rect class="machine-sub" x="159" y="128" width="70" height="68" rx="6"/>` +
      `<text class="svg-label svg-temp" x="194" y="152" font-size="10.5" text-anchor="middle">TR3</text>` +
      `<text class="svg-label svg-sub" x="194" y="170" font-size="9.4" text-anchor="middle">24V SELV</text>` +
      `<rect class="machine-sub" x="240" y="128" width="70" height="68" rx="6"/>` +
      `<text class="svg-label svg-temp" x="275" y="152" font-size="10.5" text-anchor="middle">Q4</text>` +
      `<text class="svg-label svg-sub" x="275" y="170" font-size="9.4" text-anchor="middle">3×RNW</text>` +
      pill(194, 222, '230V → 24V AC/DC SELV', 10)
    );

    nodes += wrapNode('plc_evco', 0, 'PLC13 BMS', 'PLC EVCO c-pro 3 P13 (43 I/O · Scatola incasso arancione)',
      `<rect class="machine-card" x="62" y="282" width="264" height="156" rx="12"/>` +
      `<rect x="74" y="294" width="240" height="96" rx="8" fill="var(--cp-warning)" fill-opacity=".16" stroke="var(--cp-warning)" stroke-width="1.6"/>` +
      `<rect x="90" y="310" width="208" height="64" rx="6" fill="var(--cp-surface)" stroke="var(--cp-border-strong)" stroke-width="1.6"/>` +
      `<rect x="104" y="324" width="180" height="34" rx="4" fill="var(--cp-text)"/>` +
      `<circle cx="116" cy="335" r="3" fill="var(--cp-success)"/><circle cx="116" cy="346" r="3" fill="var(--cp-accent)"/>` +
      `<text x="202" y="346" font-family="Segoe UI,sans-serif" font-size="12.5" font-weight="800" fill="var(--cp-bg)" text-anchor="middle">EVCO c-pro 3 · 43 I/O</text>` +
      `<text class="svg-label svg-sub" x="194" y="408" font-size="10.2" text-anchor="middle">Scatola incasso P13 · Slave BMS #62</text>` +
      pill(194, 424, 'Regolatore Master P13', 9.8)
    );

    // Nota di collegamento elettrico / bus
    zones += `<rect x="74" y="464" width="240" height="96" rx="10" fill="var(--cp-surface)" stroke="var(--cp-border)" stroke-width="1.3"/>` +
      `<text class="svg-label svg-title" x="194" y="492" font-size="10.8" text-anchor="middle">Alimentazione + CANbus</text>` +
      `<text class="svg-label svg-sub" x="194" y="514" font-size="9.8" text-anchor="middle">QE-A (TR3 24V SELV) alimenta</text>` +
      `<text class="svg-label svg-sub" x="194" y="532" font-size="9.8" text-anchor="middle">PLC P13 e display EPJgraph</text>`;

    // 2. CENTRO: Parete Soggiorno a Doppia Altezza (h. 5,80 m) + Display EPJgraph (nessuna scala a chiocciola)
    zones += `<rect class="zone-box" x="364" y="48" width="528" height="534" rx="16"/>`;
    zones += `<text class="zone-caption" x="628" y="74" text-anchor="middle">Zona Soggiorno · Volume a Doppia Altezza (h. 5,80 m)</text>`;

    // Affaccio soppalco P14 in alto + salita aria calda/umida per convezione
    if (single) {
      zones += `<rect x="386" y="88" width="484" height="104" rx="12" fill="var(--cp-surface)" stroke="var(--cp-border-strong)" stroke-width="1.6"/>` +
        `<text class="svg-label svg-title" x="628" y="120" font-size="12.6" text-anchor="middle">Soggiorno e Pranzo · Zona Giorno</text>` +
        `<text class="svg-label svg-sub" x="628" y="146" font-size="10.4" text-anchor="middle">Il display EPJgraph misura T e UR della zona giorno</text>` +
        `<text class="svg-label svg-sub" x="628" y="166" font-size="10.4" text-anchor="middle">e comanda il RNW 1 tramite il PLC</text>`;
    } else nodes += wrapDrill('loc_studio', 'Z14', 'Apri Vista Reale Studio / Soppalco Piano 14 soprastante',
      `<rect class="drill-frame" x="386" y="88" width="484" height="104" rx="12"/>` +
      `<line x1="398" y1="164" x2="858" y2="164" stroke="var(--cp-border-strong)" stroke-width="3"/>` +
      Array.from({ length: 16 }, (_, i) => `<line x1="${414 + i * 28}" y1="132" x2="${414 + i * 28}" y2="164" stroke="var(--cp-border-strong)" stroke-width="1.6"/>`).join('') +
      `<text class="svg-label svg-title" x="546" y="116" font-size="12.6" text-anchor="middle">Proiezione Soppalco Piano 14 (Studio)</text>` +
      `<text class="svg-label svg-sub" x="628" y="182" font-size="10" text-anchor="middle">Moto convettivo naturale P13 → P14 attraverso il doppio volume h. 5,80 m</text>` +
      ctaBtn(772, 114, '▴ Vai a Studio P14', 164, 26, 11.2)
    );

    // Display Touch EVCO EPJgraph a parete (altezza uomo ~1,50 m) + Spiegazione volume soggiorno
    nodes += wrapNode('pannello_epj_sonde', 0, 'EPJ CAN', 'Pannello Touch EVCO EPJgraph in Sala (comando P13 + P14 e sonda Sala)',
      `<rect class="machine-card" x="392" y="256" width="248" height="196" rx="14"/>` +
      `<rect x="412" y="274" width="208" height="118" rx="10" fill="var(--cp-surface-soft)" stroke="var(--cp-border-strong)" stroke-width="2"/>` +
      `<rect x="426" y="286" width="180" height="94" rx="6" fill="var(--cp-text)"/>` +
      `<text x="516" y="308" font-family="Segoe UI,sans-serif" font-size="11" font-weight="700" fill="var(--cp-success)" text-anchor="middle">DOMO · P13 SALA [CAN]</text>` +
      `<text x="516" y="334" font-family="Consolas,monospace" font-size="18" font-weight="700" fill="var(--cp-bg)" text-anchor="middle">${isWinter ? '21,5 °C · 44% UR' : (isPeak ? '25,8 °C · 63% UR' : '22,4 °C · 46,8%')}</text>` +
      `<text x="516" y="354" font-family="Consolas,monospace" font-size="10.4" fill="var(--cp-warning)" text-anchor="middle">${isWinter ? 'Inverno · Mandata 38,6 °C' : 'Rugiada 11,7 °C · Anti-cond.'}</text>` +
      `<text x="516" y="371" font-family="Segoe UI,sans-serif" font-size="9.6" fill="var(--cp-bg)" text-anchor="middle">[ Selettore Piano 13 ⇄ Piano 14 ]</text>` +
      `<text class="svg-label svg-title" x="516" y="414" font-size="12" text-anchor="middle">Display Touch EVCO EPJgraph</text>` +
      pill(516, 435, 'Unico display casa + Sonda Sala', 9.8)
    );

    zones += `<rect class="callout-box" x="660" y="256" width="212" height="196" rx="12"/>` +
      `<text class="svg-label svg-title" x="766" y="286" font-size="12" text-anchor="middle">Regia Unica in Sala</text>` +
      `<text class="svg-label svg-sub" x="766" y="312" font-size="10.2" text-anchor="middle">Dal display EPJgraph leggi</text>` +
      `<text class="svg-label svg-sub" x="766" y="330" font-size="10.2" text-anchor="middle">e imposti sia il Piano 13</text>` +
      `<text class="svg-label svg-sub" x="766" y="348" font-size="10.2" text-anchor="middle">sia il Piano 14 via CANbus.</text>` +
      `<text class="svg-label svg-temp" x="766" y="384" font-size="10.2" text-anchor="middle">4 anelli «S» in parallelo</text>` +
      `<text class="svg-label svg-sub" x="766" y="404" font-size="10" text-anchor="middle">su un solo relè (OUT 8)</text>`;

    // Cavi alimentazione/CANbus da QE-A -> PLC -> Display EPJgraph (zero incroci!)
    pipes += line('sala-pwr', [[194, 246], [194, 282]], 'accent', 'accent', { kind: 'power', thin: true, marker: true });
    pipes += line('sala-can', [[326, 354], [392, 354]], 'accent', 'accent', { kind: 'bus', thin: true, marker: true });

    // 3. DX: Controsoffitto h. 2,40 m con CIRCUITO ARIA CHIUSO (RNW Disimpegno -> M170/M220 -> Ripresa -> RNW Disimpegno)
    zones += `<rect class="zone-box" x="908" y="48" width="612" height="534" rx="16"/>`;
    zones += `<text class="zone-caption" x="1214" y="74" text-anchor="middle">Angolo Cottura (h. 2,40 m) e Vetrata Balcone (245×240)</text>`;

    zones += `<rect x="926" y="88" width="576" height="196" rx="12" fill="var(--cp-surface-soft)" stroke="var(--cp-border-strong)" stroke-width="1.6"/>`;
    zones += `<text class="svg-label svg-sub" x="944" y="108" font-size="10.2">Circuito chiuso aria: Plenum RNW 411 → Bocchette M170/M220 → Ripresa verso Disimpegno</text>`;

    nodes += portBox(1322, 118, 168, 136, 'loc_disimpegno_p13', '⇄ RNW 411 P13', 'Mandata + Ripresa R300', 'RNW13');
    pipes += line('sala-duct-main', [[1322, 122], [1004, 122]], isPeak ? 'link' : 'success', isPeak ? 'link' : 'success', { kind: 'air', groupId: 'sala-air', thin: true, dim: isWinter, marker: false });
    pipes += line('sala-duct-m170', [[1004, 122], [1004, 138]], isPeak ? 'link' : 'success', isPeak ? 'link' : 'success', { kind: 'air', groupId: 'sala-air', thin: true, dim: isWinter, marker: false });
    pipes += line('sala-duct-m220', [[1218, 122], [1218, 138]], isPeak ? 'link' : 'success', isPeak ? 'link' : 'success', { kind: 'air', groupId: 'sala-air', thin: true, dim: isWinter, marker: false });
    // Chiusura anello aria ambiente dalle due bocchette verso la ripresa nel Disimpegno!
    pipes += line('sala-air-ret1', [[1004, 214], [1004, 242], [1218, 242]], 'warning', 'warning', { kind: 'air', groupId: 'sala-air-ret', thin: true, dim: isWinter, marker: false });
    pipes += line('sala-air-ret2', [[1218, 214], [1218, 242], [1322, 242]], 'warning', 'warning', { kind: 'air', groupId: 'sala-air-ret', thin: true, dim: isWinter, marker: isSummer });

    nodes += wrapNode('deumidificatore_rnw', isPeak ? 1 : 0, 'RNW13', 'Bocchetta M170 (300×150 mm) verso Soggiorno · Clicca per spaccato Deumidificatore RDZ',
      airGrille(940, 138, 128, 40, 'M170 · 300×150', isWinter ? 'Inverno: ferma' : (isPeak ? 'Aria fresca ~16 °C' : 'Aria secca neutra'), isWinter ? 'border-strong' : 'success')
    );
    nodes += wrapNode('deumidificatore_rnw', isPeak ? 1 : 0, 'RNW13', 'Bocchetta M220 (300×150 mm) verso Cucina/Pranzo · Clicca per spaccato Deumidificatore RDZ',
      airGrille(1154, 138, 128, 40, 'M220 · 300×150', isWinter ? 'Inverno: ferma' : '220 m³/h zona pranzo', isWinter ? 'border-strong' : 'success')
    );

    // Blocco cucina reale (pensili + 4 fuochi + lavello) + Porta-finestra Balcone 245x240
    zones += `<g><rect x="932" y="344" width="336" height="218" rx="10" fill="var(--cp-surface)" stroke="var(--cp-border-strong)" stroke-width="1.6"/>` +
      `<line x1="932" y1="426" x2="1268" y2="426" stroke="var(--cp-border-strong)" stroke-width="2.4"/>` +
      // Piano cottura 4 fuochi (come in planimetria!)
      `<rect x="964" y="388" width="96" height="34" rx="4" fill="var(--cp-surface-soft)" stroke="var(--cp-border-strong)" stroke-width="1.5"/>` +
      `<circle cx="988" cy="405" r="9" fill="none" stroke="var(--cp-text)" stroke-width="1.8"/><circle cx="1036" cy="405" r="9" fill="none" stroke="var(--cp-text)" stroke-width="1.8"/>` +
      // Lavello con rubinetto
      `<rect x="1116" y="392" width="110" height="30" rx="4" fill="var(--cp-surface-soft)" stroke="var(--cp-border-strong)" stroke-width="1.4"/>` +
      `<path d="M1171 392 V374 A10 10 0 0 1 1189 374 V382" fill="none" stroke="var(--cp-border-strong)" stroke-width="2"/>` +
      `<line x1="1044" y1="426" x2="1044" y2="562" stroke="var(--cp-border)" stroke-width="1.4"/>` +
      `<line x1="1156" y1="426" x2="1156" y2="562" stroke="var(--cp-border)" stroke-width="1.4"/>` +
      `<text class="svg-label svg-sub" x="1100" y="502" font-size="11.2" text-anchor="middle">Blocco Angolo Cottura (4 fuochi + lavello)</text></g>`;

    // Porta-finestra scorrevole 245x240 verso Balcone
    zones += `<g><rect x="1292" y="242" width="206" height="320" rx="8" fill="var(--cp-bg-elevated)" stroke="var(--cp-border-strong)" stroke-width="2"/>` +
      `<rect x="1304" y="254" width="88" height="296" rx="4" fill="var(--cp-surface)" stroke="var(--cp-link)" stroke-width="1.4" fill-opacity=".65"/>` +
      `<rect x="1398" y="254" width="88" height="296" rx="4" fill="var(--cp-surface)" stroke="var(--cp-link)" stroke-width="1.4" fill-opacity=".65"/>` +
      `<text class="svg-label svg-sub" x="1395" y="400" font-size="11" text-anchor="middle">Porta-finestra</text>` +
      `<text class="svg-label svg-temp" x="1395" y="418" font-size="10.4" text-anchor="middle">245 × 240 cm</text>` +
      `<text class="svg-label svg-sub" x="1395" y="438" font-size="10" text-anchor="middle">→ Balcone Esterno</text></g>`;

    // 4. BASSO: Spaccato Pavimento in Parquet (in zones, così i 4 anelli S·S·S·S ci sono disegnati NITIDAMENTE SOPRA!)
    zones += wrapNode('pavimento_radiante', isWinter ? 0 : 1, 'Z13 COL13', 'Pavimento Radiante Sala/Cucina (4 circuiti S·S·S·S su OUT 8) · Clicca per spaccato massetto',
      floorSlabBox(40, 598, 1480, 226, `Spaccato Pavimento Parquet · 4 Anelli Chiusi "S · S · S · S" su OUT 8 (${isWinter ? 'Mandata 38,6 °C → Ritorno ~31 °C' : 'Mandata 19,0 °C → Ritorno ~22 °C'})`, true)
    );
    nodes += portBox(1354, 642, 152, 168, 'loc_disimpegno_p13', '⇄ Collettore P13', '4 vie «S» (OUT 8)', 'COL13');
    const ySup = 652, yRet = 802;
    pipes += line('sala-sup-hdr', [[1354, ySup], [76, ySup]], supT, supT, { groupId: 'sala-sup', thin: true, marker: false });
    pipes += line('sala-ret-hdr', [[110, yRet], [1354, yRet]], retT, retT, { groupId: 'sala-ret', thin: true, marker: true });
    addFloorLoop('s1', 76, 360, ySup, yRet, true, 'Anello #1 S (1b)', 'sala-sup', 'sala-ret');
    addFloorLoop('s2', 396, 680, ySup, yRet, true, 'Anello #2 S (1c)', 'sala-sup', 'sala-ret');
    addFloorLoop('s3', 716, 1000, ySup, yRet, true, 'Anello #3 S (1d)', 'sala-sup', 'sala-ret');
    addFloorLoop('s4', 1036, 1326, ySup, yRet, true, 'Anello #4 S (1a)', 'sala-sup', 'sala-ret');

    nodes += navDoorBar('piano13', '◀ Torna alla Pianta Piano 13', [
      { step: 'loc_disimpegno_p13', tags: 'COL13 RNW13', label: '🚪 Vai a Disimpegno, Collettore 7v e RNW ▸' },
      single
        ? { step: 'loc_camera1', tags: 'Z13', label: '🛏 Vai alla Camera ▸' }
        : { step: 'loc_studio', tags: 'Z14', label: '▴ Sali al Piano 14 → Studio / Soppalco' },
      { step: 'cavedio', tags: 'MOD', label: '🔧 Esci sul Pianerottolo → Cavedio 13.2' }
    ]);
    return finalizeSvg(W, H, 'loc_sala', season, zones, pipes, nodes, dots);
  }

  // ============================================================================
  // 2) P13 · DISIMPEGNO TECNICO (Botola RNW 411 + Nicchia Collettore RBM 7 vie)
  // ============================================================================
  if (stepKey === 'loc_disimpegno_p13') {
    zones += `<text class="svg-label svg-title" x="42" y="28" font-size="15.5">PIANO 13 · Dettaglio Apparati di Piano: Deumidificatore RNW 411 e Collettore RBM 7 Vie</text>`;
    zones += `<text class="svg-label svg-sub" x="1518" y="28" font-size="11.8" text-anchor="end">Unità controsoffitto RNW 411 + Cassetta Collettore 7 Vie (S·S·S·S·B1·C1·C1, ingressi da sx)</text>`;

    // ALTO: Controsoffitto h. 2,40 m con Botola aperta sul Deumidificatore RDZ RNW 411 (#1 P13)
    zones += `<rect class="zone-box" x="40" y="48" width="1480" height="316" rx="16"/>`;
    zones += `<text class="zone-caption" x="780" y="74" text-anchor="middle">A Soffitto (h. 2,40 m) · Botola d'Ispezione Aperta su Deumidificatore RDZ RNW 411 (#1 P13)</text>`;

    // Circuito chiuso acqua refrigerata Cavedio ⇄ RNW 411 + Circuiti chiusi aria Sala e Camera 1 + Sifone Bagno 1
    nodes += portBox(56, 102, 164, 108, 'cavedio', '⇄ Cavedio 13.2', 'Acqua 20×15 (~14/19°)', 'MOD TECH');
    pipes += line('dp13-cw-in', [[220, 134], [326, 134]], 'link', 'link', { dim: isWinter, marker: isSummer });
    pipes += line('dp13-cw-out', [[326, 182], [220, 182]], 'warning', 'warning', { dim: isWinter, marker: isSummer });

    nodes += portBox(56, 232, 164, 114, 'loc_sala', '⇄ Aria Sala', 'M170+M220 e Ripresa', 'Z13');
    pipes += line('dp13-air-sala', [[326, 256], [220, 256]], isPeak ? 'link' : 'success', isPeak ? 'link' : 'success', { kind: 'air', thin: true, dim: isWinter, marker: isSummer });
    pipes += line('dp13-ret-air', [[220, 322], [510, 322], [510, 294]], 'warning', 'warning', { kind: 'air', thin: true, dim: isWinter, marker: isSummer });

    nodes += portBox(1332, 92, 172, 92, 'loc_camera1', '⇄ Aria Camera 1', 'M160 + Ripresa porta', 'Z13');
    pipes += line('dp13-air-cam1', [[976, 118], [1332, 118]], isPeak ? 'link' : 'success', isPeak ? 'link' : 'success', { kind: 'air', thin: true, dim: isWinter, marker: isSummer });
    pipes += line('dp13-ret-cam1', [[1332, 152], [976, 152]], 'warning', 'warning', { kind: 'air', thin: true, dim: isWinter, marker: isSummer });

    nodes += portBox(1332, 256, 172, 84, 'loc_bagno1', '💧 Scarico Bagno 1', 'Innesto sifone PP32', 'PP32');
    pipes += line('dp13-cond', [[976, 280], [1050, 280], [1050, 304], [1082, 304], [1082, 280], [1332, 280]], 'link', 'link', { kind: 'condensate', dim: isWinter, marker: isSummer });

    if (single) {
      // Due RNW 411 affiancati: RNW 1 zona giorno (Sala), RNW 2 zona notte (Camera); acqua al RNW 2 sopra le macchine
      pipes += line('dp-cw2-in', [[150, 102], [150, 86], [690, 86], [690, 92]], 'link', 'link', { thin: true, dim: isWinter, marker: isSummer });
      pipes += line('dp-cw2-out', [[760, 92], [760, 80], [120, 80], [120, 102]], 'warning', 'warning', { thin: true, dim: isWinter, marker: isSummer });
      pipes += line('dp-cond1', [[640, 282], [662, 282]], 'link', 'link', { kind: 'condensate', dim: isWinter, marker: isSummer });
      const rnwCard = (x, tag, title, aria, thresholds, withGrille) =>
        wrapNode('deumidificatore_rnw', isPeak ? 1 : 0, tag, aria,
          `<rect class="machine-card" x="${x}" y="92" width="314" height="202" rx="14"/>` +
          `<text class="svg-label svg-title" x="${x + 157}" y="118" font-size="12.6" text-anchor="middle">${esc(title)}</text>` +
          `<rect class="machine-sub" x="${x + 18}" y="132" width="124" height="96" rx="9"/>` +
          `<text class="svg-label svg-title" x="${x + 80}" y="156" font-size="11" text-anchor="middle">Batteria H₂O</text>` +
          `<text class="svg-label svg-temp" x="${x + 80}" y="178" font-size="10.6" text-anchor="middle">${isWinter ? 'OFF' : '~14,0 °C'}</text>` +
          `<text class="svg-label svg-sub" x="${x + 80}" y="198" font-size="9.4" text-anchor="middle">+ Circuito R134a</text>` +
          `${rotor(x + 196, 180, 22, isWinter ? 0 : 2.2)}` +
          `<text class="svg-label svg-sub" x="${x + 266}" y="176" font-size="10" text-anchor="middle">Mandata</text>` +
          `<text class="svg-label svg-temp" x="${x + 266}" y="194" font-size="10" text-anchor="middle">${isWinter ? '0 m³/h' : (isPeak ? '300 m³/h' : '200 m³/h')}</text>` +
          `<text class="svg-label svg-sub" x="${x + 157}" y="246" font-size="9.8" text-anchor="middle">${esc(thresholds)}</text>` +
          (withGrille
            ? `<rect x="${x + 102}" y="256" width="164" height="30" rx="5" fill="var(--cp-surface-soft)" stroke="var(--cp-border-strong)" stroke-width="1.5"/>` +
              `<text class="svg-label svg-temp" x="${x + 184}" y="275" font-size="10.2" text-anchor="middle">Ripresa R 300 m³/h</text>`
            : pill(x + 157, 272, isWinter ? 'Spento in inverno' : (isPeak ? 'Integrazione fresco' : 'Isotermico'), 9.6))
        );
      nodes += rnwCard(326, 'RNW1', 'RNW 411 #1 · Zona Giorno (Sala)', 'Deumidificatore RNW 411 #1 · Zona Giorno (Sala)', 'UR > 59% (OUT 3) · T > 27 °C (OUT 10)', true);
      nodes += rnwCard(662, 'RNW2', 'RNW 411 #2 · Zona Notte (Camera)', 'Deumidificatore RNW 411 #2 · Zona Notte (Camera)', 'UR > 59% (OUT 4) · T > 27 °C (OUT 5)', false);
      nodes += wrapNode('scheda_rdz', isPeak ? 1 : 0, 'RDZ RNW1 RNW2', '2 Schede elettroniche RDZ a bordo dei RNW 411',
        `<rect class="machine-card" x="1018" y="166" width="268" height="96" rx="11"/>` +
        `<text class="svg-label svg-title" x="1152" y="190" font-size="12" text-anchor="middle">2 × Schede Bordo RDZ</text>` +
        `<text class="svg-label svg-temp" x="1152" y="210" font-size="10.2" text-anchor="middle">#1: OUT 3 · OUT 10 — #2: OUT 4 · OUT 5</text>` +
        pill(1152, 240, 'Consensi dal PLC', 9.8)
      );
      pipes += line('dp13-brd-link', [[1018, 214], [976, 214]], 'accent', 'accent', { kind: 'bus', thin: true, marker: true });
    } else {
    // Macchina RDZ RNW 411 nel controsoffitto
    nodes += wrapNode('deumidificatore_rnw', isPeak ? 1 : 0, 'RNW13', 'Deumidificatore a soffitto RDZ RNW 411 (#1 P13) · Clicca per spaccato frigorifero e idronico',
      `<rect class="machine-card" x="326" y="92" width="650" height="202" rx="14"/>` +
      // Barre filettate di sospensione a soffitto
      `<line x1="362" y1="78" x2="362" y2="92" stroke="var(--cp-border-strong)" stroke-width="3"/><line x1="940" y1="78" x2="940" y2="92" stroke="var(--cp-border-strong)" stroke-width="3"/>` +
      `<text class="svg-label svg-title" x="651" y="118" font-size="13.8" text-anchor="middle">Unità Controsoffitto RDZ RNW 411 (#1 · Piano 13)</text>` +
      `<rect class="machine-sub" x="352" y="132" width="144" height="106" rx="9"/>` +
      `<text class="svg-label svg-title" x="424" y="160" font-size="11.2" text-anchor="middle">Batteria H₂O</text>` +
      `<text class="svg-label svg-temp" x="424" y="182" font-size="10.8" text-anchor="middle">${isWinter ? 'OFF' : '~14,0 °C'}</text>` +
      `<text class="svg-label svg-sub" x="424" y="202" font-size="9.6" text-anchor="middle">Pre-raffreddam.</text>` +
      `<rect class="machine-sub" x="514" y="132" width="232" height="106" rx="9"/>` +
      `<text class="svg-label svg-title" x="630" y="158" font-size="11.2" text-anchor="middle">Circuito Frigo R134a</text>` +
      `<text class="svg-label svg-sub" x="630" y="178" font-size="9.8" text-anchor="middle">Evaporatore (toglie umidità)</text>` +
      `<text class="svg-label svg-temp" x="630" y="200" font-size="10.2" text-anchor="middle">${isWinter ? 'Compressore OFF' : (isPeak ? 'Integraz. Fresco (~16 °C)' : 'Isotermico (~22,5 °C)')}</text>` +
      `${rotor(826, 184, 24, isWinter ? 0 : 2.2)}` +
      `<text class="svg-label svg-sub" x="906" y="180" font-size="10.4" text-anchor="middle">Mandata</text>` +
      `<text class="svg-label svg-temp" x="906" y="198" font-size="10.4" text-anchor="middle">300 m³/h</text>` +
      // Griglia ripresa R 300 m³/h sotto botola
      `<rect x="428" y="252" width="164" height="32" rx="5" fill="var(--cp-surface-soft)" stroke="var(--cp-border-strong)" stroke-width="1.5"/>` +
      `<text class="svg-label svg-temp" x="510" y="272" font-size="10.4" text-anchor="middle">Ripresa R 300 m³/h</text>` +
      pill(802, 268, 'Soglie: UR > 59% · T > 27 °C', 10)
    );

    // Scheda elettronica RDZ sul fianco destro
    nodes += wrapNode('scheda_rdz', isPeak ? 1 : 0, 'RDZ RNW13', 'Scheda elettronica a bordo RDZ RNW 411 · Clicca per spaccato morsettiera',
      `<rect class="machine-card" x="1018" y="166" width="268" height="96" rx="11"/>` +
      `<text class="svg-label svg-title" x="1152" y="190" font-size="12" text-anchor="middle">Scheda Bordo Macchina RDZ</text>` +
      `<text class="svg-label svg-temp" x="1152" y="210" font-size="10.2" text-anchor="middle">OUT 3 Deum · OUT 10 Raffr · OUT 2 TECH</text>` +
      pill(1152, 240, 'Consensi da PLC P13', 9.8)
    );
    pipes += line('dp13-brd-link', [[1018, 214], [976, 214]], 'accent', 'accent', { kind: 'bus', thin: true, marker: true });
    }

    // BASSO: Parete Disimpegno con Cassetta Zincata C P13.2 aperta — Collettore RBM 7 Vie (fedele alla foto tredicesimo-0.jpg!)
    const cX = 110, cY = 386, cW = 1340, cH = 434;
    zones += `<rect x="${cX - 14}" y="${cY - 10}" width="${cW + 28}" height="${cH + 20}" rx="16" fill="var(--cp-surface)" stroke="var(--cp-border-strong)" stroke-width="2.2"/>`;
    let colInner = `<rect class="machine-card" x="${cX}" y="${cY}" width="${cW}" height="${cH}" rx="10" style="fill:var(--cp-surface-soft)"/>`;
    colInner += `<text class="svg-label svg-title" x="${cX + cW / 2}" y="${cY + 28}" font-size="14.2" text-anchor="middle">A Parete · Cassetta Zincata C P13.2 Aperta: Collettore RBM 7 Vie (Ingressi da SINISTRA, come in foto)</text>`;

    // Montanti del circuito pannelli: ritorno in alto, mandata miscelata in basso.
    const yBarTop = 536, yBarBot = 674;
    colInner += `<rect x="${cX + 12}" y="${yBarTop - 28}" width="84" height="194" rx="10" fill="var(--cp-surface)" stroke="var(--cp-border-strong)" stroke-width="1.6"/>`;
    colInner += `<text class="svg-label svg-title" x="${cX + 54}" y="${yBarTop + 56}" font-size="10.2" text-anchor="middle">⇄ Cavedio</text>`;
    colInner += `<text class="svg-label svg-sub" x="${cX + 54}" y="${yBarTop + 72}" font-size="9" text-anchor="middle">Tubi 20×15</text>`;
    colInner += `<text class="svg-label svg-sub" x="${cX + 54}" y="${yBarTop + 89}" font-size="9" text-anchor="middle">Mandata da Taco</text>`;
    colInner += `<rect x="${cX + 96}" y="${yBarTop - 12}" width="108" height="24" rx="4" fill="var(--cp-text)" fill-opacity=".88"/>`;
    colInner += `<rect x="${cX + 96}" y="${yBarBot - 12}" width="108" height="24" rx="4" fill="var(--cp-text)" fill-opacity=".88"/>`;
    // Maniglia sfera BLU + Termometro tondo ghiera BLU (in alto, ritorno)
    colInner += `<rect x="${cX + 112}" y="${yBarTop - 22}" width="34" height="14" rx="4" fill="var(--cp-link)"/>`;
    colInner += `<circle cx="${cX + 168}" cy="${yBarTop}" r="22" fill="var(--cp-surface)" stroke="var(--cp-link)" stroke-width="4.5"/>`;
    colInner += `<line x1="${cX + 168}" y1="${yBarTop}" x2="${cX + 178}" y2="${yBarTop - 10}" stroke="var(--cp-text)" stroke-width="2"/>`;
    colInner += `<text class="svg-label svg-temp" x="${cX + 168}" y="${yBarTop + 36}" font-size="9.6" text-anchor="middle">${isWinter ? 'Rit ~31°C' : 'Rit ~22°C'}</text>`;

    // Maniglia sfera ROSSA + Termometro tondo ghiera ROSSA (in basso, mandata)
    colInner += `<rect x="${cX + 112}" y="${yBarBot - 22}" width="34" height="14" rx="4" fill="var(--cp-danger)"/>`;
    colInner += `<circle cx="${cX + 168}" cy="${yBarBot}" r="22" fill="var(--cp-surface)" stroke="var(--cp-danger)" stroke-width="4.5"/>`;
    colInner += `<line x1="${cX + 168}" y1="${yBarBot}" x2="${cX + 181}" y2="${yBarBot - 7}" stroke="var(--cp-danger)" stroke-width="2"/>`;
    colInner += `<text class="svg-label svg-temp" x="${cX + 168}" y="${yBarBot + 36}" font-size="9.6" text-anchor="middle">${isWinter ? 'Mand 38,6°C' : 'Mand 19,0°C'}</text>`;

    // Collettori polimerici neri RBM + gruppi sfiato aria automatici a destra con tappino rosso!
    colInner += `<rect x="${cX + 204}" y="${yBarTop - 11}" width="960" height="22" rx="4" fill="var(--cp-text)" fill-opacity=".88"/>`;
    colInner += `<rect x="${cX + 204}" y="${yBarBot - 11}" width="960" height="22" rx="4" fill="var(--cp-text)" fill-opacity=".88"/>`;
    for (const by of [yBarTop, yBarBot]) {
      colInner += `<rect x="${cX + 1168}" y="${by - 28}" width="22" height="46" rx="4" fill="var(--cp-text)" fill-opacity=".82"/>`;
      colInner += `<circle cx="${cX + 1184}" cy="${by - 31}" r="4.5" fill="var(--cp-danger)"/>`;
      colInner += `<text class="svg-label svg-sub" x="${cX + 1236}" y="${by + 4}" font-size="9.6" text-anchor="middle">Sfiato + Scarico</text>`;
    }

    // Scritte a pennarello sulla lamiera DIETRO le valvole (come nella foto reale tredicesimo-8.jpg!)
    colInner += `<text x="${cX + 448}" y="${cY + 62}" font-family="Segoe UI,sans-serif" font-style="italic" font-size="13" fill="var(--cp-text-muted)" text-anchor="middle">« Soggiorno (4 vie · OUT 8) »</text>`;
    colInner += `<text x="${cX + 820}" y="${cY + 62}" font-family="Segoe UI,sans-serif" font-style="italic" font-size="13" fill="var(--cp-text-muted)" text-anchor="middle">« Bagno 1 »</text>`;
    colInner += `<text x="${cX + 1044}" y="${cY + 62}" font-family="Segoe UI,sans-serif" font-style="italic" font-size="13" fill="var(--cp-text-muted)" text-anchor="middle">« Camera 1 (OUT 11) »</text>`;

    const p13Heads = [
      { mark: 'S', sub: 'Sala 1a', out: 'OUT 8', on: true },
      { mark: 'S', sub: 'Sala 1b', out: 'OUT 8', on: true },
      { mark: 'S', sub: 'Sala 1c', out: 'OUT 8', on: true },
      { mark: 'S', sub: 'Sala 1d', out: 'OUT 8', on: true },
      { mark: 'B1', sub: isWinter ? 'Bagno 1' : 'Estate OFF', out: 'OUT 9', on: isWinter },
      { mark: 'C1', sub: 'Cam.1 5a', out: 'OUT 11', on: true },
      { mark: 'C1', sub: 'Cam.1 5b', out: 'OUT 11', on: true }
    ];
    p13Heads.forEach((hd, i) => {
      const hx = cX + 264 + i * 138;
      // Cavetto bianco ad arco della testina 230V NC
      colInner += `<path d="M${hx} ${yBarTop - 54} Q${hx + 22} ${cY + 68} ${hx + 34} ${cY + 42}" fill="none" stroke="var(--cp-border-strong)" stroke-width="2"/>`;
      // Testina bianca RBM / TECH 230V NC con scritta a pennarello sul fronte
      colInner += `<rect x="${hx - 22}" y="${yBarTop - 54}" width="44" height="38" rx="6" fill="var(--cp-surface)" stroke="var(--cp-${hd.on ? 'accent' : 'border-strong'})" stroke-width="1.8"/>`;
      colInner += `<text class="svg-label svg-title" x="${hx}" y="${yBarTop - 35}" font-size="12" text-anchor="middle">${esc(hd.mark)}</text>`;
      colInner += `<text class="svg-label svg-sub" x="${hx}" y="${yBarTop - 21}" font-size="8.6" text-anchor="middle">rbm</text>`;
      colInner += `<rect x="${hx - 12}" y="${yBarTop - 16}" width="24" height="5" rx="1.5" fill="var(--cp-warning)"/>`;
      // Flussimetro trasparente sulla barra inferiore + Anello chiuso sotto pavimento (Mandata scende a sx -> curva U nel pavimento -> Ritorno risale a dx nella barra superiore!)
      colInner += `<rect x="${hx - 11}" y="${yBarBot - 44}" width="22" height="26" rx="3" fill="var(--cp-surface)" stroke="var(--cp-border-strong)" stroke-width="1.4"/>`;
      colInner += `<rect x="${hx - 7}" y="${hd.on ? yBarBot - 26 : yBarBot - 40}" width="14" height="4.5" rx="1.5" fill="var(--cp-danger)"/>`;
      colInner += `<rect x="${hx - 14}" y="${yBarBot - 18}" width="28" height="7" rx="2" fill="var(--cp-surface)"/>`;
      const supCol = hd.on ? supT : 'border-strong';
      const retCol = hd.on ? (isWinter ? 'link' : 'warning') : 'border-strong';
      const loopOp = hd.on ? '.88' : '.34';
      const uStroke = supCol === retCol ? `var(--cp-${supCol})` : makeGrad([hx - 12, cY + cH - 18], [hx + 14, cY + cH - 18], supCol, retCol);
      colInner += `<path d="M${hx - 12} ${yBarBot + 11} V${cY + cH - 36} Q${hx - 12} ${cY + cH - 18} ${hx + 1} ${cY + cH - 18} Q${hx + 14} ${cY + cH - 18} ${hx + 14} ${cY + cH - 36} V${yBarTop + 11}" fill="none" stroke="${uStroke}" stroke-width="5.2" stroke-linecap="round" opacity="${loopOp}"/>`;
      // Etichetta stanza + uscita PLC
      colInner += `<rect x="${hx - 48}" y="${yBarTop + 26}" width="96" height="36" rx="6" fill="var(--cp-surface)" stroke="var(--cp-border)" stroke-width="1.2"/>`;
      colInner += `<text class="svg-label svg-temp" x="${hx}" y="${yBarTop + 42}" font-size="10" text-anchor="middle">${esc(hd.out)}</text>`;
      colInner += `<text class="svg-label svg-sub" x="${hx}" y="${yBarTop + 56}" font-size="9.6" text-anchor="middle">${esc(hd.sub)}</text>`;
    });

    nodes += wrapNode('collettore_rbm', isWinter ? 0 : 1, 'COL13 Z13', 'Collettore RBM 7 Vie Piano 13 (C P13.2) · Clicca per spaccato meccanico testina e flussimetro', colInner);

    nodes += navDoorBar('piano13', '◀ Torna alla Pianta Piano 13', [
      { step: 'loc_sala', tags: 'Z13 EPJ', label: '🛋 Porta SX → Sala e Angolo Cottura' },
      { step: 'loc_bagno1', tags: 'Z13 SND', label: '🚿 Porta Fronte → Bagno 1' },
      { step: 'loc_camera1', tags: 'Z13 SND', label: '🛏 Porta DX → Camera 1' }
    ]);
    return finalizeSvg(W, H, 'loc_disimpegno_p13', season, zones, pipes, nodes, dots);
  }

  // ============================================================================
  // 3) P13 · BAGNO 1 (2,6 m², doccia 80×160, VMC R80, sifone PP32, IRSAP, B1)
  // ============================================================================
  if (stepKey === 'loc_bagno1') {
    zones += `<text class="svg-label svg-title" x="42" y="28" font-size="15.5">PIANO 13 · Vista Reale Locale: BAGNO 1 (2,6 m² · Doccia 80×160 · h. 2,70 / 2,40 m)</text>`;
    zones += `<text class="svg-label svg-sub" x="1518" y="28" font-size="11.8" text-anchor="end">Anello B1 (OUT 9): attivo in inverno · ESCLUSO in estate · Sonda 503 Modbus #2 · Scarico PP32</text>`;

    // Controsoffitto h. 2,40 m con Estrazione VMC R80 (separata dal deumidificatore!)
    zones += `<rect class="zone-box" x="40" y="48" width="1480" height="148" rx="16"/>`;
    zones += `<text class="zone-caption" x="780" y="74" text-anchor="middle">A Soffitto (ribassamento h. 2,40 m) · Estrazione Aria VMC Condominiale (Separata dal Deumidificatore)</text>`;
    zones += `<g class="out-of-scope" style="opacity:.78">` +
      airGrille(690, 104, 180, 46, 'VMC R80 · 200×150', 'Estrazione 80 m³/h verso cavedio VMC (mai ricircolata in casa!)', 'border-strong') +
      `</g>`;

    // Pareti e sanitari reali del Bagno 1
    zones += `<rect class="zone-box" x="40" y="212" width="1480" height="370" rx="16"/>`;

    // Parete SX: Innesto scarico condensa sifonato PP32 (da RNW Disimpegno -> Colonna Scarico Bagno) + Sonda 503 Modbus #2
    nodes += portBox(54, 246, 118, 66, 'loc_disimpegno_p13', '← Da RNW P13', 'Condensa PP32', 'RNW13');
    zones += `<rect x="182" y="242" width="170" height="88" rx="10" fill="var(--cp-surface)" stroke="var(--cp-link)" stroke-width="1.5"/>`;
    zones += `<text class="svg-label svg-title" x="267" y="264" font-size="11.2" text-anchor="middle">Sifone a Muro PP32</text>`;
    zones += `<rect x="316" y="510" width="84" height="48" rx="8" fill="var(--cp-surface-soft)" stroke="var(--cp-border-strong)" stroke-width="1.4"/>`;
    zones += `<text class="svg-label svg-sub" x="358" y="538" font-size="9.6" text-anchor="middle">Colonna Scarico</text>`;
    pipes += line('b1-cond-in', [[172, 286], [242, 286], [242, 314], [274, 314], [274, 286], [364, 286], [364, 510]], 'link', 'link', { kind: 'condensate', dim: isWinter, marker: isSummer });

    nodes += portBox(54, 412, 82, 54, 'controllo', '⇄ PLC P13', 'RS-485', 'PLC13');
    nodes += wallProbe503(152, 382, 'Sonda Bagno 1', 'Modbus #2 · P13', isWinter ? 'Set Inverno: 21,5 °C' : 'Estate: solo lettura T/UR', 'SND MBUS Z13');
    pipes += line('b1-mbus', [[136, 438], [152, 438]], 'accent', 'accent', { kind: 'bus', thin: true, marker: true });

    // Centro: Mobile lavabo + Specchio + Sanitari sospesi + Scaldasalviette IRSAP Ares
    zones += `<g>` +
      // Specchio + Lavabo
      `<rect x="420" y="246" width="164" height="114" rx="8" fill="var(--cp-bg-elevated)" stroke="var(--cp-border-strong)" stroke-width="1.6"/>` +
      `<rect x="408" y="380" width="188" height="116" rx="8" fill="var(--cp-surface)" stroke="var(--cp-border-strong)" stroke-width="1.8"/>` +
      `<path d="M502 380 V364 A8 8 0 0 1 516 364 V372" fill="none" stroke="var(--cp-border-strong)" stroke-width="2"/>` +
      `<text class="svg-label svg-sub" x="502" y="444" font-size="11" text-anchor="middle">Mobile Lavabo</text>` +
      // Vaso e Bidet sospesi (quote 39 / 58 cm da tavola)
      `<rect x="646" y="428" width="76" height="96" rx="16" fill="var(--cp-surface)" stroke="var(--cp-border-strong)" stroke-width="1.6"/>` +
      `<text class="svg-label svg-sub" x="684" y="482" font-size="10.4" text-anchor="middle">WC</text>` +
      `<rect x="748" y="428" width="76" height="96" rx="16" fill="var(--cp-surface)" stroke="var(--cp-border-strong)" stroke-width="1.6"/>` +
      `<text class="svg-label svg-sub" x="786" y="482" font-size="10.4" text-anchor="middle">Bidet</text>` +
      `</g>`;
    zones += towelWarmer(878, 286);

    // DX: Box Doccia 80x160 cm + Finestra
    zones += `<g><rect x="1020" y="236" width="468" height="328" rx="10" fill="var(--cp-bg-elevated)" stroke="var(--cp-border-strong)" stroke-width="2"/>` +
      `<rect x="1034" y="248" width="236" height="304" rx="6" fill="var(--cp-surface)" fill-opacity=".62" stroke="var(--cp-link)" stroke-width="1.5"/>` +
      `<line x1="1194" y1="264" x2="1194" y2="288" stroke="var(--cp-border-strong)" stroke-width="3"/>` +
      `<path d="M1174 288 H1214" stroke="var(--cp-border-strong)" stroke-width="4" stroke-linecap="round"/>` +
      `<text class="svg-label svg-title" x="1152" y="406" font-size="13" text-anchor="middle">Box Doccia 80 × 160 cm</text>` +
      `<text class="svg-label svg-sub" x="1152" y="428" font-size="10.5" text-anchor="middle">(h. 2,70 m · rubinetteria incasso)</text>` +
      // Finestra verso balcone
      `<rect x="1310" y="280" width="150" height="196" rx="6" fill="var(--cp-surface)" stroke="var(--cp-border-strong)" stroke-width="1.8"/>` +
      `<text class="svg-label svg-sub" x="1385" y="382" font-size="10.6" text-anchor="middle">Finestra</text>` +
      `<text class="svg-label svg-sub" x="1385" y="400" font-size="9.8" text-anchor="middle">lato Balcone</text></g>`;

    // BASSO: Spaccato Pavimento Gres con Singolo Anello B1 (P13-A.2-4, OUT 9) — ATTIVO IN INVERNO, BLOCCATO IN ESTATE!
    const b1Label = isWinter
      ? 'Spaccato Pavimento Gres · Singolo Anello "B1" (P13-A.2-4 · 262 W · OUT 9 ATTIVO: Mandata 38,6 °C)'
      : 'Spaccato Pavimento Gres · Anello "B1" (OUT 9) — ⊘ ESCLUSO IN ESTATE ("Attiva in Estate = No" su DOMO)';
    zones += wrapNode('pavimento_radiante', isWinter ? 0 : 1, 'Z13 COL13', 'Pavimento Radiante Bagno 1 (Anello B1 · OUT 9)',
      floorSlabBox(40, 598, 1480, 226, b1Label, isWinter)
    );
    nodes += portBox(56, 642, 154, 168, 'loc_disimpegno_p13', '⇄ Collettore P13', 'Via #5 «B1» (OUT 9)', 'COL13');
    const ySup = 652, yRet = 802;
    pipes += line('b1-sup', [[210, ySup], [250, ySup]], supT, supT, { groupId: 'b1-loop', thin: true, animated: isWinter, dim: !isWinter, marker: false });
    pipes += line('b1-ret', [[284, yRet], [210, yRet]], retT, retT, { groupId: 'b1-loop', thin: true, animated: isWinter, dim: !isWinter, marker: isWinter });
    addFloorLoop('b1-c', 250, 990, ySup, yRet, isWinter, isWinter ? 'Anello B1 CALDO (OUT 9 ON)' : '⊘ B1 CHIUSO IN ESTATE (0 L/h)', 'b1-loop', 'b1-loop');
    zones += `<rect class="callout-box" x="1036" y="656" width="452" height="132" rx="12"/>` +
      `<text class="svg-label svg-title" x="1262" y="684" font-size="12.6" text-anchor="middle">Perché in estate il pavimento del bagno è spento?</text>` +
      `<text class="svg-label svg-sub" x="1262" y="708" font-size="10.8" text-anchor="middle">Sul display DOMO il parametro «Attiva in Estate» è su NO:</text>` +
      `<text class="svg-label svg-sub" x="1262" y="728" font-size="10.8" text-anchor="middle">evita piastrelle fredde a piedi scalzi e condensa col vapore doccia.</text>` +
      `<text class="svg-label svg-temp" x="1262" y="756" font-size="10.8" text-anchor="middle">(Sotto il piatto doccia 80×160 non passano serpentine)</text>`;

    nodes += navDoorBar('piano13', '◀ Torna alla Pianta Piano 13', [
      { step: 'loc_disimpegno_p13', tags: 'COL13 RNW13', label: '🚪 Esci nel Disimpegno P13 (Collettore + RNW)' },
      { step: 'loc_camera1', tags: 'Z13', label: '🛏 Vai a Camera 1 (P13) ▸' },
      ...(single ? [] : [{ step: 'loc_bagno2', tags: 'Z14', label: '🚿 Confronta con Bagno 2 soprastante (P14) ▴' }])
    ]);
    return finalizeSvg(W, H, 'loc_bagno1', season, zones, pipes, nodes, dots);
  }

  // ============================================================================
  // 4) P13 · CAMERA 1 (12,1 m², M160 300×150, Sonda 503 Modbus #1, 2 anelli C1)
  // ============================================================================
  if (stepKey === 'loc_camera1') {
    zones += `<text class="svg-label svg-title" x="42" y="28" font-size="15.5">PIANO 13 · Vista Reale Locale: CAMERA 1 (12,1 m² · h. 2,70 m · Doppia Porta-Finestra su Balcone)</text>`;
    zones += `<text class="svg-label svg-sub" x="1518" y="28" font-size="11.8" text-anchor="end">2 anelli pavimento C1 + C1 (OUT 11) · Sonda 503 Modbus #1 · Bocchetta M160 (300×150)</text>`;

    // Veletta sopra porta d'ingresso con CIRCUITO ARIA CHIUSO (RNW Disimpegno -> M160 -> Ripresa -> RNW Disimpegno)
    zones += `<rect class="zone-box" x="40" y="48" width="1480" height="152" rx="16"/>`;
    zones += `<text class="zone-caption" x="780" y="74" text-anchor="middle">Veletta Sopra-Porta (da Disimpegno h. 2,40 m) · Circuito Aria Chiuso con RNW 411</text>`;
    nodes += portBox(64, 92, 184, 96, 'loc_disimpegno_p13', '⇄ RNW 411 P13', 'Mandata M160 + Ripresa', 'RNW13');
    pipes += line('c1-duct', [[248, 120], [336, 120]], isPeak ? 'link' : 'success', isPeak ? 'link' : 'success', { kind: 'air', thin: true, dim: isWinter, marker: false });
    pipes += line('c1-air-loop', [[524, 120], [748, 120], [748, 182], [248, 182]], isPeak ? 'link' : 'success', 'warning', { kind: 'air', thin: true, dim: isWinter, marker: isSummer });
    nodes += wrapNode('deumidificatore_rnw', isPeak ? 1 : 0, 'RNW13', 'Bocchetta M160 (300×150 mm, 160 m³/h) sopra porta Camera 1',
      airGrille(336, 98, 188, 44, 'M160 · 300×150 (160 m³/h)', isWinter ? 'Inverno: deumidificatore fermo' : (isPeak ? 'Aria fresca ~16 °C → ripresa' : 'Aria secca → ripresa sotto-porta'), isWinter ? 'border-strong' : 'success', 'above')
    );

    // Pareti e arredo architettonico Camera 1
    zones += `<rect class="zone-box" x="40" y="214" width="1480" height="368" rx="16"/>`;

    // SX: Porta 80x210 dal Disimpegno + Sonda 503 Modbus #1 collegata al Bus PLC
    zones += `<rect x="68" y="248" width="154" height="316" rx="6" fill="var(--cp-surface)" stroke="var(--cp-border-strong)" stroke-width="1.8"/>` +
      `<circle cx="204" cy="412" r="4.5" fill="var(--cp-border-strong)"/>` +
      `<text class="svg-label svg-sub" x="145" y="396" font-size="10.8" text-anchor="middle">Porta 80×210</text>` +
      `<text class="svg-label svg-sub" x="145" y="416" font-size="9.8" text-anchor="middle">← Disimpegno</text>`;

    nodes += wallProbe503(264, 316, 'Sonda Camera 1', 'Modbus #1 · P13', isWinter ? 'Inverno: 21,5 °C (Notte)' : 'Estate: 25,0 °C + Rugiada', 'SND MBUS Z13');
    nodes += portBox(264, 466, 188, 56, 'controllo', '⇄ Bus RS-485 PLC P13', 'Porta Master A2/B2 (19200)', 'PLC13');
    pipes += line('c1-mbus', [[358, 466], [358, 430]], 'accent', 'accent', { kind: 'bus', thin: true, marker: true });

    // Centro: Letto matrimoniale + comodini (riferimento spaziale immediato)
    zones += `<g><rect x="520" y="346" width="490" height="214" rx="12" fill="var(--cp-bg-elevated)" stroke="var(--cp-border-strong)" stroke-width="1.6"/>` +
      `<rect x="536" y="322" width="458" height="34" rx="6" fill="var(--cp-surface)" stroke="var(--cp-border-strong)" stroke-width="1.6"/>` +
      `<rect x="574" y="366" width="166" height="58" rx="8" fill="var(--cp-surface)" stroke="var(--cp-border)" stroke-width="1.4"/>` +
      `<rect x="790" y="366" width="166" height="58" rx="8" fill="var(--cp-surface)" stroke="var(--cp-border)" stroke-width="1.4"/>` +
      `<text class="svg-label svg-sub" x="765" y="494" font-size="11.6" text-anchor="middle">Zona Notte Camera 1 · Gruppo "Notte" su DOMO</text></g>`;

    // DX: Porta-finestra doppia 140x240 sul Balcone
    zones += `<g><rect x="1084" y="242" width="396" height="320" rx="8" fill="var(--cp-bg-elevated)" stroke="var(--cp-border-strong)" stroke-width="2"/>` +
      `<rect x="1102" y="256" width="174" height="292" rx="4" fill="var(--cp-surface)" fill-opacity=".65" stroke="var(--cp-link)" stroke-width="1.4"/>` +
      `<rect x="1288" y="256" width="174" height="292" rx="4" fill="var(--cp-surface)" fill-opacity=".65" stroke="var(--cp-link)" stroke-width="1.4"/>` +
      `<text class="svg-label svg-title" x="1282" y="396" font-size="12.2" text-anchor="middle">Porta-Finestra 140 × 240 cm</text>` +
      `<text class="svg-label svg-sub" x="1282" y="418" font-size="10.4" text-anchor="middle">Affaccio su Balcone lato Nord</text></g>`;

    // BASSO: Spaccato Pavimento Parquet con i 2 Anelli Gemelli C1 + C1 (P13-A.2-5a e 5b, OUT 11)
    zones += wrapNode('pavimento_radiante', isWinter ? 0 : 1, 'Z13 COL13', 'Pavimento Radiante Camera 1 (2 circuiti C1 + C1 su OUT 11)',
      floorSlabBox(40, 598, 1480, 226, `Spaccato Pavimento Parquet · 2 Anelli Gemelli "C1 + C1" su Uscita OUT 11 (${isWinter ? 'Mandata 38,6 °C · Setpoint 21,5 °C' : 'Raffrescamento 19,0 °C · Setpoint 25,0 °C'})`, true)
    );
    nodes += portBox(56, 642, 154, 168, 'loc_disimpegno_p13', '⇄ Collettore P13', '2 vie «C1» (OUT 11)', 'COL13');
    const ySup = 650, yRet = 804;
    pipes += line('c1-sup-hdr', [[210, ySup], [890, ySup]], supT, supT, { groupId: 'c1-sup', thin: true, marker: false });
    pipes += line('c1-ret-hdr', [[924, yRet], [210, yRet]], retT, retT, { groupId: 'c1-ret', thin: true, marker: true });
    addFloorLoop('c1-a', 240, 820, ySup, yRet, true, 'Anello #6 C1 (5a Interno)', 'c1-sup', 'c1-ret');
    addFloorLoop('c1-b', 890, 1470, ySup, yRet, true, 'Anello #7 C1 (5b Vetrata)', 'c1-sup', 'c1-ret');

    nodes += navDoorBar('piano13', '◀ Torna alla Pianta Piano 13', [
      { step: 'loc_disimpegno_p13', tags: 'COL13 RNW13', label: '🚪 Torna al Disimpegno P13 (Collettore + RNW)' },
      { step: 'loc_bagno1', tags: 'Z13', label: '🚿 Vai a Bagno 1 (P13)' },
      ...(single ? [] : [{ step: 'loc_camera3', tags: 'Z14', label: '🛏 Confronta con Camera 3 soprastante (P14) ▴' }])
    ]);
    return finalizeSvg(W, H, 'loc_camera1', season, zones, pipes, nodes, dots);
  }

  // ============================================================================
  // 5) P14 · STUDIO / SOPPALCO E ZONA SCALA (11,3 m², affaccio h. 5,80 m, OUT 4)
  // ============================================================================
  if (stepKey === 'loc_studio') {
    zones += `<text class="svg-label svg-title" x="42" y="28" font-size="15.5">PIANO 14 · Vista Reale Locale: STUDIO / SOPPALCO e ZONA SCALA (11,3 m² · affaccio h. 5,80 m)</text>`;
    zones += `<text class="svg-label svg-sub" x="1518" y="28" font-size="11.8" text-anchor="end">2 anelli pavimento su OUT 4 · Sonda 503 Modbus #1 (Set 23,0 °C) · 2 bocchette M170 (300×150)</text>`;

    // Soffitto h. 2,50 m con CIRCUITO ARIA CHIUSO (2 Bocchette M170 <-> Plenum RNW P14)
    zones += `<rect class="zone-box" x="40" y="48" width="1480" height="152" rx="16"/>`;
    zones += `<text class="zone-caption" x="680" y="74" text-anchor="middle">A Soffitto (h. 2,50 m) · Circuito Aria Chiuso 2×M170 (300×150) ⇄ Deumidificatori P14</text>`;
    nodes += portBox(1296, 88, 202, 98, 'loc_vano_p14', '⇄ 2 × RNW 411 P14', 'Mandata 2×M170 + Ripresa', 'RNW14-1 RNW14-2');
    pipes += line('st-duct', [[1296, 102], [580, 102]], isPeak ? 'link' : 'success', isPeak ? 'link' : 'success', { kind: 'air', groupId: 'st-air', thin: true, dim: isWinter, marker: false });
    pipes += line('st-d1', [[580, 102], [580, 116]], isPeak ? 'link' : 'success', isPeak ? 'link' : 'success', { kind: 'air', groupId: 'st-air', thin: true, dim: isWinter, marker: false });
    pipes += line('st-d2', [[960, 102], [960, 116]], isPeak ? 'link' : 'success', isPeak ? 'link' : 'success', { kind: 'air', groupId: 'st-air', thin: true, dim: isWinter, marker: false });
    pipes += line('st-air-ret', [[1050, 140], [1296, 140]], 'warning', 'warning', { kind: 'air', thin: true, dim: isWinter, marker: isSummer });
    nodes += wrapNode('deumidificatore_rnw', isPeak ? 1 : 0, 'RNW14-1 RNW14-2', '1ª Bocchetta M170 (300×150 mm) su Soppalco/Studio',
      airGrille(490, 116, 180, 40, 'M170 #1 · 300×150', isWinter ? 'Inverno: ferma' : 'Aria secca su soppalco', isWinter ? 'border-strong' : 'success')
    );
    nodes += wrapNode('deumidificatore_rnw', isPeak ? 1 : 0, 'RNW14-1 RNW14-2', '2ª Bocchetta M170 (300×150 mm) su Soppalco/Studio',
      airGrille(870, 116, 180, 40, 'M170 #2 · 300×150', isWinter ? 'Inverno: ferma' : 'Aria secca su scrivania', isWinter ? 'border-strong' : 'success')
    );

    // Pareti e Parapetto sul Vuoto Soggiorno P13 (nessuna scala a chiocciola rappresentata!)
    zones += `<rect class="zone-box" x="40" y="214" width="1480" height="368" rx="16"/>`;

    nodes += wrapDrill('loc_sala', 'Z13 EPJ', 'Affaccio sul doppio volume della Sala Piano 13 · Clicca per scendere in Sala',
      `<rect class="drill-frame" x="64" y="242" width="436" height="320" rx="12"/>` +
      `<text class="svg-label svg-title" x="282" y="274" font-size="13" text-anchor="middle">Affaccio su Doppia Altezza Sala P13 (h. 5,80 m)</text>` +
      `<line x1="88" y1="392" x2="476" y2="392" stroke="var(--cp-border-strong)" stroke-width="3.5"/>` +
      Array.from({ length: 12 }, (_, i) => `<line x1="${102 + i * 32}" y1="322" x2="${102 + i * 32}" y2="392" stroke="var(--cp-border-strong)" stroke-width="1.8"/>`).join('') +
      `<text class="svg-label svg-sub" x="282" y="438" font-size="10.8" text-anchor="middle">Calore e umidità della zona giorno salgono</text>` +
      `<text class="svg-label svg-sub" x="282" y="458" font-size="10.8" text-anchor="middle">naturalmente per convezione verso il Piano 14</text>` +
      ctaBtn(282, 514, '▾ Torna a Sala P13', 206, 28, 11.4)
    );

    // Centro: Postazione Studio + Sonda 503 Modbus #1 P14 collegata a Bus PLC P14
    nodes += wallProbe503(548, 268, 'Sonda Studio', 'Modbus #1 · P14', isWinter ? 'Inverno: 21,5 °C' : 'Estate: 23,0 °C (più fresco!)', 'SND MBUS Z14');
    nodes += portBox(818, 296, 218, 58, 'loc_vano_p14', '⇄ Bus RS-485 PLC P14', 'Porta Master A2/B2 (19200)', 'PLC14');
    pipes += line('st-mbus', [[736, 324], [818, 324]], 'accent', 'accent', { kind: 'bus', thin: true, marker: true });

    zones += `<g><rect x="548" y="424" width="490" height="138" rx="10" fill="var(--cp-bg-elevated)" stroke="var(--cp-border-strong)" stroke-width="1.6"/>` +
      `<line x1="570" y1="468" x2="1016" y2="468" stroke="var(--cp-border-strong)" stroke-width="4"/>` +
      `<rect x="742" y="428" width="96" height="38" rx="4" fill="var(--cp-surface)" stroke="var(--cp-border-strong)" stroke-width="1.6"/>` +
      `<text class="svg-label svg-sub" x="793" y="512" font-size="11.2" text-anchor="middle">Zona Studio sul Soppalco («Studio» su DOMO = «Zona scala» su PLC)</text>` +
      `<text class="svg-label svg-temp" x="793" y="534" font-size="10.2" text-anchor="middle">Setpoint estivo 23,0 °C per compensare l'aria calda che sale dal P13</text></g>`;

    // DX: Porta-finestra 80x(110+130) verso Terrazza esterna
    zones += `<g><rect x="1096" y="248" width="384" height="314" rx="8" fill="var(--cp-bg-elevated)" stroke="var(--cp-border-strong)" stroke-width="2"/>` +
      `<rect x="1120" y="264" width="156" height="282" rx="4" fill="var(--cp-surface)" fill-opacity=".65" stroke="var(--cp-link)" stroke-width="1.4"/>` +
      `<text class="svg-label svg-title" x="1378" y="394" font-size="12" text-anchor="middle">Porta-Finestra</text>` +
      `<text class="svg-label svg-sub" x="1378" y="416" font-size="10.4" text-anchor="middle">80 × (110+130) cm</text>` +
      `<text class="svg-label svg-sub" x="1378" y="436" font-size="10" text-anchor="middle">→ Terrazza P14</text></g>`;

    // BASSO: Spaccato Pavimento Soppalco con i 2 Anelli P14-A.2-1a e 1b (OUT 4)
    zones += wrapNode('pavimento_radiante', isWinter ? 0 : 1, 'Z14 COL14', 'Pavimento Radiante Studio / Soppalco (2 anelli su OUT 4)',
      floorSlabBox(40, 598, 1480, 226, `Spaccato Pavimento Parquet Soppalco · 2 Anelli Radianti su Uscita OUT 4 (${isWinter ? 'Mandata 38,6 °C · Setpoint 21,5 °C' : 'Raffrescamento 19,0 °C · Setpoint 23,0 °C'})`, true)
    );
    nodes += portBox(1354, 642, 152, 168, 'loc_vano_p14', '⇄ Collettore 14.2', '2 vie Studio (OUT 4)', 'COL14');
    const ySup = 650, yRet = 804;
    pipes += line('st-sup-hdr', [[1354, ySup], [96, ySup]], supT, supT, { groupId: 'st-sup', thin: true, marker: false });
    pipes += line('st-ret-hdr', [[130, yRet], [1354, yRet]], retT, retT, { groupId: 'st-ret', thin: true, marker: true });
    addFloorLoop('st-1b', 96, 680, ySup, yRet, true, 'Anello P14-A.2-1b (Soppalco)', 'st-sup', 'st-ret');
    addFloorLoop('st-1a', 740, 1324, ySup, yRet, true, 'Anello P14-A.2-1a (Studio)', 'st-sup', 'st-ret');

    nodes += navDoorBar('piano14', '◀ Torna alla Pianta Piano 14', [
      { step: 'loc_vano_p14', tags: 'COL14 PLC14 RNW14-1 RNW14-2', label: '⚙ Entra in Vano Tecnico P14 (Collettore 14.2 + 2×RNW) ▸' },
      { step: 'loc_sala', tags: 'Z13', label: '▾ Torna giù in Sala P13' },
      { step: 'loc_camera3', tags: 'Z14', label: '🛏 Vai a Camera 3 (P14) ▸' }
    ]);
    return finalizeSvg(W, H, 'loc_studio', season, zones, pipes, nodes, dots);
  }

  // ============================================================================
  // 6) P14 · VANO TECNICO (1,8 m²) + DISIMPEGNO P14: PLC, COLLETTORE 14.2 e 2×RNW
  // ============================================================================
  if (stepKey === 'loc_vano_p14') {
    const rnw1On = isSummer;
    const rnw2On = isPeak;
    zones += `<text class="svg-label svg-title" x="42" y="28" font-size="15.5">PIANO 14 · Dettaglio Apparati di Piano: 2 × RNW in Cascata, PLC P14 e Collettore «14.2»</text>`;
    zones += `<text class="svg-label svg-sub" x="1518" y="28" font-size="11.8" text-anchor="end">Cascata deumidificatori (48% + 61% UR) · PLC 28 I/O · Cassetta 14.2 con ingressi a destra</text>`;

    // ALTO: Circuito Chiuso Acqua Refrigerata (Montanti Cavedio 26x20 ⇄ RNW 1 + RNW 2) + Condensa PP32 -> Sifone Bagno 2
    zones += `<rect class="zone-box" x="40" y="48" width="738" height="326" rx="16"/>`;
    zones += `<text class="zone-caption" x="430" y="74" text-anchor="middle">Controsoffitto Vano Tecnico (h. 2,50 m) · 1° Stadio RNW 1 (> 48% UR)</text>`;

    zones += `<rect class="zone-box" x="796" y="48" width="724" height="326" rx="16"/>`;
    zones += `<text class="zone-caption" x="1158" y="74" text-anchor="middle">Controsoffitto Disimpegno P14 (h. 2,40 m) · 2° Stadio RNW 2 (> 61% UR)</text>`;

    nodes += portBox(54, 122, 134, 196, 'cavedio', '⇄ Cavedio 26×20', 'Mandata + Ritorno H₂O', 'MOD TECH');
    pipes += line('vp14-cw-main', [[121, 122], [121, 94], [890, 94], [890, 122]], 'link', 'link', { groupId: 'vp14-cw-s', thin: true, dim: isWinter, marker: rnw2On });
    pipes += line('vp14-cw-1', [[262, 94], [262, 122]], 'link', 'link', { groupId: 'vp14-cw-s', thin: true, dim: !rnw1On, animated: rnw1On, marker: rnw1On });
    dots += jDot(262, 94, rnw1On ? 'link' : 'border-strong');

    // Ritorno acqua chiuso sotto entrambe le unità (y=346 -> rientra in Montanti Cavedio 26x20!)
    pipes += line('vp14-cw-r2', [[920, 318], [920, 346], [292, 346]], 'warning', 'warning', { groupId: 'vp14-cw-r', thin: true, dim: !rnw2On, animated: rnw2On, marker: false });
    pipes += line('vp14-cw-r1', [[292, 318], [292, 346], [121, 346], [121, 318]], 'warning', 'warning', { groupId: 'vp14-cw-r', thin: true, dim: !rnw1On, animated: rnw1On, marker: rnw1On });
    dots += jDot(292, 346, rnw1On ? 'warning' : 'border-strong');

    // Macchina 1: RNW 1 P14 (parte già a UR > 48%!)
    nodes += wrapNode('deumidificatore_rnw', isPeak ? 1 : 0, 'RNW14-1 RDZ', '1° Deumidificatore RNW 1 Piano 14 (1° stadio prioritario >48% UR)',
      `<rect class="machine-card" x="204" y="122" width="556" height="196" rx="13"/>` +
      `<text class="svg-label svg-title" x="482" y="148" font-size="12.8" text-anchor="middle">1° Deumidificatore · RNW 1 P14 (1° Stadio Prioritario)</text>` +
      `<rect class="machine-sub" x="220" y="162" width="154" height="92" rx="8"/>` +
      `<text class="svg-label svg-temp" x="297" y="192" font-size="10.8" text-anchor="middle">${rnw1On ? 'IN MARCIA' : 'SPENTO'}</text>` +
      `<text class="svg-label svg-sub" x="297" y="214" font-size="9.6" text-anchor="middle">Soglia UR > 48%</text>` +
      `<text class="svg-label svg-sub" x="297" y="232" font-size="9.6" text-anchor="middle">Integraz. T > 27 °C</text>` +
      `${rotor(412, 208, 20, rnw1On ? 2.2 : 0)}` +
      `<rect class="machine-sub" x="452" y="162" width="290" height="92" rx="8"/>` +
      `<text class="svg-label svg-temp" x="597" y="188" font-size="10.2" text-anchor="middle">PLC P14: OUT 1 (Deum) · OUT 3 (Raffr)</text>` +
      `<text class="svg-label svg-sub" x="597" y="210" font-size="9.6" text-anchor="middle">Ripresa R 300 m³/h + «aspirazione umidità»</text>` +
      `<text class="svg-label svg-sub" x="597" y="230" font-size="9.6" text-anchor="middle">Mandata aria → Soppalco/Studio e Camere</text>` +
      pill(482, 292, rnw1On ? '1° Stadio ATTIVO (parte per primo)' : 'Inverno: Disabilitato', 10)
    );

    // Macchina 2: RNW 2 P14 (parte solo oltre UR > 61%!)
    nodes += wrapNode('deumidificatore_rnw', rnw2On ? 1 : 0, 'RNW14-2 RDZ', '2° Deumidificatore RNW 2 Piano 14 (2° stadio di rinforzo >61% UR)',
      `<g opacity="${rnw2On ? '1' : '.68'}"><rect class="machine-card" x="828" y="122" width="660" height="196" rx="13"/>` +
      `<text class="svg-label svg-title" x="1158" y="148" font-size="13.2" text-anchor="middle">2° Deumidificatore · RNW 2 P14 (2° Stadio di Rinforzo)</text>` +
      `<rect class="machine-sub" x="852" y="162" width="184" height="92" rx="8"/>` +
      `<text class="svg-label svg-temp" x="944" y="192" font-size="11" text-anchor="middle">${rnw2On ? 'RINFORZO ON!' : 'IN STANDBY'}</text>` +
      `<text class="svg-label svg-sub" x="944" y="214" font-size="9.8" text-anchor="middle">Soglia UR > 61%</text>` +
      `<text class="svg-label svg-sub" x="944" y="232" font-size="9.8" text-anchor="middle">Integraz. T > 29 °C</text>` +
      `${rotor(1104, 208, 22, rnw2On ? 2.4 : 0)}` +
      `<rect class="machine-sub" x="1168" y="162" width="296" height="92" rx="8"/>` +
      `<text class="svg-label svg-temp" x="1316" y="188" font-size="10.4" text-anchor="middle">PLC P14: OUT 8 (Deum) · OUT 9 (Raffr)</text>` +
      `<text class="svg-label svg-sub" x="1316" y="210" font-size="9.8" text-anchor="middle">Ripresa R 300 m³/h nel Disimpegno P14</text>` +
      `<text class="svg-label svg-sub" x="1316" y="230" font-size="9.8" text-anchor="middle">Scarico condensa sifonato PP32 → Bagno 2</text>` +
      pill(1158, 292, rnw2On ? '2° Stadio ATTIVO (picco afa >61%)' : 'In attesa (UR sotto 61%)', 10) + `</g>`
    );

    nodes += portBox(1338, 328, 166, 40, 'loc_bagno2', '💧 Sifone Bagno 2', '', 'PP32');
    pipes += line('vp14-cond', [[1280, 318], [1280, 348], [1338, 348]], 'link', 'link', { kind: 'condensate', dim: isWinter, marker: isSummer });

    // BASSO SX: Scatola arancione da incasso PLC EVCO c-pro 3 P14 (fedele a quattordicesimo-0.jpg!)
    nodes += wrapNode('plc_evco', 1, 'PLC14 CAN MBUS', 'PLC EVCO c-pro 3 Piano 14 (21/28 I/O · Scatola arancione a muro)',
      `<rect class="machine-card" x="40" y="392" width="388" height="428" rx="14"/>` +
      `<text class="svg-label svg-title" x="234" y="422" font-size="13.5" text-anchor="middle">Scatola Incasso Arancione · PLC P14</text>` +
      `<rect x="64" y="440" width="340" height="236" rx="10" fill="var(--cp-warning)" fill-opacity=".16" stroke="var(--cp-warning)" stroke-width="2"/>` +
      // Morsettiera uscite in alto
      `<rect x="92" y="456" width="284" height="24" rx="3" fill="var(--cp-text)" fill-opacity=".8"/>` +
      `<text class="svg-label svg-temp" x="234" y="472" font-size="9.4" fill="var(--cp-bg)" text-anchor="middle" style="fill:var(--cp-bg)">DIGITAL OUTPUTS: OUT 1 · 3 · 4 · 5 · 6 · 8 · 9</text>` +
      // Corpo bianco EVCO c-pro 3
      `<rect x="84" y="486" width="300" height="124" rx="6" fill="var(--cp-surface)" stroke="var(--cp-border-strong)" stroke-width="1.8"/>` +
      `<rect x="104" y="514" width="260" height="62" rx="5" fill="var(--cp-text)"/>` +
      `<rect x="116" y="526" width="9" height="6" rx="1" fill="var(--cp-success)"/><rect x="116" y="538" width="9" height="6" rx="1" fill="var(--cp-accent)"/>` +
      `<text x="242" y="551" font-family="Segoe UI,sans-serif" font-size="15" font-weight="800" fill="var(--cp-bg)" text-anchor="middle">EVCO c-pro 3 · P14</text>` +
      // Morsettiera verde CAN / RS485 in basso (come in foto quattordicesimo-0.jpg!)
      `<rect x="96" y="618" width="128" height="22" rx="3" fill="var(--cp-success)" fill-opacity=".85"/>` +
      `<text x="160" y="633" font-family="Consolas,monospace" font-size="9.2" font-weight="700" fill="var(--cp-bg)" text-anchor="middle">CAN+ CAN- A1+ B1-</text>` +
      `<rect x="236" y="618" width="132" height="22" rx="3" fill="var(--cp-text)" fill-opacity=".8"/>` +
      `<text class="svg-label svg-sub" x="234" y="704" font-size="10.8" text-anchor="middle">• CANbus collegato al Display EPJ e PLC P13</text>` +
      `<text class="svg-label svg-sub" x="234" y="724" font-size="10.8" text-anchor="middle">• RS-485 verso le 3 Sonde 503 del Piano 14</text>` +
      `<text class="svg-label svg-sub" x="234" y="744" font-size="10.8" text-anchor="middle">• Comanda le 5 testine RBM e i 2 RNW 411</text>` +
      pill(234, 784, 'Clicca: Spaccato Interno PLC EVCO', 10.2)
    );

    // BASSO DX: Cassetta Zincata marcata "14.2" con Collettore RBM 5 Vie (INGRESSI DA DESTRA come in foto quattordicesimo-0.jpg!!)
    const mX = 468, mY = 392, mW = 1052, mH = 428;
    let c14 = `<rect class="machine-card" x="${mX}" y="${mY}" width="${mW}" height="${mH}" rx="14" style="fill:var(--cp-surface-soft)"/>`;
    c14 += `<text class="svg-label svg-title" x="${mX + mW / 2 - 40}" y="${mY + 28}" font-size="14" text-anchor="middle">Cassetta Zincata «14.2» · Collettore RBM 5 Vie (Ingressi da DESTRA, come in foto reale!)</text>`;
    // Scritta "14.2" a pennarello nero sulla lamiera in alto a destra (identica a quattordicesimo-0.jpg!)
    c14 += `<text x="${mX + mW - 108}" y="${mY + 76}" font-family="Consolas,Segoe UI,sans-serif" font-size="30" font-weight="800" fill="var(--cp-text)" opacity=".78">14.2</text>`;

    const yTop14 = 538, yBot14 = 674;
    // Barre RBM 5 vie a sinistra, valvole BLU (sopra) e ROSSA (sotto) + chiusura sul blocco Montanti Cavedio 32x20 A DESTRA!
    c14 += `<rect x="${mX + 86}" y="${yTop14 - 11}" width="690" height="22" rx="4" fill="var(--cp-text)" fill-opacity=".88"/>`;
    c14 += `<rect x="${mX + 86}" y="${yBot14 - 11}" width="690" height="22" rx="4" fill="var(--cp-text)" fill-opacity=".88"/>`;
    for (const by of [yTop14, yBot14]) {
      c14 += `<rect x="${mX + 56}" y="${by - 28}" width="22" height="46" rx="4" fill="var(--cp-text)" fill-opacity=".82"/>`;
      c14 += `<circle cx="${mX + 64}" cy="${by - 31}" r="4.5" fill="var(--cp-danger)"/>`;
    }
    c14 += `<rect x="${mX + 786}" y="${yTop14 - 22}" width="38" height="14" rx="4" fill="var(--cp-link)"/>`;
    c14 += `<path d="M${mX + 776} ${yTop14} H${mX + 948} Q${mX + 976} ${yTop14} ${mX + 976} ${yTop14 + 28} V${mY + mH - 76}" fill="none" stroke="var(--cp-text)" stroke-width="22" stroke-linecap="round" opacity=".85"/>`;
    c14 += `<rect x="${mX + 786}" y="${yBot14 - 22}" width="38" height="14" rx="4" fill="var(--cp-danger)"/>`;
    c14 += `<path d="M${mX + 776} ${yBot14} H${mX + 888} Q${mX + 914} ${yBot14} ${mX + 914} ${yBot14 + 28} V${mY + mH - 76}" fill="none" stroke="var(--cp-text)" stroke-width="22" stroke-linecap="round" opacity=".85"/>`;
    c14 += `<rect x="${mX + 852}" y="${mY + mH - 76}" width="168" height="58" rx="10" fill="var(--cp-surface)" stroke="var(--cp-border-strong)" stroke-width="1.6"/>`;
    c14 += `<text class="svg-label svg-title" x="${mX + 936}" y="${mY + mH - 50}" font-size="10.8" text-anchor="middle">⇄ Cavedio 32×20</text>`;
    c14 += `<text class="svg-label svg-sub" x="${mX + 936}" y="${mY + mH - 34}" font-size="9.2" text-anchor="middle">Mandata da Taco · ritorno al modulo</text>`;
    c14 += `<text class="svg-label svg-temp" x="${mX + 894}" y="${yTop14 - 28}" font-size="10.2" text-anchor="middle">Ritorno Pannelli 32×20</text>`;
    c14 += `<text class="svg-label svg-temp" x="${mX + 852}" y="${yBot14 - 28}" font-size="10.2" text-anchor="middle">Mandata ${isWinter ? '38,6 °C' : '19,0 °C'}</text>`;

    const p14Heads = [
      { sub: 'Studio 1a*', out: 'OUT 4', on: true },
      { sub: 'Studio 1b*', out: 'OUT 4', on: true },
      { sub: isWinter ? 'Bagno 2*' : 'Bagno2 OFF', out: 'OUT 5', on: isWinter },
      { sub: 'Cam.3 (a/b)*', out: 'OUT 6', on: true },
      { sub: 'Cam.3 (c)*', out: 'OUT 6', on: true }
    ];
    p14Heads.forEach((hd, i) => {
      const hx = mX + 148 + i * 132;
      c14 += `<path d="M${hx} ${yTop14 - 54} Q${hx - 18} ${mY + 66} ${hx - 28} ${mY + 44}" fill="none" stroke="var(--cp-border-strong)" stroke-width="2"/>`;
      c14 += `<rect x="${hx - 22}" y="${yTop14 - 54}" width="44" height="38" rx="6" fill="var(--cp-surface)" stroke="var(--cp-${hd.on ? 'accent' : 'border-strong'})" stroke-width="1.8"/>`;
      c14 += `<text class="svg-label svg-sub" x="${hx}" y="${yTop14 - 31}" font-size="9.6" text-anchor="middle">rbm</text>`;
      c14 += `<rect x="${hx - 12}" y="${yTop14 - 16}" width="24" height="5" rx="1.5" fill="var(--cp-warning)"/>`;
      c14 += `<rect x="${hx - 11}" y="${yBot14 - 44}" width="22" height="26" rx="3" fill="var(--cp-surface)" stroke="var(--cp-border-strong)" stroke-width="1.4"/>`;
      c14 += `<rect x="${hx - 7}" y="${hd.on ? yBot14 - 26 : yBot14 - 40}" width="14" height="4.5" rx="1.5" fill="var(--cp-danger)"/>`;
      c14 += `<rect x="${hx - 14}" y="${yBot14 - 18}" width="28" height="7" rx="2" fill="var(--cp-surface)"/>`;
      const sCol = hd.on ? supT : 'border-strong';
      const rCol = hd.on ? (isWinter ? 'link' : 'warning') : 'border-strong';
      const lOp = hd.on ? '.88' : '.34';
      const uSt14 = sCol === rCol ? `var(--cp-${sCol})` : makeGrad([hx - 12, mY + mH - 18], [hx + 12, mY + mH - 18], sCol, rCol);
      c14 += `<path d="M${hx - 12} ${yBot14 + 11} V${mY + mH - 36} Q${hx - 12} ${mY + mH - 18} ${hx} ${mY + mH - 18} Q${hx + 12} ${mY + mH - 18} ${hx + 12} ${mY + mH - 36} V${yTop14 + 11}" fill="none" stroke="${uSt14}" stroke-width="5.2" stroke-linecap="round" opacity="${lOp}"/>`;
      c14 += `<rect x="${hx - 50}" y="${yTop14 + 26}" width="100" height="36" rx="6" fill="var(--cp-surface)" stroke="var(--cp-border)" stroke-width="1.2"/>`;
      c14 += `<text class="svg-label svg-temp" x="${hx}" y="${yTop14 + 42}" font-size="10" text-anchor="middle">${esc(hd.out)}</text>`;
      c14 += `<text class="svg-label svg-sub" x="${hx}" y="${yTop14 + 56}" font-size="9.4" text-anchor="middle">${esc(hd.sub)}</text>`;
    });
    c14 += `<text class="svg-label svg-sub" x="${mX + 430}" y="${mY + 74}" font-size="10.2" text-anchor="middle">*Ordine esatto delle 5 testine sul retro valvole P14 da confermare con foto etichette</text>`;
    nodes += wrapNode('collettore_rbm', isWinter ? 0 : 1, 'COL14 Z14', 'Collettore RBM 5 Vie Piano 14 (Cassetta 14.2) · Clicca per spaccato interno', c14);

    pipes += line('vp14-plc-heads', [[428, 468], [468, 468]], 'accent', 'accent', { kind: 'power', thin: true, marker: true });

    nodes += navDoorBar('piano14', '◀ Torna alla Pianta Piano 14', [
      { step: 'loc_studio', tags: 'Z14', label: '💻 Porta SX → Studio / Soppalco' },
      { step: 'loc_bagno2', tags: 'Z14', label: '🚿 Porta Fronte → Bagno 2' },
      { step: 'loc_camera3', tags: 'Z14', label: '🛏 Porta DX → Camera 3 (Matrimoniale)' }
    ]);
    return finalizeSvg(W, H, 'loc_vano_p14', season, zones, pipes, nodes, dots);
  }

  // ============================================================================
  // 7) P14 · BAGNO 2 (2,8 m², doccia 80×170, VMC R80 a soffitto, OUT 5)
  // ============================================================================
  if (stepKey === 'loc_bagno2') {
    zones += `<text class="svg-label svg-title" x="42" y="28" font-size="15.5">PIANO 14 · Vista Reale Locale: BAGNO 2 (2,8 m² · Doccia 80×170 · h. 2,70 / 2,40 m)</text>`;
    zones += `<text class="svg-label svg-sub" x="1518" y="28" font-size="11.8" text-anchor="end">Anello P14-A.2-4 (OUT 5): attivo in inverno · ESCLUSO in estate · Sonda 503 Modbus #2</text>`;

    zones += `<rect class="zone-box" x="40" y="48" width="1480" height="148" rx="16"/>`;
    zones += `<text class="zone-caption" x="780" y="74" text-anchor="middle">A Soffitto (h. 2,40 m) · Bocchetta VMC R80 (200×150 A SOFFITTO · separata dai Deumidificatori)</text>`;
    zones += `<g class="out-of-scope" style="opacity:.78">` +
      airGrille(690, 104, 180, 46, 'VMC R80 · 200×150', 'Aspirazione a soffitto verso colonna VMC condominiale', 'border-strong') +
      `</g>`;

    zones += `<rect class="zone-box" x="40" y="212" width="1480" height="370" rx="16"/>`;
    nodes += portBox(54, 246, 118, 66, 'loc_vano_p14', '← Da RNW P14', 'Condensa PP32', 'RNW14-1 RNW14-2');
    zones += `<rect x="182" y="242" width="170" height="88" rx="10" fill="var(--cp-surface)" stroke="var(--cp-link)" stroke-width="1.5"/>`;
    zones += `<text class="svg-label svg-title" x="267" y="264" font-size="11.2" text-anchor="middle">Sifone a Muro PP32</text>`;
    zones += `<rect x="316" y="510" width="84" height="48" rx="8" fill="var(--cp-surface-soft)" stroke="var(--cp-border-strong)" stroke-width="1.4"/>`;
    zones += `<text class="svg-label svg-sub" x="358" y="538" font-size="9.6" text-anchor="middle">Colonna Scarico</text>`;
    pipes += line('b2-cond-in', [[172, 286], [242, 286], [242, 314], [274, 314], [274, 286], [364, 286], [364, 510]], 'link', 'link', { kind: 'condensate', dim: isWinter, marker: isSummer });

    nodes += portBox(54, 412, 82, 54, 'loc_vano_p14', '⇄ PLC P14', 'RS-485', 'PLC14');
    nodes += wallProbe503(152, 382, 'Sonda Bagno 2', 'Modbus #2 · P14', isWinter ? 'Set Inverno: 21,5 °C' : 'Estate: solo misura T/UR', 'SND MBUS Z14');
    pipes += line('b2-mbus', [[136, 438], [152, 438]], 'accent', 'accent', { kind: 'bus', thin: true, marker: true });

    zones += `<g>` +
      `<rect x="420" y="246" width="174" height="114" rx="8" fill="var(--cp-bg-elevated)" stroke="var(--cp-border-strong)" stroke-width="1.6"/>` +
      `<rect x="408" y="380" width="198" height="116" rx="8" fill="var(--cp-surface)" stroke="var(--cp-border-strong)" stroke-width="1.8"/>` +
      `<text class="svg-label svg-sub" x="507" y="444" font-size="11" text-anchor="middle">Lavabo (131 cm)</text>` +
      `<rect x="652" y="428" width="76" height="96" rx="16" fill="var(--cp-surface)" stroke="var(--cp-border-strong)" stroke-width="1.6"/>` +
      `<text class="svg-label svg-sub" x="690" y="482" font-size="10.4" text-anchor="middle">WC</text>` +
      `<rect x="752" y="428" width="76" height="96" rx="16" fill="var(--cp-surface)" stroke="var(--cp-border-strong)" stroke-width="1.6"/>` +
      `<text class="svg-label svg-sub" x="790" y="482" font-size="10.4" text-anchor="middle">Bidet</text>` +
      `</g>`;
    zones += towelWarmer(878, 286);

    zones += `<g><rect x="1020" y="236" width="468" height="328" rx="10" fill="var(--cp-bg-elevated)" stroke="var(--cp-border-strong)" stroke-width="2"/>` +
      `<rect x="1034" y="248" width="244" height="304" rx="6" fill="var(--cp-surface)" fill-opacity=".62" stroke="var(--cp-link)" stroke-width="1.5"/>` +
      `<path d="M1174 288 H1214" stroke="var(--cp-border-strong)" stroke-width="4" stroke-linecap="round"/>` +
      `<text class="svg-label svg-title" x="1156" y="406" font-size="13" text-anchor="middle">Box Doccia 80 × 170 cm</text>` +
      `<text class="svg-label svg-sub" x="1156" y="428" font-size="10.5" text-anchor="middle">(h. 2,70 m)</text>` +
      `<rect x="1316" y="286" width="144" height="176" rx="6" fill="var(--cp-surface)" stroke="var(--cp-border-strong)" stroke-width="1.8"/>` +
      `<text class="svg-label svg-sub" x="1388" y="374" font-size="10.6" text-anchor="middle">Finestra 80×130</text></g>`;

    const b2Label = isWinter
      ? 'Spaccato Pavimento Gres · Anello P14-A.2-4 (OUT 5 ATTIVO: Mandata 38,6 °C · Setpoint 21,5 °C)'
      : 'Spaccato Pavimento Gres · Anello P14-A.2-4 (OUT 5) — ⊘ ESCLUSO IN ESTATE ("Attiva in Estate = No")';
    zones += wrapNode('pavimento_radiante', isWinter ? 0 : 1, 'Z14 COL14', 'Pavimento Radiante Bagno 2 (Anello P14-A.2-4 · OUT 5)',
      floorSlabBox(40, 598, 1480, 226, b2Label, isWinter)
    );
    nodes += portBox(56, 642, 154, 168, 'loc_vano_p14', '⇄ Collettore 14.2', 'Via Bagno 2 (OUT 5)', 'COL14');
    const ySup = 652, yRet = 802;
    pipes += line('b2-sup', [[210, ySup], [250, ySup]], supT, supT, { groupId: 'b2-loop', thin: true, animated: isWinter, dim: !isWinter, marker: false });
    pipes += line('b2-ret', [[284, yRet], [210, yRet]], retT, retT, { groupId: 'b2-loop', thin: true, animated: isWinter, dim: !isWinter, marker: isWinter });
    addFloorLoop('b2-c', 250, 990, ySup, yRet, isWinter, isWinter ? 'Anello Bagno 2 CALDO (OUT 5 ON)' : '⊘ BAGNO 2 CHIUSO IN ESTATE (0 L/h)', 'b2-loop', 'b2-loop');
    zones += `<rect class="callout-box" x="1036" y="656" width="452" height="132" rx="12"/>` +
      `<text class="svg-label svg-title" x="1262" y="684" font-size="12.6" text-anchor="middle">Blocco Estivo Identico a Bagno 1</text>` +
      `<text class="svg-label svg-sub" x="1262" y="708" font-size="10.8" text-anchor="middle">Anche in Bagno 2 «Attiva in Estate» è impostato su NO:</text>` +
      `<text class="svg-label svg-sub" x="1262" y="728" font-size="10.8" text-anchor="middle">nessun raffreddamento del pavimento umido; per scaldare al</text>` +
      `<text class="svg-label svg-sub" x="1262" y="748" font-size="10.8" text-anchor="middle">bisogno c'è lo scaldasalviette elettrico IRSAP Ares.</text>`;

    nodes += navDoorBar('piano14', '◀ Torna alla Pianta Piano 14', [
      { step: 'loc_vano_p14', tags: 'COL14 RNW14-1 RNW14-2', label: '⚙ Torna a Disimpegno / Vano Tecnico P14' },
      { step: 'loc_camera3', tags: 'Z14', label: '🛏 Vai a Camera 3 (Matrimoniale) ▸' },
      { step: 'loc_bagno1', tags: 'Z13', label: '🚿 Confronta con Bagno 1 sottostante (P13) ▾' }
    ]);
    return finalizeSvg(W, H, 'loc_bagno2', season, zones, pipes, nodes, dots);
  }

  // ============================================================================
  // 8) P14 · CAMERA 3 / MATRIMONIALE (16,1 m², M170, Sonda Modbus #3, OUT 6)
  // ============================================================================
  if (stepKey === 'loc_camera3') {
    zones += `<text class="svg-label svg-title" x="42" y="28" font-size="15.5">PIANO 14 · Vista Reale Locale: CAMERA 3 / MATRIMONIALE (16,1 m² · h. 2,70 m · «CAMERA 2» in pianta)</text>`;
    zones += `<text class="svg-label svg-sub" x="1518" y="28" font-size="11.8" text-anchor="end">3 anelli pavimento P14-A.2-3a/b/c (OUT 6) · Sonda 503 Modbus #3 · Bocchetta M170 (300×150)</text>`;

    // Veletta sopra ingresso con CIRCUITO ARIA CHIUSO (RNW P14 -> M170 -> Ripresa -> RNW P14)
    zones += `<rect class="zone-box" x="40" y="48" width="1480" height="152" rx="16"/>`;
    zones += `<text class="zone-caption" x="780" y="74" text-anchor="middle">Veletta Ingresso · Circuito Aria Chiuso M170 (300×150 mm) ⇄ Deumidificatori P14</text>`;
    nodes += portBox(64, 92, 184, 96, 'loc_vano_p14', '⇄ 2 × RNW 411 P14', 'Mandata M170 + Ripresa', 'RNW14-1 RNW14-2');
    pipes += line('c3-duct', [[248, 120], [336, 120]], isPeak ? 'link' : 'success', isPeak ? 'link' : 'success', { kind: 'air', thin: true, dim: isWinter, marker: false });
    pipes += line('c3-air-loop', [[524, 120], [748, 120], [748, 182], [248, 182]], isPeak ? 'link' : 'success', 'warning', { kind: 'air', thin: true, dim: isWinter, marker: isSummer });
    nodes += wrapNode('deumidificatore_rnw', isPeak ? 1 : 0, 'RNW14-1 RNW14-2', 'Bocchetta M170 (300×150 mm, 170 m³/h) sopra ingresso Camera 3',
      airGrille(336, 98, 188, 44, 'M170 · 300×150 (170 m³/h)', isWinter ? 'Inverno: ferma' : (isPeak ? 'Doppio stadio RNW1+RNW2 → ripresa' : 'Aria secca RNW1 → ripresa'), isWinter ? 'border-strong' : 'success', 'above')
    );

    zones += `<rect class="callout-box" x="980" y="92" width="510" height="88" rx="11"/>` +
      `<text class="svg-label svg-title" x="1235" y="116" font-size="11.8" text-anchor="middle">Allineamento Nomi tra Display, Pianta e Appunto PLC</text>` +
      `<text class="svg-label svg-sub" x="1235" y="138" font-size="10.4" text-anchor="middle">• Display DOMO: «Camera3» (Modbus #3, OUT 6)</text>` +
      `<text class="svg-label svg-sub" x="1235" y="156" font-size="10.4" text-anchor="middle">• Tavola architettonica: «CAMERA 2» (16,1 m²) · Appunto PLC: «Cam 2»</text>`;

    // Pareti e stanza matrimoniale 16,1 m²
    zones += `<rect class="zone-box" x="40" y="214" width="1480" height="368" rx="16"/>`;
    zones += `<rect x="68" y="248" width="154" height="316" rx="6" fill="var(--cp-surface)" stroke="var(--cp-border-strong)" stroke-width="1.8"/>` +
      `<circle cx="204" cy="412" r="4.5" fill="var(--cp-border-strong)"/>` +
      `<text class="svg-label svg-sub" x="145" y="396" font-size="10.8" text-anchor="middle">Porta 80×210</text>` +
      `<text class="svg-label svg-sub" x="145" y="416" font-size="9.8" text-anchor="middle">← Disimpegno P14</text>`;

    nodes += wallProbe503(264, 316, 'Sonda Camera 3', 'Modbus #3 · P14', isWinter ? 'Inverno: 21,5 °C (Notte)' : 'Estate: 25,0 °C + Rugiada', 'SND MBUS Z14');
    nodes += portBox(264, 466, 188, 56, 'loc_vano_p14', '⇄ Bus RS-485 PLC P14', 'Porta Master A2/B2 (19200)', 'PLC14');
    pipes += line('c3-mbus', [[358, 466], [358, 430]], 'accent', 'accent', { kind: 'bus', thin: true, marker: true });

    zones += `<g><rect x="504" y="336" width="534" height="224" rx="12" fill="var(--cp-bg-elevated)" stroke="var(--cp-border-strong)" stroke-width="1.6"/>` +
      `<rect x="524" y="312" width="494" height="34" rx="6" fill="var(--cp-surface)" stroke="var(--cp-border-strong)" stroke-width="1.6"/>` +
      `<rect x="572" y="358" width="178" height="60" rx="8" fill="var(--cp-surface)" stroke="var(--cp-border)" stroke-width="1.4"/>` +
      `<rect x="792" y="358" width="178" height="60" rx="8" fill="var(--cp-surface)" stroke="var(--cp-border)" stroke-width="1.4"/>` +
      `<text class="svg-label svg-sub" x="771" y="494" font-size="11.6" text-anchor="middle">Camera Matrimoniale Principale (16,1 m² · Gruppo "Notte" P14)</text></g>`;

    zones += `<g><rect x="1096" y="242" width="388" height="320" rx="8" fill="var(--cp-bg-elevated)" stroke="var(--cp-border-strong)" stroke-width="2"/>` +
      `<rect x="1116" y="256" width="168" height="292" rx="4" fill="var(--cp-surface)" fill-opacity=".65" stroke="var(--cp-link)" stroke-width="1.4"/>` +
      `<rect x="1296" y="256" width="168" height="292" rx="4" fill="var(--cp-surface)" fill-opacity=".65" stroke="var(--cp-link)" stroke-width="1.4"/>` +
      `<text class="svg-label svg-title" x="1290" y="396" font-size="12.2" text-anchor="middle">Porta-Finestra 140×(110+130)</text>` +
      `<text class="svg-label svg-sub" x="1290" y="418" font-size="10.4" text-anchor="middle">Verso Copertura / Terrazza Nord</text></g>`;

    // BASSO: Spaccato Pavimento Parquet con i 3 Anelli P14-A.2-3a, 3b, 3c (OUT 6)
    zones += wrapNode('pavimento_radiante', isWinter ? 0 : 1, 'Z14 COL14', 'Pavimento Radiante Camera 3 (circuiti P14-A.2-3a/b/c su OUT 6)',
      floorSlabBox(40, 598, 1480, 226, `Spaccato Pavimento Parquet (16,1 m²) · Anelli P14-A.2-3a / 3b / 3c su Uscita OUT 6 (${isWinter ? 'Mandata 38,6 °C · Setpoint 21,5 °C' : 'Raffrescamento 19,0 °C · Setpoint 25,0 °C'})`, true)
    );
    nodes += portBox(56, 642, 154, 168, 'loc_vano_p14', '⇄ Collettore 14.2', 'Vie Camera 3 (OUT 6)', 'COL14');
    const ySup = 650, yRet = 804;
    pipes += line('c3-sup-hdr', [[210, ySup], [1080, ySup]], supT, supT, { groupId: 'c3-sup', thin: true, marker: false });
    pipes += line('c3-ret-hdr', [[1114, yRet], [210, yRet]], retT, retT, { groupId: 'c3-ret', thin: true, marker: true });
    addFloorLoop('c3-a', 240, 600, ySup, yRet, true, 'P14-A.2-3a (Ingresso)', 'c3-sup', 'c3-ret');
    addFloorLoop('c3-b', 660, 1020, ySup, yRet, true, 'P14-A.2-3b (Centro)', 'c3-sup', 'c3-ret');
    addFloorLoop('c3-c', 1080, 1470, ySup, yRet, true, 'P14-A.2-3c (Vetrata)', 'c3-sup', 'c3-ret');

    nodes += navDoorBar('piano14', '◀ Torna alla Pianta Piano 14', [
      { step: 'loc_vano_p14', tags: 'COL14 RNW14-1 RNW14-2', label: '⚙ Torna a Disimpegno / Vano Tecnico P14' },
      { step: 'loc_studio', tags: 'Z14', label: '💻 Vai a Studio / Soppalco (P14)' },
      { step: 'loc_camera1', tags: 'Z13', label: '🛏 Confronta con Camera 1 sottostante (P13) ▾' }
    ]);
    return finalizeSvg(W, H, 'loc_camera3', season, zones, pipes, nodes, dots);
  }

  return null;
}
