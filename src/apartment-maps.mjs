export const mapStyle = `
.vector-map{display:block;width:100%;height:100%;overflow:visible;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
.svg-label{fill:var(--cp-text);font-family:"Segoe UI",Aptos,Calibri,-apple-system,BlinkMacSystemFont,sans-serif;pointer-events:none}
.svg-title{font-weight:700;fill:var(--cp-text)}
.svg-sub{fill:var(--cp-text-muted);font-weight:500}
.svg-temp{font-family:Consolas,"Courier New",monospace;font-weight:700;fill:var(--cp-text)}
.zone-box{fill:var(--cp-surface-soft);fill-opacity:.58;stroke:var(--cp-border);stroke-width:1.6;stroke-dasharray:6 5}
.zone-caption{fill:var(--cp-text-muted);font-size:13.5px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;pointer-events:none}
.machine-card{fill:var(--cp-surface);stroke:var(--cp-border-strong);stroke-width:2;transition:stroke .16s ease,stroke-width .16s ease,transform .16s ease}
.machine-sub{fill:var(--cp-bg-elevated);stroke:var(--cp-border-strong);stroke-width:1.5}
.plate-pack{fill:var(--cp-surface-soft);stroke:var(--cp-border-strong);stroke-width:1.8}
.pipe-casing{fill:none;stroke:var(--cp-border-strong);stroke-width:8.8;stroke-linecap:round;stroke-linejoin:round;opacity:.4}
.pipe-core{fill:none;stroke-width:5.2;stroke-linecap:round;stroke-linejoin:round}
.pipe-core.thin{stroke-width:3.8}
.pipe-casing.thin{stroke-width:6.6}
.pipe-sheen{fill:none;stroke:var(--cp-sheen);stroke-width:1.4;stroke-linecap:round;stroke-linejoin:round;pointer-events:none}
.ref-casing{fill:none;stroke:var(--cp-accent);stroke-width:8.2;stroke-linecap:round;stroke-linejoin:round;opacity:.32}
.ref-casing.thin{stroke-width:6.4}
.ref-channel{fill:none;stroke:var(--cp-surface);stroke-width:5.2;stroke-linecap:round;stroke-linejoin:round}
.ref-channel.thin{stroke-width:4}
.ref-core{fill:none;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}
.ref-core.vapour{stroke-dasharray:9 6}
.ref-core.mixture{stroke-dasharray:2.6 5.4}
.ref-core.loop{stroke-dasharray:7 4 2.4 4}
.thermal-track{fill:none;stroke:var(--cp-warning);stroke-width:2.8;stroke-dasharray:6 5;stroke-linecap:round;opacity:.85}
.map-node{cursor:pointer;outline:none}
.map-node:hover .machine-card,.map-node:focus-visible .machine-card,.map-node.highlighted .machine-card{stroke:var(--cp-accent);stroke-width:3.5}
.map-node:hover .tag-pill-bg,.map-node:focus-visible .tag-pill-bg,.map-node.highlighted .tag-pill-bg{fill:var(--cp-accent);stroke:var(--cp-accent)}
.map-node:hover .tag-pill-text,.map-node:focus-visible .tag-pill-text,.map-node.highlighted .tag-pill-text{fill:var(--cp-accent-fg)}
.tag-pill-bg{fill:var(--cp-accent-soft);stroke:var(--cp-accent);stroke-width:1.4;transition:fill .15s ease}
.tag-pill-text{fill:var(--cp-accent);font-family:Consolas,"Courier New",monospace;font-weight:700;pointer-events:none}
.flow-layer{pointer-events:none}
@media(max-width:1023px),(max-height:540px){.pc-detail{display:none}}
`;

export function renderApartmentMap(stepKey, season = 'winter', prefix = 'map') {
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const isWinter = season === 'winter';
  const isSummer = season === 'summer' || season === 'peak';
  const isPeak = season === 'peak';

  let gradSeq = 0;
  const defs = ['danger', 'link', 'warning', 'accent', 'success'].map(tone =>
    `<marker id="${prefix}-arr-${tone}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="3.8" markerHeight="3.8" orient="auto"><path d="M0 1L9 5L0 9Z" fill="var(--cp-${tone})"/></marker>`
  );

  const makeGrad = (p1, p2, fromT, toT) => {
    const id = `${prefix}-g-${++gradSeq}`;
    defs.push(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${p1[0]}" y1="${p1[1]}" x2="${p2[0]}" y2="${p2[1]}"><stop offset="0%" stop-color="var(--cp-${fromT})"/><stop offset="100%" stop-color="var(--cp-${toT})"/></linearGradient>`);
    return `url(#${id})`;
  };

  const roundPath = pts => {
    if (pts.length < 2) return '';
    let out = `M${pts[0][0]} ${pts[0][1]}`;
    for (let i = 1; i < pts.length; i++) {
      const prev = pts[i - 1], curr = pts[i], next = pts[i + 1];
      const dx1 = curr[0] - prev[0], dy1 = curr[1] - prev[1];
      const l1 = Math.hypot(dx1, dy1);
      let ex = curr[0], ey = curr[1], q = '';
      if (next) {
        const dx2 = next[0] - curr[0], dy2 = next[1] - curr[1];
        const l2 = Math.hypot(dx2, dy2);
        const r = Math.min(11, l1 / 2.4, l2 / 2.4);
        if (r > 1.5 && (dx1 || dy1) && (dx2 || dy2)) {
          ex = curr[0] - Math.sign(dx1) * r;
          ey = curr[1] - Math.sign(dy1) * r;
          q = `Q${curr[0]} ${curr[1]} ${curr[0] + Math.sign(dx2) * r} ${curr[1] + Math.sign(dy2) * r}`;
        }
      }
      out += `L${ex} ${ey}${q}`;
    }
    return out;
  };

  const line = (pts, fromT, toT = fromT, opts = {}) => {
    const { thin = false, animated = true, speed = 54, marker = true, dim = false, kind = 'water' } = opts;
    const d = roundPath(pts);
    const stroke = dim ? 'var(--cp-border-strong)' : (fromT === toT ? `var(--cp-${fromT})` : makeGrad(pts[0], pts.at(-1), fromT, toT));
    const anim = (animated && !dim) ? ` data-flow-path="1" data-fluid-kind="${kind}" data-speed="${speed}" data-temp-start="${fromT}" data-temp-end="${toT}"` : '';
    const mEnd = (marker && !dim) ? ` marker-end="url(#${prefix}-arr-${toT})"` : '';
    const op = dim ? '.28' : '1';
    if (kind === 'bus' || kind === 'power') {
      const dash = kind === 'bus' ? ' stroke-dasharray="6 4"' : '';
      return `<g opacity="${op}"><path d="${d}" fill="none" stroke="${stroke}" stroke-width="${thin ? 2.2 : 3}" stroke-linecap="round" stroke-linejoin="round"${dash}${anim}${mEnd}/></g>`;
    }
    if (kind === 'air') {
      return `<g opacity="${op}"><path d="${d}" fill="none" stroke="var(--cp-border)" stroke-width="${thin ? 9 : 13}" stroke-linecap="round" stroke-linejoin="round" opacity=".52"/><path d="${d}" fill="none" stroke="${stroke}" stroke-width="${thin ? 2.6 : 3.4}" stroke-dasharray="8 5" stroke-linecap="round"${anim}${mEnd}/></g>`;
    }
    if (kind === 'condensate') {
      return `<g opacity="${op}"><path d="${d}" fill="none" stroke="var(--cp-border-strong)" stroke-width="4.8" stroke-linecap="round" opacity=".4"/><path d="${d}" fill="none" stroke="var(--cp-link)" stroke-width="2.4" stroke-dasharray="3 6" stroke-linecap="round"${anim}${mEnd}/></g>`;
    }
    const cls = thin ? ' thin' : '';
    return `<g opacity="${op}"><path d="${d}" class="pipe-casing${cls}"/><path d="${d}" class="pipe-core${cls}" style="stroke:${stroke}"${anim}${mEnd}/><path d="${d}" class="pipe-sheen"/></g>`;
  };

  const pill = (cx, cy, label, fs = 11.5) => {
    const w = Math.max(42, label.length * (fs * 0.64) + 16), h = fs + 9;
    return `<g class="tag-pill"><rect class="tag-pill-bg" x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}" rx="${h / 2}"/><text class="tag-pill-text" x="${cx}" y="${cy + fs * 0.35}" font-size="${fs}" text-anchor="middle">${esc(label)}</text></g>`;
  };

  const wrapNode = (machineId, modeIdx, tags, ariaLbl, inner) =>
    `<g class="map-node" data-open-machine="${esc(machineId)}" data-machine-mode="${modeIdx}" data-tags="${esc(tags)}" role="button" tabindex="0" aria-label="${esc(ariaLbl)} · Entra nello spaccato interno">${inner}</g>`;

  const rotor = (cx, cy, r = 15, rpm = 1.6) =>
    `<circle class="machine-sub" cx="${cx}" cy="${cy}" r="${r}"/>` +
    `<g data-rotor="1" data-cx="${cx}" data-cy="${cy}" data-rpm="${rpm}">` +
    [0, 90, 180, 270].map(a => `<path d="M${cx} ${cy}L${cx + r - 3} ${cy - 4}L${cx + r - 3} ${cy + 4}Z" fill="var(--cp-accent)" transform="rotate(${a} ${cx} ${cy})"/>`).join('') +
    `<circle cx="${cx}" cy="${cy}" r="3.2" fill="var(--cp-accent)"/></g>`;

  // Componente grafico realistico: Collettore RBM in cassetta zincata (Ritorno con testine sopra, Mandata con flussometri sotto)
  const drawManifoldWidget = (x, y, w, h, floorNum, heads, modeForCutaway) => {
    let s = `<rect class="machine-card" x="${x}" y="${y}" width="${w}" height="${h}" rx="13"/>`;
    s += `<text class="svg-label svg-title" x="${x + w / 2}" y="${y + 21}" font-size="13.5" text-anchor="middle">Collettore RBM P${floorNum} (${heads.length} vie)</text>`;
    // Barra superiore Ritorno + valvola blu
    const bx = x + 28, bw = w - 44;
    s += `<rect x="${bx}" y="${y + 62}" width="${bw}" height="12" rx="3" fill="var(--cp-text)" fill-opacity=".85"/>`;
    s += `<rect x="${x + 12}" y="${y + 56}" width="14" height="18" rx="3" fill="var(--cp-link)"/>`;
    // Barra inferiore Mandata + valvola rossa
    s += `<rect x="${bx}" y="${y + 112}" width="${bw}" height="12" rx="3" fill="var(--cp-text)" fill-opacity=".85"/>`;
    s += `<rect x="${x + 12}" y="${y + 106}" width="14" height="18" rx="3" fill="var(--cp-danger)"/>`;
    const step = (bw - 18) / Math.max(1, heads.length - 1);
    heads.forEach(([lbl, active], i) => {
      const hx = bx + 9 + i * step;
      // Tubo blu verso massetto
      s += `<line x1="${hx}" y1="${y + 74}" x2="${hx}" y2="${y + h - 8}" stroke="var(--cp-link)" stroke-width="3.2" opacity="${active ? '.85' : '.28'}"/>`;
      // Testina bianca RBM sopra
      s += `<rect x="${hx - 9}" y="${y + 34}" width="18" height="26" rx="3.5" fill="var(--cp-surface)" stroke="var(--cp-border-strong)" stroke-width="1.3"/>`;
      s += `<rect x="${hx - 5}" y="${active ? y + 48 : y + 53}" width="10" height="3.5" fill="var(--cp-${active ? 'danger' : 'border-strong'})"/>`;
      s += `<text class="svg-label svg-temp pc-detail" x="${hx}" y="${y + 31}" font-size="8.5" text-anchor="middle">${esc(lbl)}</text>`;
      // Flussometro sotto
      s += `<rect x="${hx - 5}" y="${y + 92}" width="10" height="19" rx="2" fill="var(--cp-surface)" stroke="var(--cp-border-strong)" stroke-width="1.1"/>`;
      s += `<rect x="${hx - 3.5}" y="${active ? y + 103 : y + 95}" width="7" height="3" fill="var(--cp-danger)"/>`;
    });
    s += pill(x + w - 42, y + h - 16, `COL${floorNum} · ⚙`, 10.5);
    return wrapNode('collettore_rbm', modeForCutaway, `COL${floorNum}`, `Collettore RBM Piano ${floorNum}`, s);
  };

  // Componente grafico realistico: Unità orizzontale controsoffitto RDZ RNW 411
  const drawRnwWidget = (x, y, w, h, title, sub, tag, activeDeum, activeInt) => {
    const modeM = activeInt ? 1 : 0;
    let s = `<rect class="machine-card" x="${x}" y="${y}" width="${w}" height="${h}" rx="13"/>`;
    s += `<text class="svg-label svg-title" x="${x + w / 2 - 14}" y="${y + 21}" font-size="13" text-anchor="middle">${esc(title)}</text>`;
    s += `<text class="svg-label svg-sub" x="${x + w / 2 - 14}" y="${y + 38}" font-size="10.8" text-anchor="middle">${esc(sub)}</text>`;
    // Batterie interne + compressore + ventilatore centrifugo
    s += `<rect class="plate-pack" x="${x + 14}" y="${y + 48}" width="18" height="${h - 60}" rx="4"/>`;
    s += `<rect x="${x + 38}" y="${y + 48}" width="22" height="${h - 60}" rx="4" fill="var(--cp-link)" fill-opacity="${activeDeum ? '.26' : '.06'}" stroke="var(--cp-${activeDeum ? 'link' : 'border-strong'})"/>`;
    s += `<rect x="${x + 66}" y="${y + 48}" width="22" height="${h - 60}" rx="4" fill="var(--cp-danger)" fill-opacity="${activeDeum ? '.22' : '.06'}" stroke="var(--cp-${activeDeum ? 'danger' : 'border-strong'})"/>`;
    s += rotor(x + 116, y + 76, 18, activeDeum ? (activeInt ? 2.8 : 1.7) : 0);
    // Scatola grigia scheda RDZ sul fianco destro
    s += `<rect class="machine-sub" x="${x + w - 58}" y="${y + 46}" width="46" height="44" rx="6"/>`;
    s += `<circle cx="${x + w - 46}" cy="${y + 58}" r="3.5" fill="var(--cp-danger)"/>`;
    s += `<circle cx="${x + w - 33}" cy="${y + 58}" r="3.5" fill="var(--cp-${activeDeum ? 'success' : 'border-strong'})"/>`;
    s += `<text class="svg-label svg-temp" x="${x + w - 35}" y="${y + 78}" font-size="9.5" text-anchor="middle">RDZ</text>`;
    s += pill(x + w - 52, y + h - 15, `${tag} · ⚙`, 10);
    return wrapNode('deumidificatore_rnw', modeM, `${tag} RDZ`, title, s);
  };

  // Componente grafico realistico: Controllore DIN EVCO c-pro 3 giga
  const drawPlcWidget = (x, y, w, h, title, modelSub, tag, modeIdx, activePortsTxt) => {
    let s = `<rect class="machine-card" x="${x}" y="${y}" width="${w}" height="${h}" rx="12"/>`;
    // Morsetti neri superiori
    for (let i = 0; i < 6; i++) s += `<rect x="${x + 14 + i * ((w - 28) / 6)}" y="${y + 6}" width="${(w - 46) / 6}" height="8" rx="2" fill="var(--cp-text)" opacity=".78"/>`;
    // Fascia centrale nera EVCO c-pro 3
    s += `<rect x="${x + 10}" y="${y + 20}" width="${w - 20}" height="44" rx="6" fill="var(--cp-text)"/>`;
    s += `<rect x="${x + 16}" y="${y + 27}" width="9" height="4.5" rx="1.5" fill="var(--cp-success)"/>`;
    s += `<rect x="${x + 16}" y="${y + 36}" width="9" height="4.5" rx="1.5" fill="var(--cp-success)"/>`;
    s += `<rect x="${x + 16}" y="${y + 45}" width="9" height="4.5" rx="1.5" fill="var(--cp-accent)"/>`;
    s += `<text x="${x + w / 2 + 6}" y="${y + 40}" font-family="Segoe UI, sans-serif" font-size="13.5" font-weight="800" fill="var(--cp-bg)" text-anchor="middle">${esc(title)}</text>`;
    s += `<text x="${x + w / 2 + 6}" y="${y + 56}" font-family="Consolas, monospace" font-size="9.8" font-weight="700" fill="var(--cp-accent)" text-anchor="middle">${esc(modelSub)}</text>`;
    // Connettore verde inferiore CAN/RS485
    s += `<rect x="${x + 14}" y="${y + h - 24}" width="66" height="16" rx="3" fill="var(--cp-success)" fill-opacity=".28" stroke="var(--cp-success)"/>`;
    s += `<text class="svg-label svg-temp" x="${x + 47}" y="${y + h - 12}" font-size="8.8" text-anchor="middle">CAN·485</text>`;
    s += `<text class="svg-label svg-temp pc-detail" x="${x + w / 2 + 34}" y="${y + h - 12}" font-size="9.8" text-anchor="middle">${esc(activePortsTxt)}</text>`;
    return wrapNode('plc_evco', modeIdx, tag, title, s);
  };

  // ============================================================================
  // VISTA 1 — PRINCIPIO FISICO: ACQUA RADIANTE + ARIA DEUMIDIFICATA + RUGIADA
  // ============================================================================
  if (stepKey === 'step1') {
    const W = 1560, H = 740;
    let zones = '', pipes = '', nodes = '';
    zones += `<rect class="zone-box" x="20" y="18" width="410" height="704" rx="16"/><text class="zone-caption" x="38" y="44">1 · Cavedio Tecnico (Consegna e Separazione)</text>`;
    zones += `<rect class="zone-box" x="458" y="18" width="1082" height="334" rx="16"/><text class="zone-caption" x="476" y="44">2 · Controsoffitto · Trattamento Aria e Umidità (Calore Latente + Integrazione)</text>`;
    zones += `<rect class="zone-box" x="458" y="372" width="698" height="350" rx="16"/><text class="zone-caption" x="476" y="398">3 · Pavimento Radiante · Calore Sensibile e Vincolo del Punto di Rugiada</text>`;
    zones += `<rect class="zone-box" x="1176" y="372" width="364" height="350" rx="16"/><text class="zone-caption" x="1194" y="398">4 · Misura Ambiente e Controllo Domo</text>`;

    const supT = isWinter ? 'danger' : 'link';
    const retT = isWinter ? 'link' : 'warning';

    // Tubazioni principali tra Cavedio, RNW 411 e Pavimento
    pipes += line([[36, 98], [218, 98]], supT, supT, { marker: true });
    // Ramo alto diretto acqua fredda -> TECH -> RNW 411
    pipes += line([[218, 98], [218, 152], [306, 152]], 'link', 'link', { dim: isWinter, marker: false });
    pipes += line([[392, 152], [540, 152]], 'link', 'link', { dim: isWinter, marker: isSummer });
    pipes += line([[540, 232], [360, 232], [360, 636], [244, 636]], 'warning', 'warning', { thin: true, dim: isWinter, marker: false });
    // Ramo centrale miscelato -> SAUTER 3-vie -> Taco ES2 -> Collettore -> Pavimento
    pipes += line([[218, 98], [218, 304]], supT, supT, { marker: false });
    pipes += line([[218, 384], [218, 456]], supT, supT, { marker: false });
    pipes += line([[218, 526], [516, 526]], supT, supT, { marker: true });
    // Ritorno pavimento -> ricircolo in 3-vie SAUTER + ritorno su Apator ELF 2
    pipes += line([[516, 606], [312, 606], [312, 344], [258, 344]], retT, retT, { thin: true, speed: 36, marker: true });
    pipes += line([[312, 606], [312, 636], [244, 636]], retT, retT, { marker: false });
    pipes += line([[134, 636], [36, 636]], retT, retT, { marker: true });

    // Aria ricircolo stanza <-> RNW 411 + Scarico condensa PP32
    const airTone = isPeak ? 'link' : 'success';
    pipes += line([[984, 156], [1238, 156]], airTone, airTone, { kind: 'air', dim: isWinter, speed: isPeak ? 76 : 50 });
    pipes += line([[1238, 226], [984, 226]], 'warning', 'warning', { kind: 'air', dim: isWinter, speed: isPeak ? 76 : 50 });
    pipes += line([[696, 274], [696, 322], [936, 322]], 'link', 'link', { kind: 'condensate', dim: isWinter });

    // Segnali bus e comandi da EPJ/PLC
    pipes += line([[1358, 524], [1358, 578]], 'accent', 'accent', { kind: 'bus', thin: true });
    pipes += line([[1208, 636], [620, 636], [620, 606]], 'accent', 'accent', { kind: 'bus', thin: true });
    pipes += line([[1358, 578], [1358, 310], [928, 310], [928, 260]], 'accent', 'accent', { kind: 'bus', thin: true, dim: isWinter });

    // Nodi cliccabili Cavedio
    nodes += wrapNode('modulo_utenza', isWinter ? 0 : 1, 'MOD', 'Ingresso Condominiale Cavedio',
      `<rect class="machine-card" x="48" y="64" width="144" height="68" rx="12"/><text class="svg-label svg-title" x="120" y="92" font-size="13.5" text-anchor="middle">Rete Condominio</text><text class="svg-label svg-temp" x="120" y="114" font-size="12" text-anchor="middle">${isWinter ? 'Mandata ~43 °C' : 'Mandata ~14 °C'}</text>`);

    nodes += wrapNode('valvola_tech', isSummer ? 1 : 0, 'TECH', 'Valvola freddo TECH 230V NC',
      `<rect class="machine-card" x="292" y="116" width="114" height="72" rx="12"/><text class="svg-label svg-title" x="349" y="144" font-size="13" text-anchor="middle">Valvola TECH</text><text class="svg-label svg-temp" x="349" y="166" font-size="11" text-anchor="middle">${isSummer ? 'APERTA (14 °C)' : 'CHIUSA (NC)'}</text>`);

    nodes += wrapNode('valvola_sauter', isWinter ? 0 : 1, 'SAUTER', 'Valvola miscelatrice 3 vie SAUTER',
      `<rect class="machine-card" x="150" y="294" width="136" height="92" rx="14"/><text class="svg-label svg-title" x="218" y="324" font-size="13.5" text-anchor="middle">3-Vie SAUTER</text><text class="svg-label svg-sub" x="218" y="345" font-size="11" text-anchor="middle">Miscela col ritorno</text>${pill(218, 368, isWinter ? 'PI → 38,6 °C' : 'PI → 19,0 °C', 11)}`);

    nodes += wrapNode('pompa_taco', 0, 'TACO', 'Circolatore elettronico Taco ES2',
      `<rect class="machine-card" x="150" y="446" width="136" height="84" rx="14"/>${rotor(184, 488, 17, 1.9)}<text class="svg-label svg-title" x="242" y="482" font-size="13" text-anchor="middle">Taco ES2</text><text class="svg-label svg-temp" x="242" y="502" font-size="10.5" text-anchor="middle">NTC mandata</text>`);

    nodes += wrapNode('contatore_elf2', isWinter ? 0 : 1, 'ELF2', 'Contatore di energia Apator ELF 2',
      `<rect class="machine-card" x="116" y="600" width="136" height="72" rx="26"/><text class="svg-label svg-title" x="184" y="630" font-size="13" text-anchor="middle">Apator ELF 2</text><text class="svg-label svg-temp" x="184" y="651" font-size="11" text-anchor="middle">${isWinter ? 'kWh Caldo' : 'kWh Freddo'}</text>`);

    // Nodo grande Deumidificatore RNW 411 + Bocchette Stanza
    nodes += drawRnwWidget(540, 96, 444, 180,
      'Deumidificatore Controsoffitto RDZ RNW 411',
      isWinter ? 'Spento in inverno (solo il pavimento riscalda)' : (isPeak ? 'ID2 + ID3 attivi · 300 m³/h · Toglie umidità + raffresca (~19 °C)' : 'ID2 Isotermico · 200 m³/h · Condensa vapore e rende aria neutra (~26 °C)'),
      'RNW13', isSummer, isPeak);

    nodes += wrapNode('deumidificatore_rnw', 0, 'PP32', 'Scarico condensa sifonato PP32',
      `<rect class="machine-sub" x="936" y="302" width="176" height="38" rx="10"/><text class="svg-label svg-temp" x="1024" y="325" font-size="11.5" text-anchor="middle">Sifone → Bagno PP32</text>`);

    nodes += wrapNode('deumidificatore_rnw', isPeak ? 1 : 0, 'RNW13', 'Bocchette aria ambiente',
      `<rect class="machine-card" x="1238" y="106" width="272" height="164" rx="16"/><text class="svg-label svg-title" x="1374" y="138" font-size="15" text-anchor="middle">Aria nelle Stanze</text><text class="svg-label svg-temp" x="1374" y="172" font-size="14" text-anchor="middle">${isWinter ? 'Ricircolo fermo' : (isPeak ? 'Aria fresca ~19 °C · 38% UR' : 'Aria neutra ~26 °C · 38% UR')}</text><text class="svg-label svg-sub" x="1374" y="202" font-size="12" text-anchor="middle">${isWinter ? 'Nessun getto d’aria in inverno' : 'Punto di rugiada abbattuto!'}</text>${pill(1374, 240, '⚙ Vedi ciclo interno RNW', 11)}`);

    // Collettore RBM + Pavimento Radiante
    nodes += drawManifoldWidget(516, 446, 206, 178, 13, [['S', true], ['S', true], ['B1', isWinter], ['C1', true]], isWinter ? 0 : 1);

    let floorInner = `<rect class="machine-card" x="764" y="426" width="366" height="266" rx="16"/>` +
      `<text class="svg-label svg-title" x="947" y="456" font-size="15" text-anchor="middle">Pannelli a Pavimento + Massetto</text>` +
      line([[722, 514], [812, 514], [1082, 514], [1082, 554], [812, 554], [812, 594], [1082, 594], [722, 594]], supT, retT, { thin: true, marker: false }) +
      `<text class="svg-label svg-temp" x="947" y="488" font-size="14" text-anchor="middle">${isWinter ? '38,6 → 33 °C (Cede calore)' : '19,0 → 23 °C (> 11,7 °C rugiada!)'}</text>` +
      `<text class="svg-label svg-sub" x="947" y="642" font-size="12" text-anchor="middle">${isWinter ? 'Tutti gli ambienti attivi (inclusi i bagni)' : 'Pavimento asciutto · Bagni esclusi in estate'}</text>` +
      pill(947, 670, 'Z13 · ⚙ Spaccato massetto', 11);
    nodes += wrapNode('pavimento_radiante', isWinter ? 0 : 1, 'Z13', 'Pavimento radiante Kilma', floorInner);

    // Pannello EPJgraph + PLC EVCO Domo
    nodes += wrapNode('pannello_epj_sonde', isWinter ? 0 : 2, 'EPJ SND', 'Pannello EPJgraph e Sonde Temperatura/Umidità',
      `<rect class="machine-card" x="1204" y="420" width="308" height="104" rx="14"/><rect x="1220" y="434" width="88" height="62" rx="6" fill="var(--cp-link)" fill-opacity=".2" stroke="var(--cp-link)"/><text class="svg-label svg-temp" x="1264" y="462" font-size="11" text-anchor="middle">22,4 °C</text><text class="svg-label svg-temp" x="1264" y="480" font-size="11" text-anchor="middle">46,8 %</text><text class="svg-label svg-title" x="1410" y="454" font-size="13.5" text-anchor="middle">EPJgraph + Sonde</text><text class="svg-label svg-sub" x="1410" y="476" font-size="11.5" text-anchor="middle">Misura T, UR e Rugiada</text>${pill(1410, 502, 'EPJ · SND · ⚙', 10.5)}`);

    nodes += drawPlcWidget(1208, 578, 300, 114, 'PLC EVCO c-pro 3 Domo', 'Curva climatica · Anticondensa · Relè', 'PLC13', 0, isWinter ? 'OUT1 · OUT8..11 ON' : 'OUT2 · OUT3 · OUT8 ON');

    return `<svg xmlns="http://www.w3.org/2000/svg" class="vector-map scene" data-diagram="step1" viewBox="0 0 ${W} ${H}" role="group" aria-label="Principio fisico impianto">` +
      `<defs>${defs.join('')}</defs><g>${zones}</g><g>${pipes}</g><g>${nodes}</g><g class="flow-layer" aria-hidden="true"></g></svg>`;
  }

  // ============================================================================
  // VISTA 2 — MAPPA DINAMICA COMPLETA DELL'APPARTAMENTO (CAVEDIO + P14 + P13)
  // ============================================================================
  if (stepKey === 'step2') {
    const W = 1780, H = 900;
    let zones = '', pipes = '', nodes = '';

    // 3 Grandi contenitori architettonici reali: Cavedio a sinistra, Piano 14 sopra, Piano 13 sotto
    zones += `<rect class="zone-box" x="16" y="16" width="434" height="868" rx="18"/><text class="zone-caption" x="34" y="42">Cavedio Tecnico Esterno + Quadro e Pannello</text>`;
    zones += `<rect class="zone-box" x="472" y="16" width="1292" height="424" rx="18"/><text class="zone-caption" x="492" y="42">Piano 14 · Livello Superiore (Collettore 5 vie · 3 Zone Modbus · 2 Deumidificatori RNW 411 · PLC 28 pt)</text>`;
    zones += `<rect class="zone-box" x="472" y="460" width="1292" height="424" rx="18"/><text class="zone-caption" x="492" y="486">Piano 13 · Livello Inferiore (Collettore 7 vie · Sala CAN + 2 Zone Modbus · 1 Deumidificatore RNW 411 · PLC 43 pt)</text>`;

    const supT = isWinter ? 'danger' : 'link';
    const retT = isWinter ? 'link' : 'warning';

    // --- DORSALI IDRAULICHE CONTINUE DAL CAVEDIO A PIANO 14 E PIANO 13 ---
    // Mandata condominiale -> Stacco a T nel modulo cavedio
    pipes += line([[164, 96], [268, 96]], supT, supT, { marker: false });
    // Ramo diretto acqua refrigerata (14 °C): Stacco -> TECH -> dorsale salita a RNW14-1, RNW14-2 e RNW13
    pipes += line([[268, 96], [356, 96], [356, 152]], 'link', 'link', { dim: isWinter, marker: false });
    pipes += line([[356, 224], [432, 224], [432, 82], [1168, 82]], 'link', 'link', { thin: true, dim: isWinter, marker: isSummer });
    pipes += line([[1168, 82], [1484, 82]], 'link', 'link', { thin: true, dim: !isPeak, marker: isPeak });
    pipes += line([[432, 224], [432, 536], [1188, 536]], 'link', 'link', { thin: true, dim: isWinter, marker: isSummer });

    // Ramo miscelato pannelli: T -> 3-vie SAUTER -> Taco ES2 -> dorsale Collettore P14 (32×20) e Collettore P13 (20×15)
    pipes += line([[268, 96], [268, 162]], supT, supT, { marker: false });
    pipes += line([[268, 242], [268, 286]], supT, supT, { marker: false });
    pipes += line([[268, 358], [408, 358], [408, 204], [500, 204]], supT, supT, { marker: true });
    pipes += line([[408, 358], [408, 650], [500, 650]], supT, supT, { marker: true });

    // Ritorni dai due collettori -> ricircolo su SAUTER + ritorno su Apator ELF 2
    pipes += line([[500, 146], [388, 146], [388, 434], [216, 434]], retT, retT, { thin: true, marker: false });
    pipes += line([[500, 592], [388, 592], [388, 434]], retT, retT, { thin: true, marker: false });
    pipes += line([[216, 434], [216, 202], [236, 202]], retT, retT, { thin: true, speed: 34, marker: true });
    pipes += line([[216, 434], [216, 482], [184, 482]], retT, retT, { marker: true });
    // Ritorno deumidificatori verso ELF 2
    pipes += line([[1188, 636], [444, 636], [444, 482], [216, 482]], 'warning', 'warning', { thin: true, dim: isWinter, marker: false });
    pipes += line([[78, 482], [28, 482]], retT, retT, { marker: true });

    // Collegamenti Collettore P14 -> 3 Zone P14
    pipes += line([[742, 118], [804, 118]], supT, supT, { thin: true });
    pipes += line([[742, 184], [804, 184]], supT, supT, { thin: true, dim: isSummer }); // Bagno2 OFF in estate!
    pipes += line([[742, 250], [804, 250]], supT, supT, { thin: true });

    // Collegamenti Collettore P13 -> 3 Zone P13
    pipes += line([[742, 562], [804, 562]], supT, supT, { thin: true });
    pipes += line([[742, 628], [804, 628]], supT, supT, { thin: true, dim: isSummer }); // Bagno1 OFF in estate!
    pipes += line([[742, 694], [804, 694]], supT, supT, { thin: true });

    // Scarichi condensa sifonati PP32 (P14 e P13)
    pipes += line([[1290, 208], [1290, 242], [1606, 242]], 'link', 'link', { kind: 'condensate', dim: isWinter });
    pipes += line([[1590, 208], [1590, 242], [1606, 242]], 'link', 'link', { kind: 'condensate', dim: !isPeak });
    pipes += line([[1330, 660], [1330, 694], [1594, 694]], 'link', 'link', { kind: 'condensate', dim: isWinter });

    // Rete CANbus (EPJgraph <-> PLC P13 <-> PLC P14) + Bus Sonde Modbus + Alimentazione QE-A
    pipes += line([[344, 626], [460, 626], [460, 816], [804, 816]], 'accent', 'accent', { kind: 'bus', thin: true });
    pipes += line([[460, 626], [460, 368], [804, 368]], 'accent', 'accent', { kind: 'bus', thin: true });
    pipes += line([[1124, 368], [1210, 368]], 'link', 'link', { kind: 'bus', thin: true });
    pipes += line([[1124, 816], [1210, 816]], 'link', 'link', { kind: 'bus', thin: true });
    pipes += line([[232, 742], [232, 712]], 'danger', 'danger', { kind: 'power', thin: true });

    // --- NODI CAVEDIO TECNICO (SINISTRA) ---
    nodes += wrapNode('modulo_utenza', isWinter ? 0 : 1, 'MOD', 'Modulo d’utenza Cavedio (Ingresso Condominiale)',
      `<rect class="machine-card" x="34" y="62" width="134" height="68" rx="12"/><text class="svg-label svg-title" x="101" y="89" font-size="12.5" text-anchor="middle">Ingresso Rete</text><text class="svg-label svg-temp" x="101" y="109" font-size="11" text-anchor="middle">${isWinter ? 'Calda ~43 °C' : 'Fredda ~14 °C'}</text>${pill(101, 124, 'MOD · ⚙', 9.8)}`);

    nodes += wrapNode('valvola_sauter', isWinter ? 0 : 1, 'SAUTER MOD', 'Miscelatrice 3 vie SAUTER',
      `<rect class="machine-card" x="218" y="158" width="102" height="84" rx="12"/><text class="svg-label svg-title" x="269" y="184" font-size="12" text-anchor="middle">SAUTER 3v</text><text class="svg-label svg-temp" x="269" y="203" font-size="10.5" text-anchor="middle">${isWinter ? '38,6 °C' : '19,0 °C'}</text>${pill(269, 226, 'SAUTER', 9.5)}`);

    nodes += wrapNode('valvola_tech', isSummer ? 1 : 0, 'TECH MOD', 'Valvola freddo TECH 230V NC',
      `<rect class="machine-card" x="328" y="148" width="96" height="78" rx="12"/><text class="svg-label svg-title" x="376" y="173" font-size="11.8" text-anchor="middle">TECH NC</text><text class="svg-label svg-temp" x="376" y="192" font-size="10" text-anchor="middle">${isSummer ? 'P13·OUT2 ON' : 'Chiusa'}</text>${pill(376, 212, 'TECH', 9.5)}`);

    nodes += wrapNode('pompa_taco', 0, 'TACO MOD', 'Circolatore Taco ES2 + NTC mandata',
      `<rect class="machine-card" x="206" y="284" width="126" height="78" rx="12"/>${rotor(234, 322, 15, 1.9)}<text class="svg-label svg-title" x="288" y="314" font-size="12" text-anchor="middle">Taco ES2</text><text class="svg-label svg-temp" x="288" y="332" font-size="9.8" text-anchor="middle">OUT1 · +NTC</text>${pill(288, 350, 'TACO', 9.5)}`);

    nodes += wrapNode('contatore_elf2', isWinter ? 0 : 1, 'ELF2 MOD', 'Contatore di energia Apator ELF 2',
      `<rect class="machine-card" x="68" y="446" width="122" height="72" rx="26"/><text class="svg-label svg-title" x="129" y="475" font-size="12" text-anchor="middle">Apator ELF 2</text><text class="svg-label svg-temp" x="129" y="494" font-size="10.2" text-anchor="middle">${isWinter ? 'kWh Caldo' : 'kWh Freddo'}</text>`);

    // Pannello unico EPJgraph + Quadro Elettrico QE-A in basso a sinistra
    nodes += wrapNode('pannello_epj_sonde', 0, 'EPJ', 'Pannello unico Sala EVCO EPJgraph su CANbus',
      `<rect class="machine-card" x="42" y="566" width="302" height="122" rx="14"/><rect x="56" y="582" width="106" height="74" rx="6" fill="var(--cp-link)" fill-opacity=".2" stroke="var(--cp-link)" stroke-width="1.6"/><text class="svg-label svg-temp" x="109" y="606" font-size="10.5" text-anchor="middle">🏠 5.6° · P13↔14</text><text class="svg-label svg-temp" x="109" y="625" font-size="11" text-anchor="middle">30.7° | 22.4°</text><text class="svg-label svg-temp" x="109" y="643" font-size="10.5" text-anchor="middle">46.8% | 11.7°</text><text class="svg-label svg-title" x="252" y="602" font-size="13" text-anchor="middle">Pannello EPJgraph</text><text class="svg-label svg-sub" x="252" y="622" font-size="10.8" text-anchor="middle">1 solo display in Sala (CAN)</text><text class="svg-label svg-sub" x="252" y="639" font-size="10.8" text-anchor="middle">Seleziona P13 o P14 + Sonda</text>${pill(252, 666, 'EPJ · CAN 99 · ⚙', 10)}`);

    nodes += wrapNode('quadro_qea', 0, 'QE-A TR3', 'Quadro Elettrico Appartamento QE-A (Q3, TR3 24V, Q4)',
      `<rect class="machine-card" x="42" y="738" width="380" height="122" rx="14"/><text class="svg-label svg-title" x="232" y="764" font-size="13.5" text-anchor="middle">Quadro Elettrico Alloggio QE-A</text><rect class="machine-sub" x="58" y="778" width="112" height="64" rx="8"/><text class="svg-label svg-temp" x="114" y="801" font-size="10.8" text-anchor="middle">Q3 · 10A 30mA</text><text class="svg-label svg-sub" x="114" y="819" font-size="9.8" text-anchor="middle">F3.3 → PLC 230V</text><rect class="machine-sub" x="180" y="778" width="108" height="64" rx="8"/><text class="svg-label svg-temp" x="234" y="801" font-size="10.8" text-anchor="middle">TR3 · 100 VA</text><text class="svg-label svg-sub" x="234" y="819" font-size="9.8" text-anchor="middle">F3.2 → 24V Sonde</text><rect class="machine-sub" x="298" y="778" width="108" height="64" rx="8"/><text class="svg-label svg-temp" x="352" y="801" font-size="10.8" text-anchor="middle">Q4 · 10A 30mA</text><text class="svg-label svg-sub" x="352" y="819" font-size="9.8" text-anchor="middle">Forza 3×RNW</text>`);

    // --- PIANO 14 · LIVELLO SUPERIORE ---
    nodes += drawManifoldWidget(500, 86, 242, 196, 14,
      [['1', true], ['2', true], ['3', isWinter], ['4', true], ['5', true]], isWinter ? 0 : 1);

    const zones14 = [
      [78, 'Studio (Zona scala)', 'P14·OUT4 · Modbus 1 · 21,5 / 23 °C', true],
      [152, 'Bagno2 (WC)', isWinter ? 'P14·OUT5 · Modbus 2 · 21,5 °C' : 'P14·OUT5 · ESCLUSO IN ESTATE', isWinter],
      [226, 'Camera3 (Cam 2)', 'P14·OUT6 · Modbus 3 · 21,5 / 25 °C', true]
    ];
    for (const [zy, zName, zSub, zAct] of zones14) {
      nodes += wrapNode('pavimento_radiante', isWinter ? 0 : 1, 'Z14', zName,
        `<g opacity="${zAct ? '1' : '.48'}"><rect class="machine-card" x="804" y="${zy}" width="310" height="62" rx="11"/><text class="svg-label svg-title" x="959" y="${zy + 25}" font-size="13" text-anchor="middle">${esc(zName)}</text><text class="svg-label svg-temp" x="959" y="${zy + 46}" font-size="10.5" text-anchor="middle">${esc(zSub)}</text></g>`);
    }

    // 2 Deumidificatori RNW 411 al Piano 14 (1° stadio 48% + 2° stadio 61%)
    nodes += drawRnwWidget(1152, 92, 286, 116, 'P14 · RNW 1 (1° Stadio)', 'Notte · 48% UR (OUT1) · 27 °C (OUT3)', 'RNW14-1', isSummer, isPeak);
    nodes += drawRnwWidget(1456, 92, 286, 116, 'P14 · RNW 2 (2° Stadio)', 'Notte · 61% UR (OUT8) · 29 °C (OUT9)', 'RNW14-2', isPeak, isPeak);

    nodes += wrapNode('scheda_rdz', isPeak ? 1 : 0, 'RDZ', 'Schede RDZ + Scarico Condensa P14',
      `<rect class="machine-sub" x="1558" y="224" width="184" height="36" rx="9"/><text class="svg-label svg-temp" x="1650" y="246" font-size="10.8" text-anchor="middle">Sifoni → Bagno2 PP32</text>`);

    // PLC P14 + 3 Sonde Modbus 503 P14 + Schede RDZ P14
    nodes += drawPlcWidget(804, 314, 320, 108, 'PLC Piano 14 · EVCO BASIC', '28 I/O · Uscite: 1, 3, 4, 5, 6, 8, 9', 'PLC14', 1,
      isWinter ? 'OUT4,5,6 ON' : (isPeak ? 'OUT1,3,4,6,8,9 ON' : 'OUT1,4,6 ON · OUT5 OFF'));

    nodes += wrapNode('pannello_epj_sonde', 1, 'SND', '3 Sonde 503 Modbus Piano 14',
      `<rect class="machine-card" x="1210" y="314" width="268" height="108" rx="12"/><text class="svg-label svg-title" x="1344" y="340" font-size="13" text-anchor="middle">3 × Sonde 503 NewtOhm P14</text><text class="svg-label svg-temp" x="1344" y="362" font-size="10.8" text-anchor="middle">RS-485 A2/B2 · 19200 8N1 · 24V</text><text class="svg-label svg-sub" x="1344" y="382" font-size="10.5" text-anchor="middle">1 Studio · 2 Bagno2 · 3 Camera3</text>${pill(1344, 404, 'SND · Reg. 1007–1023', 9.8)}`);

    nodes += wrapNode('scheda_rdz', isPeak ? 1 : 0, 'RDZ', 'Schede a bordo macchina RDZ P14',
      `<rect class="machine-card" x="1502" y="314" width="240" height="108" rx="12"/><text class="svg-label svg-title" x="1622" y="340" font-size="13" text-anchor="middle">2 × Schede RDZ 0701448</text><text class="svg-label svg-temp" x="1622" y="362" font-size="10.8" text-anchor="middle">NTC Acqua ≤23 °C · Fan/Comp</text><text class="svg-label svg-sub" x="1622" y="382" font-size="10.5" text-anchor="middle">${isPeak ? 'Tap 2 · 300 m³/h attivo' : 'Tap 5 · 200 m³/h'}</text>${pill(1622, 404, 'RDZ · ID1/ID2/ID3 · ⚙', 9.8)}`);

    // --- PIANO 13 · LIVELLO INFERIORE ---
    nodes += drawManifoldWidget(500, 530, 242, 196, 13,
      [['S', true], ['S', true], ['S', true], ['S', true], ['B1', isWinter], ['C1', true], ['C1', true]], isWinter ? 0 : 1);

    const zones13 = [
      [522, 'Sala (4 anelli: S, S, S, S)', 'P13·OUT8 · Sonda EPJ CAN · 21,5 / 23,5 °C', true],
      [596, 'Bagno1 (1 anello: B.1)', isWinter ? 'P13·OUT9 · Modbus 2 · 21,5 °C' : 'P13·OUT9 · ESCLUSO IN ESTATE', isWinter],
      [670, 'Camera1 (2 anelli: C.1, C.1)', 'P13·OUT11 · Modbus 1 · 21,5 / 25 °C', true]
    ];
    for (const [zy, zName, zSub, zAct] of zones13) {
      nodes += wrapNode('pavimento_radiante', isWinter ? 0 : 1, 'Z13', zName,
        `<g opacity="${zAct ? '1' : '.48'}"><rect class="machine-card" x="804" y="${zy}" width="310" height="62" rx="11"/><text class="svg-label svg-title" x="959" y="${zy + 25}" font-size="13" text-anchor="middle">${esc(zName)}</text><text class="svg-label svg-temp" x="959" y="${zy + 46}" font-size="10.5" text-anchor="middle">${esc(zSub)}</text></g>`);
    }

    // 1 Deumidificatore RNW 411 al Piano 13 + Bocchette + Scarico PP32
    nodes += drawRnwWidget(1188, 526, 336, 134, 'P13 · RNW 1 (Gruppo Unico)', '59% UR (OUT3) · 27 °C (OUT10) · Cool OUT2', 'RNW13', isSummer, isPeak);

    nodes += wrapNode('deumidificatore_rnw', isPeak ? 1 : 0, 'PP32 RNW13', 'Bocchette aria e scarico condensa P13',
      `<rect class="machine-card" x="1552" y="526" width="190" height="134" rx="12"/><text class="svg-label svg-title" x="1647" y="554" font-size="13" text-anchor="middle">Bocchette Aria</text><text class="svg-label svg-temp" x="1647" y="578" font-size="11.2" text-anchor="middle">${isWinter ? 'Inattive in inverno' : (isPeak ? 'Aria fresca ~19 °C' : 'Aria neutra ~26 °C')}</text><text class="svg-label svg-sub" x="1647" y="602" font-size="10.5" text-anchor="middle">Canali ricircolo + interpiano</text><text class="svg-label svg-temp" x="1647" y="642" font-size="10.5" text-anchor="middle">Sifone → Bagno1 PP32</text>`);

    // PLC P13 + 2 Sonde Modbus P13 + Porta BMS Slave 62 / Scheda RDZ P13
    nodes += drawPlcWidget(804, 758, 320, 108, 'PLC Piano 13 · EVCO PLUS AO', '43 I/O «DOMO 43» · Uscite: 1,2,3,8,9,10,11', 'PLC13', 0,
      isWinter ? 'OUT1,8,9,11 ON' : (isPeak ? 'OUT1,2,3,8,10,11 ON' : 'OUT1,2,3,8,11 ON'));

    nodes += wrapNode('pannello_epj_sonde', 1, 'SND', '2 Sonde 503 Modbus Piano 13',
      `<rect class="machine-card" x="1210" y="758" width="268" height="108" rx="12"/><text class="svg-label svg-title" x="1344" y="784" font-size="13" text-anchor="middle">2 × Sonde 503 NewtOhm P13</text><text class="svg-label svg-temp" x="1344" y="806" font-size="10.8" text-anchor="middle">RS-485 A2/B2 · 19200 8N1 · 24V</text><text class="svg-label svg-sub" x="1344" y="826" font-size="10.5" text-anchor="middle">1 Camera1 · 2 Bagno1 (Sala su CAN)</text>${pill(1344, 848, 'SND · + Slave 62 BMS', 9.8)}`);

    nodes += wrapNode('scheda_rdz', isPeak ? 1 : 0, 'RDZ BMS', 'Scheda RDZ P13 e Porta Slave Condominiale 62',
      `<rect class="machine-card" x="1502" y="758" width="240" height="108" rx="12"/><text class="svg-label svg-title" x="1622" y="784" font-size="13" text-anchor="middle">Scheda RDZ P13 + BMS</text><text class="svg-label svg-temp" x="1622" y="806" font-size="10.6" text-anchor="middle">P13 A1/B1: Slave 62 (9600 8N2)</text><text class="svg-label svg-sub" x="1622" y="826" font-size="10.5" text-anchor="middle">Riceve T_est 5,6 °C + Stagione</text>${pill(1622, 848, 'RDZ · BMS · ⚙', 9.8)}`);

    return `<svg xmlns="http://www.w3.org/2000/svg" class="vector-map scene" data-diagram="step2" viewBox="0 0 ${W} ${H}" role="group" aria-label="Mappa dinamica completa appartamento P13 e P14">` +
      `<defs>${defs.join('')}</defs><g>${zones}</g><g>${pipes}</g><g>${nodes}</g><g class="flow-layer" aria-hidden="true"></g></svg>`;
  }

  // ============================================================================
  // VISTA 3 — ARCHITETTURA ELETTRICA (QE-A), BUS DIGITALI E MORSETTIERE PLC
  // ============================================================================
  const W = 1780, H = 900;
  let zones = '', pipes = '', nodes = '';

  zones += `<rect class="zone-box" x="18" y="16" width="336" height="868" rx="18"/><text class="zone-caption" x="34" y="42">1 · Quadro QE-A e Rete Condominiale</text>`;
  zones += `<rect class="zone-box" x="376" y="16" width="380" height="868" rx="18"/><text class="zone-caption" x="392" y="42">2 · Reti CANbus e RS-485 Modbus</text>`;
  zones += `<rect class="zone-box" x="778" y="16" width="468" height="868" rx="18"/><text class="zone-caption" x="794" y="42">3 · I Due PLC EVCO e le Porte Cablate</text>`;
  zones += `<rect class="zone-box" x="1268" y="16" width="494" height="868" rx="18"/><text class="zone-caption" x="1284" y="42">4 · Attuatori 230V, Pompa e Schede RDZ</text>`;

  // Linee elettriche da QE-A: F3.3 (230V PLC), TR3/F3.2 (24V SELV Sonde), Q4 (230V Forza 3×RNW)
  pipes += line([[332, 136], [802, 136]], 'danger', 'danger', { kind: 'power', thin: true });
  pipes += line([[580, 136], [580, 524], [802, 524]], 'danger', 'danger', { kind: 'power', thin: true });
  pipes += line([[332, 314], [402, 314]], 'link', 'link', { kind: 'power', thin: true });
  pipes += line([[372, 314], [372, 654], [402, 654]], 'link', 'link', { kind: 'power', thin: true });
  pipes += line([[332, 502], [364, 502], [364, 868], [1515, 868], [1515, 834]], 'danger', 'danger', { kind: 'power', thin: true });

  // Rete CANbus (EPJgraph <-> PLC14 <-> PLC13) + Modbus Master A2/B2 + Modbus Slave A1/B1
  pipes += line([[730, 152], [802, 152]], 'accent', 'accent', { kind: 'bus' });
  pipes += line([[764, 152], [764, 558], [802, 558]], 'accent', 'accent', { kind: 'bus' });
  pipes += line([[730, 326], [802, 326]], 'link', 'link', { kind: 'bus' });
  pipes += line([[730, 654], [802, 654]], 'link', 'link', { kind: 'bus' });
  pipes += line([[332, 756], [802, 756]], 'warning', 'warning', { kind: 'bus' });

  // Uscite PLC P14 -> carichi P14
  const p14Map = [
    [130, 'OUT1 → RNW1 Deum (48%)', isSummer, 118],
    [172, 'OUT3 → RNW1 Int (27 °C)', isPeak, 148],
    [214, 'OUT4 → Studio (Zona scala)', true, 250],
    [256, 'OUT5 → Bagno2 (Estate NO)', isWinter, 280],
    [298, 'OUT6 → Camera3 (Cam 2)', true, 310],
    [340, 'OUT8 → RNW2 Deum (61%)', isPeak, 376],
    [382, 'OUT9 → RNW2 Int (29 °C)', isPeak, 404]
  ];
  for (const [py, , on, ty] of p14Map) {
    pipes += line([[1222, py], [1292, ty]], on ? 'accent' : 'border-strong', on ? 'accent' : 'border-strong', { kind: 'power', thin: true, animated: on, dim: !on });
  }

  // Uscite PLC P13 -> carichi Cavedio e P13
  const p13Map = [
    [526, 'OUT1 → Pompa Taco (60 s)', true, 514],
    [566, 'OUT2 → Valvola Cool TECH', isSummer, 554],
    [606, 'OUT3 → RNW1 Deum (59%)', isSummer, 778],
    [646, 'OUT8 → Sala (4 testine S)', true, 646],
    [686, 'OUT9 → Bagno1 (Estate NO)', isWinter, 676],
    [726, 'OUT10 → RNW1 Int (27 °C)', isPeak, 810],
    [766, 'OUT11 → Camera1 (2 testine C1)', true, 706],
    [814, 'PI AO → Miscelatrice SAUTER', true, 480]
  ];
  for (const [py, , on, ty] of p13Map) {
    pipes += line([[1222, py], [1292, ty]], on ? 'accent' : 'border-strong', on ? 'accent' : 'border-strong', { kind: 'power', thin: true, animated: on, dim: !on });
  }

  // Nodi Colonna 1 (QE-A e BMS)
  nodes += wrapNode('quadro_qea', 0, 'QE-A', 'Interruttore Q3 e Fusibile F3.3 230V',
    `<rect class="machine-card" x="38" y="74" width="294" height="124" rx="13"/><text class="svg-label svg-title" x="185" y="102" font-size="14" text-anchor="middle">QE-A · Q3 Termoregolazione</text><text class="svg-label svg-temp" x="185" y="124" font-size="11.2" text-anchor="middle">RCBO 10A 30mA Tipo A → F3.3 (2A)</text><text class="svg-label svg-sub" x="185" y="146" font-size="11" text-anchor="middle">Alimenta a 230 VAC PLC13, PLC14 e testine</text>${pill(185, 176, 'QE-A · 230 VAC · ⚙', 10.5)}`);

  nodes += wrapNode('quadro_qea', 0, 'TR3 QE-A', 'Trasformatore di sicurezza TR3 100 VA 24V SELV',
    `<rect class="machine-card" x="38" y="252" width="294" height="124" rx="13"/><text class="svg-label svg-title" x="185" y="280" font-size="14" text-anchor="middle">Trasformatore TR3 (100 VA)</text><text class="svg-label svg-temp" x="185" y="302" font-size="11.2" text-anchor="middle">F3.1 (4A) 230V → F3.2 24 V SELV</text><text class="svg-label svg-sub" x="185" y="324" font-size="11" text-anchor="middle">Isolamento sicuro per le 5 sonde 503</text>${pill(185, 354, 'TR3 · 24 V SELV · ⚙', 10.5)}`);

  nodes += wrapNode('quadro_qea', 1, 'QE-A', 'Interruttore Q4 Potenza Deumidificatori',
    `<rect class="machine-card" x="38" y="438" width="294" height="128" rx="13"/><text class="svg-label svg-title" x="185" y="466" font-size="14" text-anchor="middle">QE-A · Q4 Deumidificatori</text><text class="svg-label svg-temp" x="185" y="488" font-size="11.2" text-anchor="middle">RCBO 10A 30mA Tipo A · 2,5 mm²</text><text class="svg-label svg-sub" x="185" y="510" font-size="11" text-anchor="middle">Potenza F-N-PE separata dai consensi PLC</text>${pill(185, 542, 'QE-A · Q4 · ⚙', 10.5)}`);

  nodes += wrapNode('plc_evco', 0, 'BMS PLC13', 'Supervisore Centralizzato Condominiale (Modbus Slave 62)',
    `<rect class="machine-card" x="38" y="692" width="294" height="132" rx="13"/><text class="svg-label svg-title" x="185" y="720" font-size="14" text-anchor="middle">Linea BMS Condominiale</text><text class="svg-label svg-temp" x="185" y="744" font-size="11.2" text-anchor="middle">RS-485 → P13 A1/B1 (Slave 62)</text><text class="svg-label svg-sub" x="185" y="766" font-size="11" text-anchor="middle">9600 baud 8N2 · Invia T_est + Stagione</text>${pill(185, 798, 'BMS · Indirizzo 62 · ⚙', 10.5)}`);

  // Nodi Colonna 2 (EPJgraph CAN + Sonde P14 + Sonde P13 + NTC)
  nodes += wrapNode('pannello_epj_sonde', 0, 'EPJ', 'Pannello Grafico Unico EVCO EPJgraph',
    `<rect class="machine-card" x="402" y="74" width="328" height="156" rx="14"/><text class="svg-label svg-title" x="566" y="102" font-size="14" text-anchor="middle">Pannello Unico Sala EPJgraph</text><text class="svg-label svg-temp" x="566" y="126" font-size="11.5" text-anchor="middle">Rete CANbus (CAN+ / CAN-) · Nodo 99</text><text class="svg-label svg-sub" x="566" y="148" font-size="11" text-anchor="middle">Commuta vista tra PLC P13 e PLC P14</text><text class="svg-label svg-sub" x="566" y="168" font-size="11" text-anchor="middle">+ Sonda Sala integrata (AI3 Temp / AI5 UR)</text>${pill(566, 204, 'EPJ · CANbus · ⚙', 10.5)}`);

  nodes += wrapNode('pannello_epj_sonde', 1, 'SND', 'Catena RS-485 Sonde 503 Piano 14',
    `<rect class="machine-card" x="402" y="256" width="328" height="142" rx="14"/><text class="svg-label svg-title" x="566" y="284" font-size="14" text-anchor="middle">3 × Sonde 503 P14 (NewtOhm)</text><text class="svg-label svg-temp" x="566" y="308" font-size="11.2" text-anchor="middle">Porta A2/B2 P14 · 19200 8N1 (FC 03)</text><text class="svg-label svg-sub" x="566" y="330" font-size="11" text-anchor="middle">1: Studio · 2: Bagno2 · 3: Camera3</text>${pill(566, 372, 'SND P14 · DIP 1..3 · ⚙', 10.5)}`);

  nodes += wrapNode('pannello_epj_sonde', 1, 'SND', 'Catena RS-485 Sonde 503 Piano 13 + NTC Mandata',
    `<rect class="machine-card" x="402" y="584" width="328" height="156" rx="14"/><text class="svg-label svg-title" x="566" y="612" font-size="14" text-anchor="middle">2 × Sonde 503 P13 + NTC Cavedio</text><text class="svg-label svg-temp" x="566" y="636" font-size="11.2" text-anchor="middle">Porta A2/B2 P13 · 19200 8N1 (FC 03)</text><text class="svg-label svg-sub" x="566" y="658" font-size="11" text-anchor="middle">1: Camera1 · 2: Bagno1 + AI1 NTC Mandata</text>${pill(566, 712, 'SND P13 + NTC · ⚙', 10.5)}`);

  // Nodi Colonna 3 (Morsettiere complete PLC P14 sopra e PLC P13 sotto)
  let plc14Box = `<rect class="machine-card" x="802" y="66" width="420" height="352" rx="16"/>` +
    `<text class="svg-label svg-title" x="1012" y="92" font-size="14.5" text-anchor="middle">PLC P14 · EVCO c-pro 3 BASIC (28 I/O)</text>`;
  for (const [py, lbl, on] of p14Map) {
    plc14Box += `<rect x="822" y="${py - 15}" width="382" height="30" rx="6" fill="var(--cp-${on ? 'accent-soft' : 'surface-soft'})" stroke="var(--cp-${on ? 'accent' : 'border'})" stroke-width="${on ? 1.8 : 1.1}"/>` +
      `<circle cx="840" cy="${py}" r="5" fill="var(--cp-${on ? 'success' : 'border-strong'})"/>` +
      `<text class="svg-label svg-temp" x="856" y="${py + 4}" font-size="11.2">${esc(lbl)}</text>` +
      `<text class="svg-label svg-temp" x="1186" y="${py + 4}" font-size="10.5" text-anchor="end">${on ? 'ON' : 'OFF'}</text>`;
  }
  nodes += wrapNode('plc_evco', 1, 'PLC14', 'Morsettiera uscite PLC Piano 14', plc14Box);

  let plc13Box = `<rect class="machine-card" x="802" y="462" width="420" height="392" rx="16"/>` +
    `<text class="svg-label svg-title" x="1012" y="488" font-size="14.5" text-anchor="middle">PLC P13 · EVCO c-pro 3 PLUS AO (43 I/O)</text>`;
  for (const [py, lbl, on] of p13Map) {
    plc13Box += `<rect x="822" y="${py - 15}" width="382" height="30" rx="6" fill="var(--cp-${on ? 'accent-soft' : 'surface-soft'})" stroke="var(--cp-${on ? 'accent' : 'border'})" stroke-width="${on ? 1.8 : 1.1}"/>` +
      `<circle cx="840" cy="${py}" r="5" fill="var(--cp-${on ? 'success' : 'border-strong'})"/>` +
      `<text class="svg-label svg-temp" x="856" y="${py + 4}" font-size="11.2">${esc(lbl)}</text>` +
      `<text class="svg-label svg-temp" x="1186" y="${py + 4}" font-size="10.5" text-anchor="end">${on ? 'ON' : 'OFF'}</text>`;
  }
  nodes += wrapNode('plc_evco', 0, 'PLC13', 'Morsettiera uscite PLC Piano 13', plc13Box);

  // Nodi Colonna 4 (Schede RDZ, Collettori RBM e Attuatori Cavedio)
  nodes += wrapNode('scheda_rdz', isPeak ? 1 : 0, 'RDZ RNW14-1', 'Scheda RDZ RNW 1 Piano 14',
    `<rect class="machine-card" x="1292" y="84" width="446" height="92" rx="12"/><text class="svg-label svg-title" x="1515" y="112" font-size="13.5" text-anchor="middle">Scheda RDZ · P14 RNW 1 (1° Stadio 48%)</text><text class="svg-label svg-temp" x="1515" y="134" font-size="11" text-anchor="middle">ID2 ← P14·OUT1 · ID3 ← P14·OUT3 · Potenza ← Q4</text><text class="svg-label svg-sub" x="1515" y="154" font-size="10.5" text-anchor="middle">NTC acqua ≤23 °C + ritardo → Compressore Finder 16A</text>`);

  nodes += wrapNode('collettore_rbm', isWinter ? 0 : 1, 'COL14 Z14', '5 Testine RBM Collettore Piano 14',
    `<rect class="machine-card" x="1292" y="218" width="446" height="114" rx="12"/><text class="svg-label svg-title" x="1515" y="246" font-size="13.5" text-anchor="middle">Collettore P14 · 5 Testine RBM 230V NC</text><text class="svg-label svg-temp" x="1515" y="270" font-size="11" text-anchor="middle">OUT4 Studio · OUT5 Bagno2 (${isWinter ? 'ON' : 'BLOCCO EST.'}) · OUT6 Camera3</text><text class="svg-label svg-sub" x="1515" y="292" font-size="10.5" text-anchor="middle">Ripartizione singoli anelli in attesa foto etichette posteriori</text>`);

  nodes += wrapNode('scheda_rdz', isPeak ? 1 : 0, 'RDZ RNW14-2', 'Scheda RDZ RNW 2 Piano 14',
    `<rect class="machine-card" x="1292" y="346" width="446" height="82" rx="12"/><text class="svg-label svg-title" x="1515" y="374" font-size="13.5" text-anchor="middle">Scheda RDZ · P14 RNW 2 (2° Stadio 61%)</text><text class="svg-label svg-temp" x="1515" y="396" font-size="11" text-anchor="middle">ID2 ← P14·OUT8 · ID3 ← P14·OUT9 · Potenza ← Q4</text>`);

  nodes += wrapNode('modulo_utenza', isWinter ? 0 : 1, 'SAUTER TACO TECH MOD', 'Attuatori Cavedio (SAUTER, Taco ES2, TECH)',
    `<rect class="machine-card" x="1292" y="458" width="446" height="122" rx="12"/><text class="svg-label svg-title" x="1515" y="486" font-size="13.5" text-anchor="middle">Cavedio · SAUTER PI + Taco ES2 + TECH</text><text class="svg-label svg-temp" x="1515" y="510" font-size="11" text-anchor="middle">SAUTER ← PI (${isWinter ? '38,6°' : '19,0°'}) · Taco ← P13·OUT1 (60 s)</text><text class="svg-label svg-temp" x="1515" y="532" font-size="11" text-anchor="middle">TECH 230V NC ← P13·OUT2 (${isSummer ? 'APERTA' : 'CHIUSA'})</text><text class="svg-label svg-sub" x="1515" y="554" font-size="10.5" text-anchor="middle">Tocca per aprire lo spaccato del cavedio</text>`);

  nodes += wrapNode('collettore_rbm', isWinter ? 0 : 1, 'COL13 Z13', '7 Testine RBM Collettore Piano 13',
    `<rect class="machine-card" x="1292" y="608" width="446" height="118" rx="12"/><text class="svg-label svg-title" x="1515" y="636" font-size="13.5" text-anchor="middle">Collettore P13 · 7 Testine RBM 230V NC</text><text class="svg-label svg-temp" x="1515" y="660" font-size="11" text-anchor="middle">4×S (OUT8) · 1×B1 (OUT9 ${isWinter ? 'ON' : 'OFF'}) · 2×C1 (OUT11)</text><text class="svg-label svg-sub" x="1515" y="684" font-size="10.5" text-anchor="middle">Cera PTC 2,5 W · Corsa 4 mm in ~3 min</text>`);

  nodes += wrapNode('scheda_rdz', isPeak ? 1 : 0, 'RDZ RNW13', 'Scheda RDZ RNW 1 Piano 13',
    `<rect class="machine-card" x="1292" y="746" width="446" height="92" rx="12"/><text class="svg-label svg-title" x="1515" y="774" font-size="13.5" text-anchor="middle">Scheda RDZ · P13 RNW 1 (Unico 59%)</text><text class="svg-label svg-temp" x="1515" y="796" font-size="11" text-anchor="middle">ID2 ← P13·OUT3 · ID3 ← P13·OUT10 · Potenza ← Q4</text><text class="svg-label svg-sub" x="1515" y="818" font-size="10.5" text-anchor="middle">Autotrasformatore 200 / 300 m³/h + Protezioni NTC/HP</text>`);

  return `<svg xmlns="http://www.w3.org/2000/svg" class="vector-map scene" data-diagram="step3" viewBox="0 0 ${W} ${H}" role="group" aria-label="Architettura elettrica, bus e porte PLC">` +
    `<defs>${defs.join('')}</defs><g>${zones}</g><g>${pipes}</g><g>${nodes}</g><g class="flow-layer" aria-hidden="true"></g></svg>`;
}

export function createFlowAnimator() {
  let rafId = 0, lastTs = 0, offset = 0;
  let tracks = [], rotors = [], orbits = [], pulses = [], recips = [];
  const NS = 'http://www.w3.org/2000/svg';
  const toneVar = tone => `var(--cp-${tone || 'link'})`;

  function makeRefGlyph() {
    const g = document.createElementNS(NS, 'g');
    const vap = document.createElementNS(NS, 'g');
    const c1 = document.createElementNS(NS, 'circle');
    c1.setAttribute('cx', '2'); c1.setAttribute('cy', '0'); c1.setAttribute('r', '4');
    c1.style.fill = 'var(--cp-surface)'; c1.style.fillOpacity = '0.38'; c1.style.strokeWidth = '1.7';
    const c2 = document.createElementNS(NS, 'circle');
    c2.setAttribute('cx', '-4.8'); c2.setAttribute('cy', '-1.2'); c2.setAttribute('r', '2');
    c2.style.fill = 'none'; c2.style.strokeWidth = '1.3';
    vap.append(c1, c2);

    const liq = document.createElementNS(NS, 'polygon');
    liq.setAttribute('points', '5.2,0 0,-3.6 -4.8,0 0,3.6');
    liq.style.stroke = 'var(--cp-surface)'; liq.style.strokeWidth = '1.1';

    const mix = document.createElementNS(NS, 'g');
    for (const [bx, by, br] of [[-3.8, -1.6, 1.9], [0.5, 1.8, 2.2], [4.1, -1.0, 1.7]]) {
      const mb = document.createElementNS(NS, 'circle');
      mb.setAttribute('cx', String(bx)); mb.setAttribute('cy', String(by)); mb.setAttribute('r', String(br));
      mb.style.fill = 'var(--cp-surface)'; mb.style.strokeWidth = '1.4';
      mix.appendChild(mb);
    }
    g.append(vap, liq, mix);
    return { g, vap, c1, c2, liq, mix };
  }

  function buildTracks(root) {
    tracks = []; rotors = []; orbits = []; pulses = []; recips = [];
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    for (const svg of root.querySelectorAll('svg.vector-map')) {
      const layer = svg.querySelector('.flow-layer');
      if (!layer) continue;
      layer.replaceChildren();

      for (const path of svg.querySelectorAll('[data-flow-path="1"]')) {
        const len = path.getTotalLength();
        if (len < 16) continue;
        const count = Math.max(2, Math.ceil(len / 4));
        const lut = new Array(count + 1);
        for (let i = 0; i <= count; i++) {
          const d = (i / count) * len;
          const p = path.getPointAtLength(d);
          const p2 = path.getPointAtLength(Math.min(len, d + 1.5));
          lut[i] = { x: p.x, y: p.y, a: Math.atan2(p2.y - p.y, p2.x - p.x) * 180 / Math.PI };
        }
        const kind = path.getAttribute('data-fluid-kind') || 'water';
        const refPhase = path.getAttribute('data-ref-phase') || 'vapour';
        const customSpeed = Number(path.getAttribute('data-speed') || 0);
        const spacing = kind === 'ref' ? 38 : (kind === 'condensate' ? 28 : (kind === 'bus' || kind === 'power' ? 54 : 46));
        const nParticles = Math.max(1, Math.floor(len / spacing));
        const fromT = path.getAttribute('data-temp-start') || 'link';
        const toT = path.getAttribute('data-temp-end') || fromT;
        const items = [];
        for (let i = 0; i < nParticles; i++) {
          if (kind === 'ref') {
            const rg = makeRefGlyph();
            layer.appendChild(rg.g);
            items.push({ ...rg, phase: (i / nParticles) * len, idxSeed: i });
          } else if (kind === 'condensate') {
            const g = document.createElementNS(NS, 'g');
            const drop = document.createElementNS(NS, 'circle');
            drop.setAttribute('r', '2.8');
            drop.style.fill = 'var(--cp-link)';
            drop.style.stroke = 'var(--cp-surface)';
            drop.style.strokeWidth = '1';
            g.appendChild(drop);
            layer.appendChild(g);
            items.push({ g, pill: drop, phase: (i / nParticles) * len });
          } else if (kind === 'bus' || kind === 'power') {
            const g = document.createElementNS(NS, 'g');
            const pkt = document.createElementNS(NS, 'rect');
            pkt.setAttribute('x', '-4'); pkt.setAttribute('y', '-2.2');
            pkt.setAttribute('width', '8'); pkt.setAttribute('height', '4.4'); pkt.setAttribute('rx', '2');
            pkt.style.fill = toneVar(fromT);
            pkt.style.stroke = 'var(--cp-surface)';
            pkt.style.strokeWidth = '1.1';
            g.appendChild(pkt);
            layer.appendChild(g);
            items.push({ g, pill: pkt, phase: (i / nParticles) * len });
          } else if (kind === 'air') {
            const g = document.createElementNS(NS, 'g');
            const chev = document.createElementNS(NS, 'path');
            chev.setAttribute('d', 'M-4 -3.8L3.5 0L-4 3.8');
            chev.setAttribute('fill', 'none');
            chev.style.stroke = toneVar(toT);
            chev.setAttribute('stroke-width', '2.3');
            chev.setAttribute('stroke-linecap', 'round');
            g.appendChild(chev);
            layer.appendChild(g);
            items.push({ g, pill: chev, phase: (i / nParticles) * len });
          } else {
            const g = document.createElementNS(NS, 'g');
            const pillEl = document.createElementNS(NS, 'rect');
            pillEl.setAttribute('x', '-5.2'); pillEl.setAttribute('y', '-2.2');
            pillEl.setAttribute('width', '10.4'); pillEl.setAttribute('height', '4.4'); pillEl.setAttribute('rx', '2.2');
            pillEl.style.fill = 'var(--cp-surface)';
            pillEl.style.strokeWidth = '1.5';
            g.appendChild(pillEl);
            layer.appendChild(g);
            items.push({ g, pill: pillEl, phase: (i / nParticles) * len });
          }
        }
        const defSpd = kind === 'bus' ? 68 : (kind === 'condensate' ? 38 : 54);
        tracks.push({ kind, refPhase, len, lut, count, items, speed: customSpeed || defSpd, fromT, toT });
      }

      for (const path of svg.querySelectorAll('[data-thermal-path="1"]')) {
        const len = path.getTotalLength();
        if (len < 16) continue;
        const p0 = path.getPointAtLength(0), p1 = path.getPointAtLength(len);
        const angle = Math.atan2(p1.y - p0.y, p1.x - p0.x) * 180 / Math.PI;
        const nWaves = Math.max(1, Math.floor(len / 32));
        const items = [];
        for (let i = 0; i < nWaves; i++) {
          const chev = document.createElementNS(NS, 'path');
          chev.setAttribute('d', 'M-3.8 -4.2L3 0L-3.8 4.2');
          chev.setAttribute('fill', 'none');
          chev.style.stroke = 'var(--cp-warning)';
          chev.setAttribute('stroke-width', '2.4');
          chev.setAttribute('stroke-linecap', 'round');
          layer.appendChild(chev);
          items.push({ g: chev, phase: (i / nWaves) * len });
        }
        tracks.push({ kind: 'thermal', len, p0, p1, angle, items, speed: 34 });
      }

      for (const r of svg.querySelectorAll('[data-rotor="1"]')) {
        rotors.push({ el: r, cx: Number(r.dataset.cx), cy: Number(r.dataset.cy), rpm: Number(r.dataset.rpm || 1) });
      }
      for (const o of svg.querySelectorAll('[data-orbit="1"]')) {
        orbits.push({ el: o, rad: Number(o.dataset.orbitR || 3.5), rpm: Number(o.dataset.rpm || 1.6) });
      }
      for (const p of svg.querySelectorAll('[data-pulse="1"]')) {
        pulses.push({ el: p, cx: Number(p.dataset.cx), cy: Number(p.dataset.cy), amp: Number(p.dataset.amp || 0.04) });
      }
      for (const rc of svg.querySelectorAll('[data-recip="1"]')) {
        recips.push({ el: rc, dx: Number(rc.dataset.dx || 0), dy: Number(rc.dataset.dy || 0) });
      }
    }
    renderFrame(reduced ? 18 : offset, reduced);
    if (reduced) stop(); else start();
  }

  function renderFrame(dist, isStatic = false) {
    for (const tr of tracks) {
      if (tr.kind === 'thermal') {
        for (const it of tr.items) {
          const s = (it.phase + dist * (tr.speed / 56)) % tr.len;
          const t = s / tr.len;
          const x = tr.p0.x + (tr.p1.x - tr.p0.x) * t;
          const y = tr.p0.y + (tr.p1.y - tr.p0.y) * t;
          const fade = isStatic ? 0.9 : Math.min(1, s / 8, (tr.len - s) / 8);
          it.g.setAttribute('opacity', fade.toFixed(2));
          it.g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${tr.angle.toFixed(1)})`);
        }
      } else if (tr.kind === 'ref') {
        for (const it of tr.items) {
          const s = (it.phase + dist * (tr.speed / 56)) % tr.len;
          const idx = Math.min(tr.count, Math.max(0, Math.round((s / tr.len) * tr.count)));
          const pt = tr.lut[idx];
          const fade = isStatic ? 0.92 : Math.min(1, s / 9, (tr.len - s) / 9);
          const ph = tr.refPhase;
          const col = toneVar(tr.fromT === tr.toT ? tr.fromT : (s / tr.len < 0.5 ? tr.fromT : tr.toT));
          it.vap.setAttribute('display', ph === 'vapour' ? 'inline' : 'none');
          it.liq.setAttribute('display', ph === 'liquid' ? 'inline' : 'none');
          it.mix.setAttribute('display', ph === 'mixture' ? 'inline' : 'none');
          if (ph === 'vapour') { it.c1.style.stroke = col; it.c2.style.stroke = col; }
          else if (ph === 'liquid') { it.liq.style.fill = col; }
          else { for (const mb of it.mix.children) mb.style.stroke = col; }
          it.g.setAttribute('opacity', fade.toFixed(2));
          it.g.setAttribute('transform', `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)}) rotate(${pt.a.toFixed(1)})`);
        }
      } else {
        for (const it of tr.items) {
          const s = (it.phase + dist * (tr.speed / 56)) % tr.len;
          const idx = Math.min(tr.count, Math.max(0, Math.round((s / tr.len) * tr.count)));
          const pt = tr.lut[idx];
          const fade = isStatic ? 0.92 : Math.min(1, s / 9, (tr.len - s) / 9);
          if (tr.kind === 'water') {
            const tone = tr.fromT === tr.toT ? tr.fromT : (s / tr.len < 0.5 ? tr.fromT : tr.toT);
            it.pill.style.stroke = toneVar(tone);
          }
          it.g.setAttribute('opacity', fade.toFixed(2));
          it.g.setAttribute('transform', `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)}) rotate(${pt.a.toFixed(1)})`);
        }
      }
    }
    if (!isStatic) {
      for (const r of rotors) {
        if (r.rpm === 0) continue;
        const deg = (dist * 2.4 * r.rpm) % 360;
        r.el.setAttribute('transform', `rotate(${deg.toFixed(1)} ${r.cx} ${r.cy})`);
      }
      for (const o of orbits) {
        if (o.rpm === 0 || o.rad === 0) continue;
        const ang = dist * 0.09 * o.rpm;
        o.el.setAttribute('transform', `translate(${(Math.cos(ang) * o.rad).toFixed(2)} ${(Math.sin(ang) * o.rad).toFixed(2)})`);
      }
      for (const p of pulses) {
        if (p.amp === 0) continue;
        const sc = 1 + Math.sin(dist * 0.06) * p.amp;
        p.el.setAttribute('transform', `translate(${p.cx} ${p.cy}) scale(${sc.toFixed(3)}) translate(${-p.cx} ${-p.cy})`);
      }
      for (const rc of recips) {
        const w = 0.5 + 0.5 * Math.sin(dist * 0.05);
        rc.el.setAttribute('transform', `translate(${(rc.dx * w).toFixed(1)} ${(rc.dy * w).toFixed(1)})`);
      }
    }
  }

  function tick(ts) {
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    offset += dt * 56;
    renderFrame(offset, false);
    rafId = requestAnimationFrame(tick);
  }
  function start() { if (!rafId) { lastTs = 0; rafId = requestAnimationFrame(tick); } }
  function stop() { if (rafId) { cancelAnimationFrame(rafId); rafId = 0; } }
  return { refresh: buildTracks, stop };
}
