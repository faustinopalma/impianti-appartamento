// Generatore planare matematicamente certificato (0 incroci) delle 13 viste gerarchiche a Drill-Down:
// - Livello 0 ("insieme")     : Vista d'insieme a blocchi cliccabili
// - Livello 1 ("cavedio", "piano13", "piano14", "controllo") : Cavedio reale, Planimetrie architettoniche P13 e P14, Sistema di Controllo
// - Livello 2 ("loc_*")       : 8 Viste dedicate ad alta aderenza reale dei singoli locali e vani tecnici (in room-views.mjs)

import { renderRoomView } from './room-views.mjs';

export const mapStyle = `
.vector-map{display:block;width:100%;height:100%;overflow:hidden;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}
.svg-label{fill:var(--cp-text);font-family:"Segoe UI",Aptos,Calibri,-apple-system,BlinkMacSystemFont,sans-serif;pointer-events:none}
.svg-title{font-weight:700;fill:var(--cp-text)}
.svg-sub{fill:var(--cp-text-muted);font-weight:500}
.svg-temp{font-family:Consolas,"Courier New",monospace;font-weight:700;fill:var(--cp-text)}
.zone-box{fill:var(--cp-surface-soft);fill-opacity:.54;stroke:var(--cp-border);stroke-width:1.6;stroke-dasharray:6 5}
.zone-caption{fill:var(--cp-text-muted);font-size:13px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;pointer-events:none}
.machine-card{fill:var(--cp-surface);stroke:var(--cp-border-strong);stroke-width:2;transition:stroke .16s ease,stroke-width .16s ease,fill .16s ease}
.machine-sub{fill:var(--cp-bg-elevated);stroke:var(--cp-border-strong);stroke-width:1.5}
.plate-pack{fill:var(--cp-surface-soft);stroke:var(--cp-border-strong);stroke-width:1.8}
.pipe-casing{fill:none;stroke:var(--cp-border-strong);stroke-width:8;stroke-linecap:round;stroke-linejoin:round;opacity:.38}
.pipe-core{fill:none;stroke-width:4.6;stroke-linecap:round;stroke-linejoin:round}
.pipe-core.thin{stroke-width:3.3}
.pipe-casing.thin{stroke-width:5.8}
.pipe-sheen{fill:none;stroke:var(--cp-sheen);stroke-width:1.2;stroke-linecap:round;stroke-linejoin:round;pointer-events:none}
.ref-casing{fill:none;stroke:var(--cp-accent);stroke-width:8;stroke-linecap:round;stroke-linejoin:round;opacity:.32}
.ref-casing.thin{stroke-width:6.2}
.ref-channel{fill:none;stroke:var(--cp-surface);stroke-width:5;stroke-linecap:round;stroke-linejoin:round}
.ref-channel.thin{stroke-width:3.8}
.ref-core{fill:none;stroke-width:2.8;stroke-linecap:round;stroke-linejoin:round}
.ref-core.vapour{stroke-dasharray:9 6}
.ref-core.mixture{stroke-dasharray:2.6 5.4}
.thermal-track{fill:none;stroke:var(--cp-warning);stroke-width:2.6;stroke-dasharray:6 5;stroke-linecap:round;opacity:.85}
.map-node,.drill-node{cursor:pointer;outline:none}
.map-node:hover .machine-card,.map-node:focus-visible .machine-card,.map-node.highlighted .machine-card,
.drill-node:hover .drill-frame,.drill-node:focus-visible .drill-frame,.drill-node.highlighted .drill-frame{stroke:var(--cp-accent);stroke-width:3.4}
.drill-frame{fill:var(--cp-surface);stroke:var(--cp-border-strong);stroke-width:2.2;transition:stroke .16s ease,stroke-width .16s ease}
.drill-node:hover .drill-cta-bg,.drill-node:focus-visible .drill-cta-bg{fill:var(--cp-accent-hover)}
.drill-cta-bg{fill:var(--cp-accent);stroke:var(--cp-accent);stroke-width:1.4;transition:fill .15s ease}
.drill-cta-text{fill:var(--cp-accent-fg);font-family:"Segoe UI",Aptos,Calibri,sans-serif;font-weight:700;pointer-events:none}
.map-node:hover .tag-pill-bg,.map-node:focus-visible .tag-pill-bg,.map-node.highlighted .tag-pill-bg,
.drill-node:hover .tag-pill-bg,.drill-node:focus-visible .tag-pill-bg{fill:var(--cp-accent);stroke:var(--cp-accent)}
.map-node:hover .tag-pill-text,.map-node:focus-visible .tag-pill-text,.map-node.highlighted .tag-pill-text,
.drill-node:hover .tag-pill-text,.drill-node:focus-visible .tag-pill-text{fill:var(--cp-accent-fg)}
.tag-pill-bg{fill:var(--cp-accent-soft);stroke:var(--cp-accent);stroke-width:1.4;transition:fill .15s ease}
.tag-pill-text{fill:var(--cp-accent);font-family:Consolas,"Courier New",monospace;font-weight:700;pointer-events:none}
.callout-box{fill:var(--cp-accent-soft);stroke:var(--cp-accent);stroke-width:1.6;stroke-dasharray:5 3}
.arch-shell{fill:var(--cp-bg-elevated);stroke:var(--cp-text);stroke-width:4;stroke-linejoin:round}
.arch-room{fill:var(--cp-surface);stroke:var(--cp-border-strong);stroke-width:2.2;transition:fill .16s ease,stroke .16s ease,stroke-width .16s ease}
.drill-node:hover .arch-room,.drill-node:focus-visible .arch-room,.drill-node.highlighted .arch-room{stroke:var(--cp-accent);stroke-width:3.6;fill:var(--cp-bg-elevated)}
.out-of-scope{opacity:.42;pointer-events:none}
.flow-layer{pointer-events:none}
svg[data-layer-filter="hyd"] .layer-elec{opacity:.07;pointer-events:none}
svg[data-layer-filter="elec"] .layer-hyd{opacity:.12;pointer-events:none}
`;

export function renderApartmentMap(stepKey, season = 'summer', prefix = 'map', p14Labels = null) {
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const isWinter = season === 'winter';
  const isSummer = season === 'summer' || season === 'peak';
  const isPeak = season === 'peak';
  const supT = isWinter ? 'danger' : 'link';
  const retT = isWinter ? 'link' : 'warning';

  let gradSeq = 0;
  const defs = ['danger', 'link', 'warning', 'accent', 'success'].map(tone =>
    `<marker id="${prefix}-arr-${tone}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="3.6" markerHeight="3.6" orient="auto"><path d="M0 1L9 5L0 9Z" fill="var(--cp-${tone})"/></marker>`
  );

  const makeGrad = (p1, p2, fromT, toT) => {
    const id = `${prefix}-g-${++gradSeq}`;
    defs.push(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${p1[0]}" y1="${p1[1]}" x2="${p2[0]}" y2="${p2[1]}"><stop offset="0%" stop-color="var(--cp-${fromT})"/><stop offset="100%" stop-color="var(--cp-${toT})"/></linearGradient>`);
    return `url(#${id})`;
  };

  const recordedPolylines = [];

  function assertZeroCrossings(polylines, mapName) {
    const segs = [];
    for (const pl of polylines) {
      for (let i = 1; i < pl.pts.length; i++) {
        segs.push({ id: pl.id, groupId: pl.groupId, a: pl.pts[i - 1], b: pl.pts[i] });
      }
    }
    const eps = 0.5;
    for (let i = 0; i < segs.length; i++) {
      for (let j = i + 1; j < segs.length; j++) {
        const s1 = segs[i], s2 = segs[j];
        if (s1.groupId === s2.groupId) continue;
        const [x1, y1] = s1.a, [x2, y2] = s1.b;
        const [x3, y3] = s2.a, [x4, y4] = s2.b;
        const minX1 = Math.min(x1, x2), maxX1 = Math.max(x1, x2), minY1 = Math.min(y1, y2), maxY1 = Math.max(y1, y2);
        const minX2 = Math.min(x3, x4), maxX2 = Math.max(x3, x4), minY2 = Math.min(y3, y4), maxY2 = Math.max(y3, y4);
        if (maxX1 < minX2 + eps || maxX2 < minX1 + eps || maxY1 < minY2 + eps || maxY2 < minY1 + eps) continue;
        throw new Error(`Incrocio geometrico rilevato in "${mapName}" tra "${s1.id}" [(${x1},${y1})->(${x2},${y2})] e "${s2.id}" [(${x3},${y3})->(${x4},${y4})]`);
      }
    }
  }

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
        const r = Math.min(8, l1 / 2.5, l2 / 2.5);
        if (r > 1.4 && (dx1 || dy1) && (dx2 || dy2)) {
          ex = curr[0] - Math.sign(dx1) * r;
          ey = curr[1] - Math.sign(dy1) * r;
          q = `Q${curr[0]} ${curr[1]} ${curr[0] + Math.sign(dx2) * r} ${curr[1] + Math.sign(dy2) * r}`;
        }
      }
      out += `L${ex} ${ey}${q}`;
    }
    return out;
  };

  const line = (id, pts, fromT, toT = fromT, opts = {}) => {
    const { thin = false, animated = true, speed = 52, marker = true, dim = false, kind = 'water', groupId = id } = opts;
    recordedPolylines.push({ id, groupId, kind, pts });
    const d = roundPath(pts);
    const stroke = dim ? 'var(--cp-border-strong)' : (fromT === toT ? `var(--cp-${fromT})` : makeGrad(pts[0], pts.at(-1), fromT, toT));
    const anim = (animated && !dim)
      ? ` data-flow-path="1" data-edge-id="${esc(id)}" data-edge-group="${esc(groupId)}" data-fluid-kind="${kind}" data-speed="${speed}" data-temp-start="${fromT}" data-temp-end="${toT}"`
      : ` data-edge-id="${esc(id)}" data-edge-group="${esc(groupId)}"`;
    const mEnd = (marker && !dim) ? ` marker-end="url(#${prefix}-arr-${toT})"` : '';
    const op = dim ? '.28' : '1';
    const layerCls = (kind === 'bus' || kind === 'power') ? 'layer-elec' : 'layer-hyd';
    if (kind === 'bus' || kind === 'power') {
      const dash = kind === 'bus' ? ' stroke-dasharray="6 4"' : '';
      return `<g class="${layerCls}" opacity="${op}"><path d="${d}" fill="none" stroke="${stroke}" stroke-width="${thin ? 2.2 : 2.8}" stroke-linecap="round" stroke-linejoin="round"${dash}${anim}${mEnd}/></g>`;
    }
    if (kind === 'air') {
      return `<g class="${layerCls}" opacity="${op}"><path d="${d}" fill="none" stroke="var(--cp-border)" stroke-width="${thin ? 9 : 12}" stroke-linecap="round" stroke-linejoin="round" opacity=".52"/><path d="${d}" fill="none" stroke="${stroke}" stroke-width="${thin ? 2.5 : 3.2}" stroke-dasharray="8 5" stroke-linecap="round"${anim}${mEnd}/></g>`;
    }
    if (kind === 'condensate') {
      return `<g class="${layerCls}" opacity="${op}"><path d="${d}" fill="none" stroke="var(--cp-border-strong)" stroke-width="4.6" stroke-linecap="round" opacity=".4"/><path d="${d}" fill="none" stroke="var(--cp-link)" stroke-width="2.3" stroke-dasharray="3 6" stroke-linecap="round"${anim}${mEnd}/></g>`;
    }
    const cls = thin ? ' thin' : '';
    return `<g class="${layerCls}" opacity="${op}"><path d="${d}" class="pipe-casing${cls}"/><path d="${d}" class="pipe-core${cls}" style="stroke:${stroke}"${anim}${mEnd}/><path d="${d}" class="pipe-sheen"/></g>`;
  };

  const jDot = (x, y, tone, elec = false) =>
    `<circle class="${elec ? 'layer-elec' : 'layer-hyd'}" cx="${x}" cy="${y}" r="4.2" fill="var(--cp-${tone})" stroke="var(--cp-surface)" stroke-width="1.4"/>`;

  const pill = (cx, cy, label, fs = 11) => {
    const w = Math.max(44, label.length * (fs * 0.63) + 16), h = fs + 9;
    return `<g class="tag-pill"><rect class="tag-pill-bg" x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}" rx="${h / 2}"/><text class="tag-pill-text" x="${cx}" y="${cy + fs * 0.35}" font-size="${fs}" text-anchor="middle">${esc(label)}</text></g>`;
  };

  const ctaBtn = (cx, cy, label, w = 220, h = 28, fs = 12) =>
    `<g><rect class="drill-cta-bg" x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}" rx="${h / 2}"/><text class="drill-cta-text" x="${cx}" y="${cy + fs * 0.36}" font-size="${fs}" text-anchor="middle">${esc(label)}</text></g>`;

  const wrapNode = (machineId, modeIdx, tags, ariaLbl, inner) =>
    `<g class="map-node" data-open-machine="${esc(machineId)}" data-machine-mode="${modeIdx}" data-tags="${esc(tags)}" role="button" tabindex="0" aria-label="${esc(ariaLbl)} · Entra nello spaccato interno">${inner}</g>`;

  const wrapDrill = (targetStep, tags, ariaLbl, inner) =>
    `<g class="drill-node" data-drill-step="${esc(targetStep)}" data-tags="${esc(tags)}" role="button" tabindex="0" aria-label="${esc(ariaLbl)}">${inner}</g>`;

  const rotor = (cx, cy, r = 16, rpm = 1.7) =>
    `<circle class="machine-sub" cx="${cx}" cy="${cy}" r="${r}"/>` +
    `<g data-rotor="1" data-cx="${cx}" data-cy="${cy}" data-rpm="${rpm}">` +
    [0, 90, 180, 270].map(a => `<path d="M${cx} ${cy}L${cx + r - 3} ${cy - 4}L${cx + r - 3} ${cy + 4}Z" fill="var(--cp-accent)" transform="rotate(${a} ${cx} ${cy})"/>`).join('') +
    `<circle cx="${cx}" cy="${cy}" r="3.2" fill="var(--cp-accent)"/></g>`;

  const finalizeSvg = (W, H, diagramId, sName, zones, pipes, nodes, dots, extra = '') => {
    assertZeroCrossings(recordedPolylines, `${diagramId}-${sName}`);
    return `<svg xmlns="http://www.w3.org/2000/svg" class="vector-map scene" data-diagram="${esc(diagramId)}" viewBox="0 0 ${W} ${H}" role="group" aria-label="Vista tecnica interattiva ${esc(diagramId)}">` +
      `<defs>${defs.join('')}</defs><g>${zones}</g><g>${pipes}${dots}</g><g>${nodes}</g>${extra}<g class="flow-layer" aria-hidden="true"></g></svg>`;
  };

  // Delega immediata per tutte le 8 viste dedicate dei singoli locali (Livello 2 · Zoom Semantico sui Locali)
  if (stepKey.startsWith('loc_')) {
    const roomSvg = renderRoomView(stepKey, {
      season, isWinter, isSummer, isPeak, supT, retT,
      esc, line, jDot, pill, ctaBtn, wrapNode, wrapDrill, rotor, finalizeSvg
    });
    if (roomSvg) return roomSvg;
  }

  // ============================================================================
  // 1) "insieme" — LIVELLO 0 (HOME PAGE): VISTA D'INSIEME A BLOCCHI CLICCABILI
  // ============================================================================
  if (stepKey === 'insieme') {
    const W = 1520, H = 860;
    let zones = '', pipes = '', nodes = '', dots = '';

    // Blocco esterno sinistro: Circuito Chiuso Rete Centralizzata Condominiale
    zones += `<rect class="zone-box" x="28" y="108" width="212" height="464" rx="18"/>`;
    zones += `<text class="zone-caption" x="134" y="136" text-anchor="middle">Rete Condominiale</text>`;
    nodes += `<g><rect class="machine-sub" x="44" y="176" width="180" height="92" rx="12"/>` +
      `<text class="svg-label svg-title" x="134" y="204" font-size="13.5" text-anchor="middle">Mandata Primaria</text>` +
      `<text class="svg-label svg-temp" x="134" y="228" font-size="12" text-anchor="middle">${isWinter ? 'Calda ~43,0 °C' : 'Fredda ~14,0 °C'}</text>` +
      `<text class="svg-label svg-sub" x="134" y="250" font-size="10.8" text-anchor="middle">Dalla centrale termica</text></g>`;
    nodes += `<g><rect class="machine-sub" x="52" y="302" width="164" height="76" rx="10"/>` +
      `<text class="svg-label svg-title" x="134" y="332" font-size="12" text-anchor="middle">Centrale Condominiale</text>` +
      `<text class="svg-label svg-sub" x="134" y="354" font-size="10.2" text-anchor="middle">${isWinter ? 'Rigenerazione calore' : 'Gruppo frigo centrale'}</text></g>`;
    nodes += `<g><rect class="machine-sub" x="44" y="412" width="180" height="92" rx="12"/>` +
      `<text class="svg-label svg-title" x="134" y="440" font-size="13.5" text-anchor="middle">Ritorno Unico</text>` +
      `<text class="svg-label svg-temp" x="134" y="464" font-size="12" text-anchor="middle">${isWinter ? 'Tiepido ~31 °C' : 'Tiepido ~20 °C'}</text>` +
      `<text class="svg-label svg-sub" x="134" y="486" font-size="10.8" text-anchor="middle">Contabilizzato da ELF 2</text></g>`;
    pipes += line('ov-cond-up1', [[134, 412], [134, 378]], retT, retT, { thin: true, marker: true });
    pipes += line('ov-cond-up2', [[134, 302], [134, 268]], supT, supT, { thin: true, marker: true });

    // Collegamenti tra i 5 blocchi (100% privi di incroci!)
    pipes += line('ov-pri-in', [[224, 224], [304, 224]], supT, supT, { marker: true });
    pipes += line('ov-pri-out', [[304, 456], [224, 456]], retT, retT, { marker: true });

    // Dorsale Acqua Fredda Diretta Deumidificatori (passa in alto ed entra sul lato Aria/RNW destro dei due piani)
    pipes += line('ov-deum-main', [[668, 146], [716, 146], [716, 28], [1498, 28], [1498, 196], [1474, 196]], 'link', 'link', { groupId: 'ov-deum', dim: isWinter, marker: isSummer });
    pipes += line('ov-deum-p13', [[1498, 196], [1498, 492], [1474, 492]], 'link', 'link', { groupId: 'ov-deum', dim: isWinter, marker: isSummer });
    dots += jDot(1498, 196, isWinter ? 'border-strong' : 'link');
    zones += `<text class="svg-label svg-temp" x="1108" y="20" font-size="11.2" text-anchor="middle">${isWinter ? 'Linea Acqua Diretta Deumidificatori (CHIUSA in inverno)' : 'Linea Acqua Fredda Diretta ~14 °C ai 3 Deumidificatori (aperta da TECH)'}</text>`;

    // Dorsale Acqua Miscelata Pavimenti (entra al centro tra i due piani senza incrociare i ritorni)
    pipes += line('ov-rad-main', [[668, 338], [896, 338]], supT, supT, { groupId: 'ov-rad', marker: false });
    pipes += line('ov-rad-p14', [[896, 338], [896, 318]], supT, supT, { groupId: 'ov-rad', marker: true });
    pipes += line('ov-rad-p13', [[896, 338], [896, 358]], supT, supT, { groupId: 'ov-rad', marker: true });
    dots += jDot(896, 338, supT);

    // Ritorni dai due piani al Cavedio (sopra e sotto la dorsale di mandata: 0 incroci!)
    pipes += line('ov-ret-p14', [[790, 240], [668, 240]], retT, retT, { marker: true });
    pipes += line('ov-ret-p13', [[790, 480], [668, 480]], retT, retT, { marker: true });

    // Collegamenti Sistema di Controllo -> Cavedio, Piano 13 e Dorsale CANbus P13 <-> P14
    pipes += line('ov-ctrl-cav', [[486, 668], [486, 604]], 'accent', 'accent', { kind: 'bus', marker: true });
    pipes += line('ov-ctrl-p13', [[1136, 668], [1136, 620]], 'accent', 'accent', { kind: 'bus', marker: true });
    pipes += line('ov-ctrl-can', [[1136, 358], [1136, 318]], 'accent', 'accent', { kind: 'bus', marker: true });

    // BLOCCO 1 CLICCABILE: CAVEDIO TECNICO
    nodes += wrapDrill('cavedio', 'MOD SAUTER TACO TECH ELF2', 'Apri vista dedicata Cavedio Tecnico e Rimescolamento',
      `<rect class="drill-frame" x="304" y="84" width="364" height="520" rx="18"/>` +
      `<text class="svg-label svg-title" x="486" y="116" font-size="16" text-anchor="middle">① CAVEDIO TECNICO (Mod. 13.2)</text>` +
      `<text class="svg-label svg-sub" x="486" y="137" font-size="11.8" text-anchor="middle">Consegna unica condominiale per Piani 13 e 14</text>` +
      `<rect class="machine-sub" x="326" y="156" width="320" height="72" rx="11"/>` +
      `<text class="svg-label svg-title" x="486" y="181" font-size="13" text-anchor="middle">1. Ramo Diretto · Valvola TECH 230V NC</text>` +
      `<text class="svg-label svg-temp" x="486" y="203" font-size="11.2" text-anchor="middle">${isWinter ? 'CHIUSA in inverno (0 L/h)' : 'APERTA → Acqua pura ~14 °C ai 3 RNW'}</text>` +
      `<rect class="machine-sub" x="326" y="246" width="320" height="142" rx="11"/>` +
      `<text class="svg-label svg-title" x="486" y="272" font-size="13" text-anchor="middle">2. Rimescolamento · SAUTER 3-vie + Taco</text>` +
      `<text class="svg-label svg-sub" x="486" y="294" font-size="11.2" text-anchor="middle">Rimescola mandata primaria col ritorno pannelli:</text>` +
      `<text class="svg-label svg-temp" x="486" y="318" font-size="11.8" text-anchor="middle">${isWinter ? '43 °C + ritorno 31 °C → Mandata 38,6 °C' : '14 °C + ritorno 22 °C → Mandata 19,0 °C'}</text>` +
      `${rotor(362, 356, 16, 1.8)}` +
      `<text class="svg-label svg-sub" x="504" y="360" font-size="11" text-anchor="middle">Pompa Taco ES2 + Sonda NTC mandata</text>` +
      `<rect class="machine-sub" x="326" y="406" width="320" height="122" rx="11"/>` +
      `<text class="svg-label svg-title" x="486" y="434" font-size="13" text-anchor="middle">3. Ritorno Unico · Contatore Apator ELF 2</text>` +
      `<text class="svg-label svg-sub" x="486" y="456" font-size="11.2" text-anchor="middle">Riunisce i ritorni non ricircolati di P14, P13</text>` +
      `<text class="svg-label svg-sub" x="486" y="475" font-size="11.2" text-anchor="middle">e dei 3 deumidificatori misurando i kWh</text>` +
      `<text class="svg-label svg-sub" x="486" y="510" font-size="10.4" text-anchor="middle">(Acqua sanitaria potabile separata · fuori scope)</text>` +
      ctaBtn(486, 566, '🔍 Clicca: Apri Cavedio e Rimescolamento ▸', 306, 30, 12.2)
    );

    // BLOCCO 2 CLICCABILE: PIANO 14 (SUPERIORE)
    nodes += wrapDrill('piano14', 'COL14 Z14 PLC14 RNW14-1 RNW14-2 SND', 'Apri vista dedicata Piano 14 e funzionamento',
      `<rect class="drill-frame" x="790" y="56" width="684" height="262" rx="18"/>` +
      `<text class="svg-label svg-title" x="816" y="90" font-size="16">② PIANO 14 · Livello Superiore (Notte e Studio)</text>` +
      ctaBtn(1348, 84, '🔍 Apri Piano 14 ▸', 196, 28, 12) +
      `<rect class="machine-sub" x="812" y="112" width="206" height="184" rx="12"/>` +
      `<text class="svg-label svg-title" x="915" y="138" font-size="13.2" text-anchor="middle">Pavimento Radiante (5 vie)</text>` +
      `<text class="svg-label svg-sub" x="915" y="160" font-size="11" text-anchor="middle">• Studio / Zona scala (OUT4)</text>` +
      `<text class="svg-label svg-sub" x="915" y="180" font-size="11" text-anchor="middle">• Bagno 2 (${isWinter ? 'OUT5 ON' : 'Estate OFF'})</text>` +
      `<text class="svg-label svg-sub" x="915" y="200" font-size="11" text-anchor="middle">• Camera 3 / Cam 2 (OUT6)</text>` +
      pill(915, 266, isWinter ? 'Mandata 38,6 °C' : 'Sopra rugiada 19 °C', 10.5) +
      `<rect class="machine-sub" x="1034" y="112" width="204" height="184" rx="12"/>` +
      `<text class="svg-label svg-title" x="1136" y="138" font-size="13.2" text-anchor="middle">Controllo Locale P14</text>` +
      `<text class="svg-label svg-sub" x="1136" y="162" font-size="11" text-anchor="middle">• PLC EVCO Basic (28 I/O)</text>` +
      `<text class="svg-label svg-sub" x="1136" y="182" font-size="11" text-anchor="middle">• 3 Sonde 503 RS-485</text>` +
      `<text class="svg-label svg-sub" x="1136" y="202" font-size="11" text-anchor="middle">• Collegato in CAN a Sala</text>` +
      pill(1136, 266, 'CANbus ↕ P13', 10.5) +
      `<rect class="machine-sub" x="1254" y="112" width="198" height="184" rx="12"/>` +
      `<text class="svg-label svg-title" x="1353" y="138" font-size="13.2" text-anchor="middle">2 × Deumidif. in Cascata</text>` +
      `<text class="svg-label svg-temp" x="1353" y="164" font-size="11" text-anchor="middle">RNW 1: >48% UR (${isSummer ? 'ATTIVO' : 'OFF'})</text>` +
      `<text class="svg-label svg-temp" x="1353" y="186" font-size="11" text-anchor="middle">RNW 2: >61% UR (${isPeak ? 'ATTIVO' : 'Stand-by'})</text>` +
      `<text class="svg-label svg-sub" x="1353" y="210" font-size="10.6" text-anchor="middle">Scarico sifonato PP32 Bagno2</text>` +
      pill(1353, 266, isWinter ? 'Spenti in inverno' : (isPeak ? '300 m³/h · Integraz.' : '200 m³/h · Isoterm.'), 10.2)
    );

    // BLOCCO 3 CLICCABILE: PIANO 13 (INFERIORE)
    nodes += wrapDrill('piano13', 'COL13 Z13 PLC13 RNW13 EPJ SND PP32', 'Apri vista dedicata Piano 13 e funzionamento',
      `<rect class="drill-frame" x="790" y="358" width="684" height="262" rx="18"/>` +
      `<text class="svg-label svg-title" x="816" y="392" font-size="16">③ PIANO 13 · Livello Inferiore (Zona Giorno e Camera 1)</text>` +
      ctaBtn(1348, 386, '🔍 Apri Piano 13 ▸', 196, 28, 12) +
      `<rect class="machine-sub" x="812" y="414" width="206" height="184" rx="12"/>` +
      `<text class="svg-label svg-title" x="915" y="440" font-size="13.2" text-anchor="middle">Pavimento Radiante (7 vie)</text>` +
      `<text class="svg-label svg-sub" x="915" y="462" font-size="11" text-anchor="middle">• Sala: 4 anelli S,S,S,S (OUT8)</text>` +
      `<text class="svg-label svg-sub" x="915" y="482" font-size="11" text-anchor="middle">• Bagno 1: 1 anello (${isWinter ? 'OUT9 ON' : 'Est. OFF'})</text>` +
      `<text class="svg-label svg-sub" x="915" y="502" font-size="11" text-anchor="middle">• Camera 1: 2 anelli C.1 (OUT11)</text>` +
      pill(915, 568, isWinter ? 'Mandata 38,6 °C' : 'Sopra rugiada 19 °C', 10.5) +
      `<rect class="machine-sub" x="1034" y="414" width="204" height="184" rx="12"/>` +
      `<text class="svg-label svg-title" x="1136" y="440" font-size="13.2" text-anchor="middle">Regia Principale P13</text>` +
      `<text class="svg-label svg-sub" x="1136" y="464" font-size="11" text-anchor="middle">• PLC Plus AO (43 I/O «DOMO 43»)</text>` +
      `<text class="svg-label svg-sub" x="1136" y="484" font-size="11" text-anchor="middle">• Unico Display EPJgraph Sala</text>` +
      `<text class="svg-label svg-sub" x="1136" y="504" font-size="11" text-anchor="middle">• 2 Sonde 503 + BMS Slave 62</text>` +
      pill(1136, 568, 'Governa anche Cavedio', 10.2) +
      `<rect class="machine-sub" x="1254" y="414" width="198" height="184" rx="12"/>` +
      `<text class="svg-label svg-title" x="1353" y="440" font-size="13.2" text-anchor="middle">1 × Deumidificatore RNW</text>` +
      `<text class="svg-label svg-temp" x="1353" y="466" font-size="11" text-anchor="middle">RNW 1: >59% UR (OUT3)</text>` +
      `<text class="svg-label svg-temp" x="1353" y="488" font-size="11" text-anchor="middle">Integraz.: >27 °C (OUT10)</text>` +
      `<text class="svg-label svg-sub" x="1353" y="512" font-size="10.6" text-anchor="middle">Scarico sifonato PP32 Bagno1</text>` +
      pill(1353, 568, isWinter ? 'Spento in inverno' : (isPeak ? '300 m³/h · Aria ~19 °C' : '200 m³/h · Aria ~26 °C'), 10.2)
    );

    // BLOCCO 4 CLICCABILE: SISTEMA ELETTRICO E DI CONTROLLO
    nodes += wrapDrill('controllo', 'QE-A TR3 EPJ SND BMS PLC13 PLC14 RDZ', 'Apri schema dedicato al Sistema di Controllo',
      `<rect class="drill-frame" x="304" y="668" width="1170" height="164" rx="18"/>` +
      `<text class="svg-label svg-title" x="330" y="700" font-size="15.5">④ SISTEMA ELETTRICO E DI CONTROLLO · Quadro QE-A, Bus Digitali e 14 Uscite PLC</text>` +
      ctaBtn(1324, 694, '🔍 Apri Schema Controllo ▸', 238, 28, 12) +
      `<rect class="machine-sub" x="326" y="718" width="268" height="94" rx="11"/>` +
      `<text class="svg-label svg-title" x="460" y="744" font-size="12.8" text-anchor="middle">Quadro Elettrico QE-A</text>` +
      `<text class="svg-label svg-sub" x="460" y="766" font-size="10.8" text-anchor="middle">Q3 (230V PLC + TR3 24V SELV sonde)</text>` +
      `<text class="svg-label svg-sub" x="460" y="786" font-size="10.8" text-anchor="middle">Q4 (230V potenza compressori RDZ)</text>` +
      `<rect class="machine-sub" x="610" y="718" width="276" height="94" rx="11"/>` +
      `<text class="svg-label svg-title" x="748" y="744" font-size="12.8" text-anchor="middle">Display EPJgraph + CANbus</text>` +
      `<text class="svg-label svg-sub" x="748" y="766" font-size="10.8" text-anchor="middle">Un solo schermo in Sala commuta</text>` +
      `<text class="svg-label svg-sub" x="748" y="786" font-size="10.8" text-anchor="middle">in tempo reale tra PLC P13 e PLC P14</text>` +
      `<rect class="machine-sub" x="902" y="718" width="276" height="94" rx="11"/>` +
      `<text class="svg-label svg-title" x="1040" y="744" font-size="12.8" text-anchor="middle">5 Sonde 503 + BMS Slave 62</text>` +
      `<text class="svg-label svg-sub" x="1040" y="766" font-size="10.8" text-anchor="middle">RS-485 19200 baud: T, UR e Rugiada</text>` +
      `<text class="svg-label svg-sub" x="1040" y="786" font-size="10.8" text-anchor="middle">BMS 9600 baud: T esterna 5,6 °C</text>` +
      `<rect class="machine-sub" x="1194" y="718" width="258" height="94" rx="11"/>` +
      `<text class="svg-label svg-title" x="1323" y="744" font-size="12.8" text-anchor="middle">Doppio Livello PLC → RDZ</text>` +
      `<text class="svg-label svg-sub" x="1323" y="766" font-size="10.8" text-anchor="middle">Domo invia consensi puliti; la scheda</text>` +
      `<text class="svg-label svg-sub" x="1323" y="786" font-size="10.8" text-anchor="middle">RDZ verifica acqua ≤23 °C e HP</text>`
    );

    assertZeroCrossings(recordedPolylines, 'insieme');
    return `<svg xmlns="http://www.w3.org/2000/svg" class="vector-map scene" data-diagram="insieme" viewBox="0 0 ${W} ${H}" role="group" aria-label="Vista d'insieme a blocchi cliccabili">` +
      `<defs>${defs.join('')}</defs><g>${zones}</g><g>${pipes}${dots}</g><g>${nodes}</g><g class="flow-layer" aria-hidden="true"></g></svg>`;
  }

  // ============================================================================
  // 2) "cavedio" — LIVELLO 1: VISTA DEDICATA CAVEDIO TECNICO E RIMESCOLAMENTO
  // ============================================================================
  if (stepKey === 'cavedio') {
    const W = 1520, H = 880;
    let zones = '', pipes = '', nodes = '', dots = '';

    // Piastra metallica zincata Modulo d'Utenza Ulteria 13.2 (fedele alla foto reale del cavedio!)
    zones += `<rect x="48" y="34" width="1124" height="696" rx="18" fill="var(--cp-surface-soft)" stroke="var(--cp-border-strong)" stroke-width="2.4"/>`;
    // Targhetta blu/bianca ULTERIA in alto a sinistra + guide asolate montanti
    zones += `<rect x="76" y="48" width="132" height="30" rx="5" fill="var(--cp-surface)" stroke="var(--cp-link)" stroke-width="1.8"/>`;
    zones += `<text class="svg-label svg-title" x="142" y="68" font-size="13" style="fill:var(--cp-link)" text-anchor="middle">ULTERIA · 13.2</text>`;
    zones += `<text class="zone-caption" x="228" y="68">Vista Reale Piastra Cavedio Sul Pianerottolo (4 raccordi termici sotto + 2 dorsali a destra)</text>`;

    // Callout evidenziato attorno al Ponte di Rimescolamento SAUTER
    zones += `<rect class="callout-box" x="556" y="226" width="148" height="134" rx="12"/>`;
    zones += `<text class="svg-label svg-title" x="630" y="250" font-size="12" style="fill:var(--cp-accent)" text-anchor="middle">🔄 RIMESCOLAMENTO</text>`;
    zones += `<text class="svg-label svg-sub" x="630" y="269" font-size="10.4" text-anchor="middle">${isWinter ? '350 L/h a ~31 °C' : 'Ricircolo a ~22 °C'}</text>`;
    zones += `<text class="svg-label svg-sub" x="630" y="286" font-size="10.2" text-anchor="middle">${isWinter ? 'temperano i 43 °C' : 'alza i 14 °C a 19 °C'}</text>`;
    zones += `<text class="svg-label svg-temp" x="630" y="344" font-size="10.4" style="fill:var(--cp-accent)" text-anchor="middle">${isWinter ? '→ 38,6 °C al parquet' : '→ Zero condensa!'}</text>`;

    // 1. Tubazioni idrauliche (0.00 incroci, corrispondenza 1:1 con le foto del cavedio!)
    pipes += line('cav-pri-in', [[1208, 126], [456, 126]], supT, supT, { groupId: 'cav-pri', marker: true });
    pipes += line('cav-pri-deum', [[456, 126], [188, 126], [188, 354]], 'link', 'link', { groupId: 'cav-pri', dim: isWinter, marker: isSummer });
    pipes += line('cav-deum-out', [[188, 466], [188, 744]], 'link', 'link', { dim: isWinter, marker: isSummer });
    pipes += line('cav-pri-sauter', [[456, 126], [456, 246]], supT, supT, { groupId: 'cav-pri', marker: true });
    dots += jDot(456, 126, supT);

    pipes += line('cav-sauter-taco', [[456, 368], [456, 444]], supT, supT, { marker: true });
    pipes += line('cav-taco-out', [[456, 598], [456, 744]], supT, supT, { marker: true });

    // Tubo 3: Ritorno Pannelli sale da (716, 744) fino al T di divisione (716, 308):
    // - a sinistra: PONTE DI RIMESCOLAMENTO dentro la porta laterale B di SAUTER!
    // - in alto/destra: quota non ricircolata che si unisce al Tubo 4 (Ritorno Deumidificatore) ed entra in Apator ELF 2!
    pipes += line('cav-ret-pan-up', [[716, 744], [716, 308]], retT, retT, { groupId: 'cav-ret', marker: false });
    pipes += line('cav-remix', [[716, 308], [552, 308]], retT, retT, { groupId: 'cav-ret', thin: true, speed: 36, marker: true });
    pipes += line('cav-ret-pan-net', [[716, 308], [716, 196], [948, 196], [948, 392]], retT, retT, { groupId: 'cav-ret', marker: false });
    dots += jDot(716, 308, retT);

    pipes += line('cav-ret-deum-up', [[948, 744], [948, 392]], 'warning', 'warning', { groupId: 'cav-ret', thin: true, dim: isWinter, marker: false });
    pipes += line('cav-elf-in', [[948, 392], [992, 392]], retT, retT, { groupId: 'cav-ret', marker: true });
    pipes += line('cav-elf-out', [[1152, 392], [1208, 392]], retT, retT, { marker: true });
    dots += jDot(948, 392, retT);

    // Sonda temperatura primaria Pt500 da mandata ingresso a calcolatore Apator ELF 2
    pipes += line('cav-pt500', [[1072, 126], [1072, 338]], 'warning', 'warning', { kind: 'bus', thin: true, marker: true });
    dots += jDot(1072, 126, 'warning', true);

    // Camera elettrica interna (x=280..360): collega Scatola 13.2 a SAUTER, TECH, Taco ES2 e NTC senza incrociare alcun tubo!
    pipes += line('cav-el-bus', [[316, 228], [316, 668]], 'accent', 'accent', { groupId: 'cav-el', kind: 'bus', thin: true, marker: false });
    pipes += line('cav-el-sauter', [[316, 308], [360, 308]], 'accent', 'accent', { groupId: 'cav-el', kind: 'bus', thin: true });
    pipes += line('cav-el-tech', [[316, 410], [280, 410]], isSummer ? 'accent' : 'border-strong', isSummer ? 'accent' : 'border-strong', { groupId: 'cav-el', kind: 'power', thin: true, animated: isSummer, dim: !isSummer });
    pipes += line('cav-el-taco', [[316, 504], [358, 504]], 'accent', 'accent', { groupId: 'cav-el', kind: 'power', thin: true });
    pipes += line('cav-el-ntc', [[358, 572], [316, 572]], 'warning', 'warning', { groupId: 'cav-el', kind: 'bus', thin: true, marker: false });
    dots += jDot(316, 308, 'accent', true) + jDot(316, 410, 'accent', true) + jDot(316, 504, 'accent', true);

    // Allacci Condominiali a destra
    nodes += wrapNode('modulo_utenza', isWinter ? 0 : 1, 'MOD', 'Entrata fluido dal circuito centralizzato condominiale',
      `<rect class="machine-card" x="1208" y="80" width="276" height="94" rx="13"/>` +
      `<rect x="1182" y="114" width="22" height="24" rx="4" fill="var(--cp-danger)"/>` +
      `<text class="svg-label svg-title" x="1346" y="108" font-size="13.5" text-anchor="middle">ENTRATA DAL CENTRALIZZATO</text>` +
      `<text class="svg-label svg-temp" x="1346" y="131" font-size="12" text-anchor="middle">${isWinter ? 'Acqua Calda ~43,0 °C (600 L/h)' : 'Acqua Fredda ~14,0 °C'}</text>` +
      `<text class="svg-label svg-sub" x="1346" y="152" font-size="10.6" text-anchor="middle">Etichetta reale in alto a destra · ⚙</text>`
    );

    nodes += wrapNode('modulo_utenza', isWinter ? 0 : 1, 'MOD ELF2', 'Ritorno fluido al circuito centralizzato condominiale',
      `<rect class="machine-card" x="1208" y="344" width="276" height="96" rx="13"/>` +
      `<rect x="1182" y="380" width="22" height="24" rx="4" fill="var(--cp-danger)"/>` +
      `<text class="svg-label svg-title" x="1346" y="372" font-size="13.5" text-anchor="middle">RITORNO AL CENTRALIZZATO</text>` +
      `<text class="svg-label svg-temp" x="1346" y="395" font-size="12" text-anchor="middle">${isWinter ? 'Ritorno ~31,0 °C (600 L/h)' : 'Ritorno misto ~20,0 °C'}</text>` +
      `<text class="svg-label svg-sub" x="1346" y="417" font-size="10.6" text-anchor="middle">Portata uscente = portata prelevata · ⚙</text>`
    );

    // Chiusura circuito primario condominiale a destra (Ritorno -> Centrale Condominiale -> Entrata)
    nodes += `<g><rect class="machine-sub" x="1226" y="216" width="240" height="88" rx="12"/>` +
      `<text class="svg-label svg-title" x="1346" y="248" font-size="12.6" text-anchor="middle">⇄ Centrale Condominiale</text>` +
      `<text class="svg-label svg-sub" x="1346" y="270" font-size="10.4" text-anchor="middle">Chiusura anello primario edificio</text></g>`;
    pipes += line('cav-cond-loop1', [[1346, 344], [1346, 304]], retT, retT, { thin: true, marker: true });
    pipes += line('cav-cond-loop2', [[1346, 216], [1346, 174]], supT, supT, { thin: true, marker: true });
    // Acqua Sanitaria (fredda + calda): rappresentata esattamente in basso a destra come nella foto ma evidentemente NON IN SCOPE
    zones += `<g class="out-of-scope"><rect x="1208" y="548" width="276" height="182" rx="14" fill="var(--cp-surface-soft)" stroke="var(--cp-border-strong)" stroke-width="1.6" stroke-dasharray="6 4"/>` +
      `<circle cx="1264" cy="642" r="32" fill="var(--cp-surface)" stroke="var(--cp-link)" stroke-width="5"/>` +
      `<text class="svg-label svg-temp" x="1264" y="646" font-size="10" text-anchor="middle">m³ H₂O</text>` +
      `<text class="svg-label svg-temp" x="1376" y="578" font-size="11" text-anchor="middle">⊘ FUORI SCOPE TERMICO</text>` +
      `<text class="svg-label svg-title" x="1376" y="602" font-size="12.4" text-anchor="middle">Acqua Sanitaria</text>` +
      `<text class="svg-label svg-sub" x="1376" y="622" font-size="10.2" text-anchor="middle">(Fredda + Calda Rubinetti)</text>` +
      `<text class="svg-label svg-sub" x="1376" y="646" font-size="10" text-anchor="middle">Contatore tondo blu e sfera</text>` +
      `<text class="svg-label svg-sub" x="1376" y="664" font-size="10" text-anchor="middle">visibili nell'angolo destro:</text>` +
      `<text class="svg-label svg-sub" x="1376" y="682" font-size="10" text-anchor="middle">circuiti idrici separati</text>` +
      `<text class="svg-label svg-sub" x="1376" y="700" font-size="10" text-anchor="middle">dall'impianto climatizzazione.</text></g>`;

    // Componenti interni cliccabili (con aspetto fedele alla foto cavedio: scatola 13.2 con triangolo giallo ⚡!)
    nodes += wrapDrill('controllo', 'PLC13 QE-A', 'Vai allo Schema del Sistema di Controllo',
      `<rect class="machine-card" x="224" y="144" width="184" height="84" rx="8"/>` +
      `<polygon points="256,162 272,190 240,190" fill="var(--cp-warning)" stroke="var(--cp-text)" stroke-width="1.3"/>` +
      `<text class="svg-label svg-title" x="256" y="187" font-size="11" text-anchor="middle">⚡</text>` +
      `<text class="svg-label svg-title" x="336" y="170" font-size="13.2" text-anchor="middle">Scatola «13.2»</text>` +
      `<text class="svg-label svg-sub" x="336" y="188" font-size="10" text-anchor="middle">Morsetti da PLC P13</text>` +
      pill(316, 212, '🔍 Vedi Controllo ▸', 9.4)
    );

    nodes += wrapDrill('controllo', 'PLC13', 'Cavi provenienti da PLC Piano 13',
      `<rect class="machine-sub" x="234" y="668" width="164" height="44" rx="9"/>` +
      `<text class="svg-label svg-temp" x="316" y="688" font-size="10.5" text-anchor="middle">▲ Da PLC Piano 13</text>` +
      `<text class="svg-label svg-sub" x="316" y="703" font-size="9.6" text-anchor="middle">OUT1 · OUT2 · AI1 NTC · PI</text>`
    );

    nodes += wrapNode('valvola_tech', isSummer ? 1 : 0, 'TECH MOD', 'Valvola Acqua Fredda TECH 230V NC',
      `<rect class="machine-card" x="96" y="354" width="184" height="112" rx="13"/>` +
      `<text class="svg-label svg-title" x="188" y="381" font-size="13.5" text-anchor="middle">Valvola TECH 230V NC</text>` +
      `<text class="svg-label svg-sub" x="188" y="401" font-size="10.6" text-anchor="middle">Scavalca la miscelatrice!</text>` +
      `<text class="svg-label svg-temp" x="188" y="422" font-size="11" text-anchor="middle">${isSummer ? 'P13·OUT2 → APERTA (~14 °C)' : 'CHIUSA (Inverno)'}</text>` +
      pill(188, 448, '⚙ Entra nello spaccato', 10.2)
    );

    nodes += wrapNode('valvola_sauter', isWinter ? 0 : 1, 'SAUTER MOD', 'Valvola Miscelatrice a 3 vie SAUTER',
      `<rect class="machine-card" x="360" y="246" width="192" height="122" rx="14"/>` +
      `<text class="svg-label svg-title" x="456" y="274" font-size="13.8" text-anchor="middle">Miscelatrice 3-Vie SAUTER</text>` +
      `<text class="svg-label svg-sub" x="456" y="294" font-size="10.6" text-anchor="middle">Alto (A): Primario · Dx (B): Ritorno</text>` +
      `<text class="svg-label svg-temp" x="456" y="316" font-size="11.2" text-anchor="middle">${isWinter ? 'Miscela → 38,6 °C (Curva)' : 'Miscela → 19,0 °C (>Rugiada)'}</text>` +
      pill(456, 346, '⚙ Entra nello spaccato', 10.2)
    );

    nodes += wrapNode('pompa_taco', 0, 'TACO MOD', 'Circolatore Elettronico Taco ES2 + Sonda NTC Mandata',
      `<rect class="machine-card" x="358" y="444" width="196" height="154" rx="14"/>` +
      `${rotor(394, 496, 19, 1.9)}` +
      `<text class="svg-label svg-title" x="476" y="478" font-size="13.8" text-anchor="middle">Pompa Taco ES2</text>` +
      `<text class="svg-label svg-temp" x="476" y="499" font-size="10.8" text-anchor="middle">P13·OUT1 (ritardo 60 s)</text>` +
      `<text class="svg-label svg-sub" x="476" y="518" font-size="10.2" text-anchor="middle">Spinge nei 12 anelli P13+P14</text>` +
      `<rect x="372" y="558" width="168" height="28" rx="6" fill="var(--cp-warning)" fill-opacity=".2" stroke="var(--cp-warning)"/>` +
      `<text class="svg-label svg-temp" x="456" y="576" font-size="10.6" text-anchor="middle">Pozzetto NTC Mandata (${isWinter ? '38,6°' : '19,0°'})</text>`
    );

    nodes += wrapNode('contatore_elf2', isWinter ? 0 : 1, 'ELF2 MOD', 'Contatore di Energia Termica Apator ELF 2',
      `<rect class="machine-card" x="992" y="338" width="160" height="108" rx="26"/>` +
      `<text class="svg-label svg-title" x="1072" y="368" font-size="13.8" text-anchor="middle">Apator ELF 2</text>` +
      `<text class="svg-label svg-temp" x="1072" y="390" font-size="11" text-anchor="middle">${isWinter ? 'kWh Riscaldamento' : 'kWh Raffrescamento'}</text>` +
      `<text class="svg-label svg-sub" x="1072" y="409" font-size="10" text-anchor="middle">Portata × ΔT (Pt500)</text>` +
      pill(1072, 430, '⚙ Spaccato', 10)
    );

    // 4 valvole a farfalla rosse inferiori + chiusura visiva dei DUE circuiti d'appartamento (①→④ esterno e ②→③ interno: 0 incroci!)
    const bottomPorts = [
      { cx: 188, target: 'loc_disimpegno_p13', num: '① MANDATA DEUMIDIF.', val: isWinter ? 'Chiusa (0 L/h)' : 'Fredda pura ~14 °C', dest: '🔍 Nicchia RNW P13 ▸' },
      { cx: 456, target: 'loc_disimpegno_p13', num: '② MANDATA PANNELLI', val: isWinter ? 'Miscelata 38,6 °C' : 'Temperata 19,0 °C', dest: '🔍 Collettore P13 ▸' },
      { cx: 716, target: 'loc_vano_p14', num: '③ RITORNO PANNELLI', val: isWinter ? 'Da pavimenti ~31 °C' : 'Da pavimenti ~22 °C', dest: '🔍 Collettore P14 ▸' },
      { cx: 948, target: 'loc_vano_p14', num: '④ RITORNO DEUMIDIF.', val: isWinter ? 'Fermo in inverno' : 'Da batterie ~18,5 °C', dest: '🔍 2×RNW P14 ▸' }
    ];
    for (const bp of bottomPorts) {
      zones += `<rect x="${bp.cx - 14}" y="684" width="28" height="36" rx="4" fill="var(--cp-warning)" fill-opacity=".45" stroke="var(--cp-border-strong)" stroke-width="1.4"/>`;
      zones += `<rect x="${bp.cx - 6}" y="688" width="12" height="34" rx="4" fill="var(--cp-danger)"/>`;
      zones += `<rect x="${bp.cx + 22}" y="668" width="26" height="54" rx="3" fill="var(--cp-surface)" stroke="var(--cp-border)" stroke-width="1"/>`;
      nodes += wrapDrill(bp.target, 'MOD', `${bp.num} — ${bp.dest}`,
        `<rect class="drill-frame" x="${bp.cx - 102}" y="744" width="204" height="72" rx="11"/>` +
        `<text class="svg-label svg-title" x="${bp.cx}" y="766" font-size="11.6" text-anchor="middle">${esc(bp.num)}</text>` +
        `<text class="svg-label svg-temp" x="${bp.cx}" y="784" font-size="10.4" text-anchor="middle">${esc(bp.val)}</text>` +
        pill(bp.cx, 803, bp.dest, 9.2)
      );
    }
    // Chiusura circuito interno ② -> [12 Anelli Pavimento P13+P14] -> ③ (y=835)
    nodes += wrapDrill('piano13', 'COL13 COL14', 'Circuito chiuso dei 12 anelli a pavimento di Piano 13 e Piano 14',
      `<rect class="drill-frame" x="496" y="823" width="180" height="22" rx="11"/>` +
      `<text class="svg-label svg-temp" x="586" y="838" font-size="9.5" text-anchor="middle">12 Anelli Pavimento P13+P14</text>`
    );
    pipes += line('cav-loop-pan-in', [[456, 816], [456, 834], [496, 834]], supT, supT, { thin: true, marker: true });
    pipes += line('cav-loop-pan-out', [[676, 834], [716, 834], [716, 816]], retT, retT, { thin: true, marker: true });

    // Chiusura circuito esterno ① -> [3 Batterie Deumidificatori P13+P14] -> ④ (y=863)
    nodes += wrapDrill('piano14', 'RNW13 RNW14-1 RNW14-2', 'Circuito chiuso delle 3 batterie ad acqua dei deumidificatori P13 e P14',
      `<rect class="drill-frame" x="468" y="851" width="236" height="22" rx="11"/>` +
      `<text class="svg-label svg-temp" x="586" y="866" font-size="9.5" text-anchor="middle">3 Batterie Deumidificatori P13+P14</text>`
    );
    pipes += line('cav-loop-deum-in', [[188, 816], [188, 862], [468, 862]], 'link', 'link', { thin: true, dim: isWinter, animated: isSummer, marker: isSummer });
    pipes += line('cav-loop-deum-out', [[704, 862], [948, 862], [948, 816]], 'warning', 'warning', { thin: true, dim: isWinter, animated: isSummer, marker: isSummer });

    return finalizeSvg(W, H, 'cavedio', season, zones, pipes, nodes, dots);
  }

  // ============================================================================
  // 3) "piano13" — LIVELLO 1: PLANIMETRIA ARCHITETTONICA REALE DEL PIANO 13
  //    Clicca un qualsiasi locale per aprire la sua VISTA REALE DEDICATA (Livello 2)!
  // ============================================================================
  if (stepKey === 'piano13') {
    const W = 1620, H = 900;
    let zones = '', pipes = '', nodes = '', dots = '';

    // Colonna sinistra: Pianerottolo condominiale e Cavedio Tecnico Esterno 13.2 (come nella realtà accanto alla porta blindata!)
    zones += `<rect class="zone-box" x="20" y="64" width="172" height="672" rx="16"/>`;
    zones += `<text class="zone-caption" x="106" y="90" text-anchor="middle">Pianerottolo</text>`;
    nodes += wrapDrill('cavedio', 'MOD SAUTER TACO TECH ELF2', 'Apri la vista reale del Cavedio Tecnico 13.2 sul pianerottolo',
      `<rect class="drill-frame" x="32" y="108" width="148" height="236" rx="12"/>` +
      `<text class="svg-label svg-title" x="106" y="134" font-size="12.5" text-anchor="middle">Cavedio «13.2»</text>` +
      `<text class="svg-label svg-sub" x="106" y="154" font-size="10" text-anchor="middle">Modulo Ulteria</text>` +
      `<text class="svg-label svg-temp" x="106" y="182" font-size="10.4" text-anchor="middle">${isWinter ? 'Pannelli 38,6 °C' : 'Pannelli 19,0 °C'}</text>` +
      `<text class="svg-label svg-temp" x="106" y="202" font-size="10.4" text-anchor="middle">${isWinter ? 'Deum. CHIUSO' : 'Deum. ~14,0 °C'}</text>` +
      `<text class="svg-label svg-sub" x="106" y="226" font-size="9.8" text-anchor="middle">Tubi P13: 20×15</text>` +
      pill(106, 314, '◀ Apri Cavedio', 9.8)
    );
    // Porta blindata d'ingresso 90x210 dal pianerottolo in Sala
    zones += `<rect x="192" y="380" width="22" height="76" rx="3" fill="var(--cp-warning)" fill-opacity=".35" stroke="var(--cp-text)" stroke-width="2"/>`;
    zones += `<text class="svg-label svg-sub" x="106" y="416" font-size="10.4" text-anchor="middle">Ingresso 90×210 ▸</text>`;

    nodes += wrapDrill('piano14', 'COL14 Z14', 'Sali al Piano 14 (planimetria allineata verticalmente sopra il Piano 13)',
      `<rect class="drill-frame" x="32" y="486" width="148" height="106" rx="12"/>` +
      `<text class="svg-label svg-title" x="106" y="514" font-size="12.2" text-anchor="middle">▴ Salita Piano 14</text>` +
      `<text class="svg-label svg-sub" x="106" y="534" font-size="9.8" text-anchor="middle">Pianta soprastante</text>` +
      pill(106, 566, 'Vai a Pianta P14 ▴', 9.6)
    );
    nodes += wrapDrill('controllo', 'PLC13 QE-A', 'Apri Schema Elettrico e di Controllo',
      `<rect class="drill-frame" x="32" y="610" width="148" height="104" rx="12"/>` +
      `<text class="svg-label svg-title" x="106" y="638" font-size="12" text-anchor="middle">🧠 Controllo</text>` +
      `<text class="svg-label svg-sub" x="106" y="658" font-size="9.8" text-anchor="middle">QE-A · CAN · RS-485</text>` +
      pill(106, 690, 'Schema Controllo ▸', 9.4)
    );

    // Balcone esterno continuo sul fronte sud/est (esattamente come nella planimetria reale!)
    zones += `<rect x="536" y="750" width="1052" height="118" rx="10" fill="var(--cp-surface-soft)" stroke="var(--cp-border-strong)" stroke-width="2" stroke-dasharray="8 5"/>`;
    zones += `<text class="zone-caption" x="1062" y="816" text-anchor="middle">BALCONE ESTERNO CONTINUO · Porte-finestre da Soggiorno/Cucina (245×240) e Camera 1 (140×240)</text>`;

    // ---- STANZA 1 CLICCABILE: SALA / SOGGIORNO + ANGOLO COTTURA + RIPOSTIGLIO (forma a L reale, senza scala rappresentata!) ----
    nodes += wrapDrill('loc_sala', 'Z13 EPJ PLC13 QE-A', 'Clicca per aprire la VISTA REALE DEDICATA di Sala, Angolo Cottura e Ripostiglio',
      `<path class="arch-room" d="M212 232 H536 V64 H836 V232 H852 V736 H212 Z"/>` +
      `<text class="svg-label svg-title" x="330" y="352" font-size="14.5" text-anchor="middle">SOGGIORNO / SALA (29,1 m²)</text>` +
      `<text class="svg-label svg-sub" x="330" y="372" font-size="10.6" text-anchor="middle">Doppia altezza h. 5,80 m · 4 anelli «S» (OUT 8)</text>` +
      // Linea tratteggiata proiezione soppalco (nessuna scala a chiocciola!)
      `<line x1="448" y1="236" x2="448" y2="504" stroke="var(--cp-border-strong)" stroke-width="1.5" stroke-dasharray="6 5"/>` +
      `<text class="svg-label svg-sub" x="438" y="458" font-size="9.8" text-anchor="end">← Proiezione Soppalco</text>` +
      // Ripostiglio 1 in alto (536..836, 64..228)
      `<line x1="536" y1="226" x2="774" y2="226" stroke="var(--cp-border-strong)" stroke-width="2"/>` +
      `<text class="svg-label svg-title" x="686" y="88" font-size="12" text-anchor="middle">RIPOSTIGLIO 1 (1,7 m²)</text>` +
      // Blocco Angolo Cottura (addossato a parete Bagno 1) + Bocchette M170 / M220
      `<rect x="644" y="376" width="184" height="58" rx="5" fill="var(--cp-bg-elevated)" stroke="var(--cp-border-strong)" stroke-width="1.5"/>` +
      `<circle cx="674" cy="396" r="6" fill="none" stroke="var(--cp-text)" stroke-width="1.5"/><circle cx="694" cy="396" r="6" fill="none" stroke="var(--cp-text)" stroke-width="1.5"/>` +
      `<rect x="734" y="386" width="44" height="26" rx="3" fill="none" stroke="var(--cp-border-strong)" stroke-width="1.4"/>` +
      `<text class="svg-label svg-sub" x="736" y="427" font-size="9.8" text-anchor="middle">Angolo Cottura (h. 2,40 m)</text>` +
      `<rect x="574" y="256" width="96" height="24" rx="5" fill="var(--cp-surface-soft)" stroke="var(--cp-success)" stroke-width="1.5"/>` +
      `<text class="svg-label svg-temp" x="622" y="272" font-size="9.4" text-anchor="middle">M170 300×150</text>` +
      `<rect x="706" y="256" width="96" height="24" rx="5" fill="var(--cp-surface-soft)" stroke="var(--cp-success)" stroke-width="1.5"/>` +
      `<text class="svg-label svg-temp" x="754" y="272" font-size="9.4" text-anchor="middle">M220 300×150</text>` +
      ctaBtn(668, 468, '🔍 Zoom Locale: Apri Sala & Cucina ▸', 252, 28, 11.4)
    );

    // ---- STANZA 2 CLICCABILE: DISIMPEGNO TECNICO P13 (Nicchia RBM 7 vie + Botola RNW 411) ----
    nodes += wrapDrill('loc_disimpegno_p13', 'COL13 RNW13 RDZ', 'Clicca per aprire la VISTA REALE del Disimpegno P13 (Botola RNW + Cassetta Collettore 7 vie)',
      `<rect class="arch-room" x="860" y="64" width="292" height="300" rx="4"/>` +
      `<text class="svg-label svg-title" x="1032" y="86" font-size="12.2" text-anchor="middle">DISIMPEGNO P13 (h. 2,40)</text>` +
      ctaBtn(1010, 346, '🔍 Apri Nicchia RBM & RNW ▸', 194, 24, 10.2)
    );

    // ---- STANZA 3 CLICCABILE: BAGNO 1 (2,6 m², doccia 80x160, anello B1 spento in estate) ----
    nodes += wrapDrill('loc_bagno1', 'Z13 SND PP32', 'Clicca per aprire la VISTA REALE di Bagno 1',
      `<rect class="arch-room" x="860" y="372" width="292" height="364" rx="4"/>` +
      `<text class="svg-label svg-title" x="1016" y="398" font-size="13.8" text-anchor="middle">BAGNO 1 (2,6 m²)</text>` +
      `<text class="svg-label svg-sub" x="1016" y="416" font-size="10.2" text-anchor="middle">${isWinter ? 'OUT 9 ON · 21,5 °C' : '⊘ Pavimento OFF in estate'}</text>` +
      `<rect x="1040" y="430" width="98" height="46" rx="7" fill="var(--cp-surface-soft)" stroke="var(--cp-link)" stroke-width="1.4"/>` +
      `<text class="svg-label svg-temp" x="1089" y="450" font-size="9.2" text-anchor="middle">Sifone PP32</text>` +
      `<text class="svg-label svg-sub" x="1089" y="464" font-size="8.8" text-anchor="middle">Scarico cond.</text>` +
      // Doccia 80x160 reale sul lato inferiore
      `<rect x="1038" y="544" width="102" height="178" rx="5" fill="var(--cp-bg-elevated)" stroke="var(--cp-link)" stroke-width="1.4"/>` +
      `<text class="svg-label svg-sub" x="1089" y="632" font-size="9.8" text-anchor="middle">Doccia</text>` +
      `<text class="svg-label svg-temp" x="1089" y="648" font-size="9.6" text-anchor="middle">80×160</text>` +
      ctaBtn(1016, 502, '🔍 Zoom Locale: Bagno 1 ▸', 202, 26, 10.8)
    );

    // ---- STANZA 4 CLICCABILE: CAMERA 1 (12,1 m², 2 anelli C1+C1 su OUT 11, bocchetta M160) ----
    nodes += wrapDrill('loc_camera1', 'Z13 SND', 'Clicca per aprire la VISTA REALE di Camera 1',
      `<rect class="arch-room" x="1160" y="64" width="428" height="672" rx="4"/>` +
      `<text class="svg-label svg-title" x="1374" y="96" font-size="15" text-anchor="middle">CAMERA 1 (12,1 m²)</text>` +
      `<text class="svg-label svg-sub" x="1374" y="116" font-size="11" text-anchor="middle">h. 2,70 m · 2 anelli «C1 + C1» su OUT 11</text>` +
      `<rect x="1216" y="124" width="114" height="26" rx="5" fill="var(--cp-surface-soft)" stroke="var(--cp-success)" stroke-width="1.5"/>` +
      `<text class="svg-label svg-temp" x="1273" y="141" font-size="9.6" text-anchor="middle">M160 · 300×150</text>` +
      `<rect x="1256" y="264" width="240" height="132" rx="10" fill="var(--cp-bg-elevated)" stroke="var(--cp-border)" stroke-width="1.4"/>` +
      `<text class="svg-label svg-sub" x="1376" y="334" font-size="10.8" text-anchor="middle">Zona Letto Matrimoniale</text>` +
      ctaBtn(1374, 424, '🔍 Zoom Locale: Apri Camera 1 ▸', 242, 28, 11.4)
    );

    // ---- COMPONENTI CLICCABILI SOPRA LA PIANTA (aprono direttamente il Livello 3 · Spaccato Componente!) ----
    nodes += wrapNode('quadro_qea', isWinter ? 0 : 1, 'QE-A TR3', 'Quadro Elettrico Generale QE-A nel Ripostiglio 1',
      `<rect class="machine-card" x="552" y="102" width="124" height="96" rx="9"/>` +
      `<text class="svg-label svg-title" x="614" y="128" font-size="11.4" text-anchor="middle">Quadro QE-A</text>` +
      `<text class="svg-label svg-temp" x="614" y="148" font-size="9.8" text-anchor="middle">Q3 · TR3 · Q4</text>` +
      pill(614, 176, '⚙ QE-A', 9.2)
    );
    nodes += wrapNode('plc_evco', 0, 'PLC13 BMS', 'PLC EVCO P13 (43 I/O) nel Ripostiglio 1',
      `<rect class="machine-card" x="690" y="102" width="132" height="96" rx="9"/>` +
      `<text class="svg-label svg-title" x="756" y="128" font-size="11.4" text-anchor="middle">PLC P13 (43 I/O)</text>` +
      `<text class="svg-label svg-temp" x="756" y="148" font-size="9.6" text-anchor="middle">DOMO · BMS #62</text>` +
      pill(756, 176, '⚙ PLC P13', 9.2)
    );
    nodes += wrapNode('pannello_epj_sonde', 0, 'EPJ', 'Display Touch Unico EVCO EPJgraph a parete in Sala',
      `<rect class="machine-card" x="242" y="196" width="176" height="74" rx="10"/>` +
      `<text class="svg-label svg-title" x="330" y="218" font-size="11.6" text-anchor="middle">Display EPJgraph</text>` +
      `<text class="svg-label svg-temp" x="330" y="236" font-size="10.2" text-anchor="middle">CAN · 22,4 °C · 46,8%</text>` +
      pill(330, 256, '⚙ Display + Sonda Sala', 9)
    );
    nodes += wrapNode('deumidificatore_rnw', isPeak ? 1 : 0, 'RNW13 RDZ', 'Botola Controsoffitto Deumidificatore RDZ RNW 411 (#1 P13)',
      `<rect class="machine-card" x="886" y="98" width="242" height="102" rx="10"/>` +
      `<text class="svg-label svg-title" x="1007" y="122" font-size="12" text-anchor="middle">Botola RNW 411 (#1 P13)</text>` +
      `<text class="svg-label svg-temp" x="1007" y="142" font-size="10" text-anchor="middle">${isWinter ? 'Spento in inverno' : 'Ripresa R 300 · UR > 59%'}</text>` +
      pill(1007, 178, '⚙ Spaccato RNW 411', 9.4)
    );
    nodes += wrapNode('collettore_rbm', isWinter ? 0 : 1, 'COL13', 'Nicchia a muro C P13.2 · Collettore RBM 7 vie (S·S·S·S·B1·C1·C1)',
      `<rect class="machine-card" x="886" y="218" width="242" height="104" rx="10"/>` +
      `<text class="svg-label svg-title" x="1007" y="242" font-size="12" text-anchor="middle">Collettore RBM 7 Vie</text>` +
      `<text class="svg-label svg-temp" x="1007" y="262" font-size="10" text-anchor="middle">S · S · S · S · B1 · C1 · C1</text>` +
      pill(1007, 298, '⚙ Spaccato Collettore', 9.4)
    );
    nodes += wrapNode('pannello_epj_sonde', 1, 'SND', 'Sonda 503 Bagno 1 (Modbus #2 P13)',
      `<rect class="machine-card" x="892" y="430" width="136" height="46" rx="8"/>` +
      `<text class="svg-label svg-temp" x="960" y="457" font-size="10" text-anchor="middle">Sonda 503 · MB#2</text>`
    );
    nodes += wrapNode('pannello_epj_sonde', 1, 'SND', 'Sonda 503 Camera 1 (Modbus #1 P13)',
      `<rect class="machine-card" x="1184" y="206" width="144" height="46" rx="8"/>` +
      `<text class="svg-label svg-temp" x="1256" y="233" font-size="10" text-anchor="middle">Sonda 503 · MB#1</text>`
    );

    // ---- TUTTI I CIRCUITI IDRAULICI E ARIA CHIUSI (MANDATA + RITORNO, ZERO LINEE NEL VUOTO, 0.00 INCROCI!) ----
    // 1. Circuito chiuso Acqua Refrigerata Cavedio ⇄ RNW 411 (Mandata y=18, Ritorno y=36 annidato)
    pipes += line('p13-cw-sup', [[180, 126], [196, 126], [196, 18], [912, 18], [912, 98]], 'link', 'link', { dim: isWinter, marker: isSummer });
    pipes += line('p13-cw-ret', [[894, 98], [894, 36], [208, 36], [208, 146], [180, 146]], 'warning', 'warning', { thin: true, dim: isWinter, marker: isSummer });

    // 2. Circuiti chiusi Aria RNW 411 ⇄ Sala/Cucina (sx) e RNW 411 ⇄ Camera 1 (dx) + Condensa PP32 -> Sifone Bagno 1
    pipes += line('p13-air-l', [[886, 130], [842, 130], [842, 240], [622, 240], [622, 256]], isPeak ? 'link' : 'success', isPeak ? 'link' : 'success', { groupId: 'p13-air-sup-l', kind: 'air', thin: true, dim: isWinter, marker: isSummer });
    pipes += line('p13-air-l2', [[754, 240], [754, 256]], isPeak ? 'link' : 'success', isPeak ? 'link' : 'success', { groupId: 'p13-air-sup-l', kind: 'air', thin: true, dim: isWinter, marker: isSummer });
    pipes += line('p13-air-ret-l', [[802, 268], [852, 268], [852, 162], [886, 162]], 'warning', 'warning', { kind: 'air', thin: true, dim: isWinter, marker: isSummer });

    pipes += line('p13-air-r', [[1128, 132], [1216, 132]], isPeak ? 'link' : 'success', isPeak ? 'link' : 'success', { kind: 'air', thin: true, dim: isWinter, marker: isSummer });
    pipes += line('p13-air-ret-r', [[1273, 150], [1273, 168], [1128, 168]], 'warning', 'warning', { kind: 'air', thin: true, dim: isWinter, marker: isSummer });
    pipes += line('p13-pp32', [[1128, 186], [1146, 186], [1146, 452], [1138, 452]], 'link', 'link', { kind: 'condensate', dim: isWinter, marker: isSummer });

    // 3. Circuito chiuso Dorsale Pannelli Cavedio ⇄ Collettore RBM 7 Vie (Ritorno y=282 + Mandata y=296)
    pipes += line('p13-rad-ret', [[886, 282], [180, 282]], retT, retT, { thin: true, marker: true });
    pipes += line('p13-rad-sup', [[180, 296], [886, 296]], supT, supT, { marker: true });

    // 4. ANELLI RADIANTI CHIUSI IN TUTTI E 3 I LOCALI (Mandata -> Serpentina -> Ritorno al Collettore RBM!)
    // 4a. Sala / Cucina (OUT 8): esce a (886,308)->x=834, percorre il pavimento e torna su a x=848->(886,318)
    pipes += line('p13-sala-sup', [[886, 308], [834, 308], [834, 518], [240, 518], [240, 566], [816, 566], [816, 614], [240, 614]], supT, supT, { groupId: 'p13-z-sala', thin: true, marker: false });
    pipes += line('p13-sala-ret', [[240, 614], [240, 662], [816, 662], [816, 708], [848, 708], [848, 318], [886, 318]], retT, retT, { groupId: 'p13-z-sala', thin: true, marker: true });

    // 4b. Bagno 1 (OUT 9): esce a (906,322)->x=880, percorre il bagno e torna su a x=868->(894,322)
    pipes += line('p13-b1-sup', [[906, 322], [906, 344], [880, 344], [880, 554], [1016, 554], [1016, 606], [896, 606]], supT, supT, { groupId: 'p13-z-b1', thin: true, animated: isWinter, dim: !isWinter, marker: false });
    pipes += line('p13-b1-ret', [[896, 606], [896, 658], [1016, 658], [1016, 710], [868, 710], [868, 332], [894, 332], [894, 322]], retT, retT, { groupId: 'p13-z-b1', thin: true, animated: isWinter, dim: !isWinter, marker: isWinter });

    // 4c. Camera 1 (OUT 11): esce a (1116,322), percorre la camera e torna lungo la parete destra x=1564 fino a (1128,308)
    pipes += line('p13-c1-sup', [[1116, 322], [1116, 510], [1542, 510], [1542, 562], [1210, 562], [1210, 614], [1542, 614]], supT, supT, { groupId: 'p13-z-c1', thin: true, marker: false });
    pipes += line('p13-c1-ret', [[1542, 614], [1542, 666], [1210, 666], [1210, 714], [1564, 714], [1564, 488], [1134, 488], [1134, 308], [1128, 308]], retT, retT, { groupId: 'p13-z-c1', thin: true, marker: true });

    // 5. Cablaggio CANbus da QE-A -> PLC P13 -> Display EPJgraph in Sala (tutto sopra y=270: zero incroci!)
    pipes += line('p13-qea-plc', [[676, 150], [690, 150]], 'accent', 'accent', { kind: 'power', thin: true, marker: false });
    pipes += line('p13-plc-epj', [[690, 198], [690, 208], [418, 208]], 'accent', 'accent', { kind: 'bus', thin: true, marker: true });

    return finalizeSvg(W, H, 'piano13', season, zones, pipes, nodes, dots);
  }

  // ============================================================================
  // 4) "piano14" — LIVELLO 1: PLANIMETRIA ARCHITETTONICA REALE DEL PIANO 14
  //    Allineata verticalmente sopra il Piano 13! Clicca ogni locale per lo Zoom Reale!
  // ============================================================================
  if (stepKey === 'piano14') {
    const W = 1620, H = 900;
    let zones = '', pipes = '', nodes = '', dots = '';

    // Colonna sinistra: Colonne montanti dal Cavedio / Piano 13
    zones += `<rect class="zone-box" x="20" y="64" width="172" height="672" rx="16"/>`;
    zones += `<text class="zone-caption" x="106" y="90" text-anchor="middle">Montanti P13→P14</text>`;
    nodes += wrapDrill('cavedio', 'MOD SAUTER TACO TECH', 'Torna al Cavedio Tecnico 13.2',
      `<rect class="drill-frame" x="32" y="108" width="148" height="236" rx="12"/>` +
      `<text class="svg-label svg-title" x="106" y="134" font-size="12.2" text-anchor="middle">Salite Idroniche</text>` +
      `<text class="svg-label svg-sub" x="106" y="156" font-size="9.8" text-anchor="middle">Pannelli: Ø 32×20</text>` +
      `<text class="svg-label svg-sub" x="106" y="174" font-size="9.8" text-anchor="middle">Deumidif.: Ø 26×20</text>` +
      `<text class="svg-label svg-temp" x="106" y="204" font-size="10.4" text-anchor="middle">${isWinter ? 'Caldo 38,6 °C' : 'Fresco 19,0 °C'}</text>` +
      `<text class="svg-label svg-temp" x="106" y="224" font-size="10.4" text-anchor="middle">${isWinter ? 'RNW Spenti' : 'Acqua ~14 °C'}</text>` +
      pill(106, 314, '◀ Apri Cavedio', 9.8)
    );
    nodes += wrapDrill('piano13', 'COL13 Z13', 'Scendi alla Planimetria del Piano 13 sottostante',
      `<rect class="drill-frame" x="32" y="486" width="148" height="106" rx="12"/>` +
      `<text class="svg-label svg-title" x="106" y="514" font-size="12.2" text-anchor="middle">▾ Scendi Piano 13</text>` +
      `<text class="svg-label svg-sub" x="106" y="534" font-size="9.8" text-anchor="middle">Pianta sottostante</text>` +
      pill(106, 566, 'Vai a Pianta P13 ▾', 9.6)
    );
    nodes += wrapDrill('controllo', 'PLC14 EPJ QE-A', 'Apri Schema Elettrico e di Controllo',
      `<rect class="drill-frame" x="32" y="610" width="148" height="104" rx="12"/>` +
      `<text class="svg-label svg-title" x="106" y="638" font-size="12" text-anchor="middle">🧠 Controllo</text>` +
      `<text class="svg-label svg-sub" x="106" y="658" font-size="9.8" text-anchor="middle">CANbus Sala ↔ P14</text>` +
      pill(106, 690, 'Schema Controllo ▸', 9.4)
    );

    // Terrazza / Grigliato esterno sul fronte sud/est (allineato al Balcone del P13!)
    zones += `<rect x="536" y="750" width="1052" height="118" rx="10" fill="var(--cp-surface-soft)" stroke="var(--cp-border-strong)" stroke-width="2" stroke-dasharray="8 5"/>`;
    zones += `<text class="zone-caption" x="1062" y="816" text-anchor="middle">TERRAZZA / GRIGLIATO ESTERNO P14 · Affacci da Studio/Soppalco, Bagno 2 e Camera 3</text>`;

    // Vuoto Doppia Altezza sul Soggiorno P13 (x=212..448, y=232..736 — cliccabile per scendere in Sala!)
    nodes += wrapDrill('loc_sala', 'Z13 EPJ', 'Vuoto a doppia altezza h. 5,80 m sul Soggiorno sottostante · Clicca per scendere in Sala P13',
      `<rect class="drill-frame" x="212" y="232" width="236" height="504" rx="6" style="fill:var(--cp-surface-soft);stroke-dasharray:7 5"/>` +
      `<line x1="224" y1="244" x2="436" y2="724" stroke="var(--cp-border)" stroke-width="1.4"/>` +
      `<line x1="436" y1="244" x2="224" y2="724" stroke="var(--cp-border)" stroke-width="1.4"/>` +
      `<rect x="234" y="428" width="192" height="92" rx="10" fill="var(--cp-surface)" stroke="var(--cp-border-strong)"/>` +
      `<text class="svg-label svg-title" x="330" y="456" font-size="12.2" text-anchor="middle">VUOTO SU SALA P13</text>` +
      `<text class="svg-label svg-sub" x="330" y="476" font-size="10" text-anchor="middle">Doppia altezza h. 5,80 m</text>` +
      pill(330, 500, '▾ Scendi in Sala P13', 9.4)
    );

    // ---- STANZA 1 CLICCABILE: STUDIO / SOPPALCO (11,3 m², OUT 4 — nessuna scala rappresentata!) ----
    nodes += wrapDrill('loc_studio', 'Z14 SND', 'Clicca per aprire la VISTA REALE DEDICATA di Studio / Soppalco',
      `<rect class="arch-room" x="448" y="232" width="404" height="504" rx="4"/>` +
      `<text class="svg-label svg-title" x="656" y="346" font-size="15" text-anchor="middle">SOPPALCO / STUDIO (11,3 m²)</text>` +
      `<text class="svg-label svg-sub" x="656" y="366" font-size="10.8" text-anchor="middle">2 anelli su OUT 4 · Set estivo 23,0 °C</text>` +
      // 2 Bocchette M170 (300x150) sul soppalco
      `<rect x="556" y="246" width="104" height="24" rx="5" fill="var(--cp-surface-soft)" stroke="var(--cp-success)" stroke-width="1.5"/>` +
      `<text class="svg-label svg-temp" x="608" y="262" font-size="9.4" text-anchor="middle">M170 300×150</text>` +
      `<rect x="692" y="246" width="104" height="24" rx="5" fill="var(--cp-surface-soft)" stroke="var(--cp-success)" stroke-width="1.5"/>` +
      `<text class="svg-label svg-temp" x="744" y="262" font-size="9.4" text-anchor="middle">M170 300×150</text>` +
      ctaBtn(668, 462, '🔍 Zoom Locale: Studio / Soppalco ▸', 258, 28, 11.4)
    );

    // ---- STANZA 2 CLICCABILE: VANO TECNICO (1,8 m²) + DISIMPEGNO P14 (Collettore 14.2 + PLC + 2×RNW in cascata) ----
    nodes += wrapDrill('loc_vano_p14', 'COL14 PLC14 RNW14-1 RNW14-2 RDZ', 'Clicca per aprire la VISTA REALE di Vano Tecnico e Disimpegno P14 (Collettore 14.2 + PLC + 2×RNW)',
      `<path class="arch-room" d="M536 64 H1152 V364 H860 V224 H536 Z"/>` +
      `<text class="svg-label svg-title" x="668" y="88" font-size="12" text-anchor="middle">VANO TECNICO (1,8 m²)</text>` +
      `<text class="svg-label svg-title" x="1032" y="88" font-size="12" text-anchor="middle">DISIMPEGNO P14 (h. 2,40)</text>` +
      ctaBtn(1010, 346, '🔍 Apri Nicchie P14 & 2×RNW ▸', 194, 24, 10.2)
    );

    // ---- STANZA 3 CLICCABILE: BAGNO 2 (2,8 m², doccia 80x170, spento in estate) ----
    nodes += wrapDrill('loc_bagno2', 'Z14 SND PP32', 'Clicca per aprire la VISTA REALE di Bagno 2',
      `<rect class="arch-room" x="860" y="372" width="292" height="364" rx="4"/>` +
      `<text class="svg-label svg-title" x="1016" y="398" font-size="13.8" text-anchor="middle">BAGNO 2 (2,8 m²)</text>` +
      `<text class="svg-label svg-sub" x="1016" y="416" font-size="10.2" text-anchor="middle">${isWinter ? 'OUT 5 ON · 21,5 °C' : '⊘ Pavimento OFF in estate'}</text>` +
      `<rect x="1040" y="430" width="98" height="46" rx="7" fill="var(--cp-surface-soft)" stroke="var(--cp-link)" stroke-width="1.4"/>` +
      `<text class="svg-label svg-temp" x="1089" y="450" font-size="9.2" text-anchor="middle">Sifone PP32</text>` +
      `<text class="svg-label svg-sub" x="1089" y="464" font-size="8.8" text-anchor="middle">Scarico cond.</text>` +
      `<rect x="1038" y="544" width="102" height="178" rx="5" fill="var(--cp-bg-elevated)" stroke="var(--cp-link)" stroke-width="1.4"/>` +
      `<text class="svg-label svg-sub" x="1089" y="632" font-size="9.8" text-anchor="middle">Doccia</text>` +
      `<text class="svg-label svg-temp" x="1089" y="648" font-size="9.6" text-anchor="middle">80×170</text>` +
      ctaBtn(1016, 502, '🔍 Zoom Locale: Bagno 2 ▸', 202, 26, 10.8)
    );

    // ---- STANZA 4 CLICCABILE: CAMERA 3 / MATRIMONIALE (16,1 m², 3 anelli su OUT 6) ----
    nodes += wrapDrill('loc_camera3', 'Z14 SND', 'Clicca per aprire la VISTA REALE di Camera 3 (Matrimoniale P14)',
      `<rect class="arch-room" x="1160" y="64" width="428" height="672" rx="4"/>` +
      `<text class="svg-label svg-title" x="1374" y="96" font-size="15" text-anchor="middle">CAMERA 3 · «CAM 2» (16,1 m²)</text>` +
      `<text class="svg-label svg-sub" x="1374" y="116" font-size="11" text-anchor="middle">h. 2,70 m · 3 anelli P14-A.2-3a/b/c su OUT 6</text>` +
      `<rect x="1216" y="124" width="114" height="26" rx="5" fill="var(--cp-surface-soft)" stroke="var(--cp-success)" stroke-width="1.5"/>` +
      `<text class="svg-label svg-temp" x="1273" y="141" font-size="9.6" text-anchor="middle">M170 · 300×150</text>` +
      `<rect x="1248" y="264" width="256" height="136" rx="10" fill="var(--cp-bg-elevated)" stroke="var(--cp-border)" stroke-width="1.4"/>` +
      `<text class="svg-label svg-sub" x="1376" y="336" font-size="10.8" text-anchor="middle">Camera Matrimoniale Principale</text>` +
      ctaBtn(1374, 424, '🔍 Zoom Locale: Apri Camera 3 ▸', 242, 28, 11.4)
    );

    // ---- COMPONENTI CLICCABILI SOPRA LA PIANTA P14 ----
    nodes += wrapNode('plc_evco', 1, 'PLC14', 'PLC EVCO P14 (28 I/O) nel Vano Tecnico',
      `<rect class="machine-card" x="552" y="104" width="132" height="98" rx="9"/>` +
      `<text class="svg-label svg-title" x="618" y="130" font-size="11.4" text-anchor="middle">PLC P14 (28 I/O)</text>` +
      `<text class="svg-label svg-temp" x="618" y="150" font-size="9.6" text-anchor="middle">CAN ↔ Sala EPJ</text>` +
      pill(618, 180, '⚙ PLC P14', 9.2)
    );
    nodes += wrapNode('deumidificatore_rnw', isPeak ? 1 : 0, 'RNW14-1 RDZ', '1° Deumidificatore RNW 1 P14 (>48% UR · 1° stadio prioritario)',
      `<rect class="machine-card" x="700" y="104" width="152" height="98" rx="9"/>` +
      `<text class="svg-label svg-title" x="776" y="128" font-size="11.4" text-anchor="middle">RNW 1 (>48%)</text>` +
      `<text class="svg-label svg-temp" x="776" y="148" font-size="9.6" text-anchor="middle">${isSummer ? '1° Stadio ON' : 'Inverno OFF'}</text>` +
      pill(776, 180, '⚙ RNW 1', 9.2)
    );
    nodes += wrapNode('deumidificatore_rnw', isPeak ? 1 : 0, 'RNW14-2 RDZ', '2° Deumidificatore RNW 2 P14 (>61% UR · 2° stadio di rinforzo)',
      `<g opacity="${isPeak ? '1' : '.72'}"><rect class="machine-card" x="886" y="98" width="242" height="102" rx="9"/>` +
      `<text class="svg-label svg-title" x="1007" y="122" font-size="11.6" text-anchor="middle">RNW 2 (>61% · 2° Stadio)</text>` +
      `<text class="svg-label svg-temp" x="1007" y="142" font-size="9.8" text-anchor="middle">${isPeak ? 'RINFORZO ATTIVO!' : 'Stand-by (UR ≤ 61%)'}</text>` +
      pill(1007, 176, '⚙ RNW 2', 9.2) + `</g>`
    );
    nodes += wrapNode('collettore_rbm', isWinter ? 0 : 1, 'COL14', 'Cassetta 14.2 · Collettore RBM 5 vie (ingressi da destra!)',
      `<rect class="machine-card" x="886" y="218" width="242" height="104" rx="10"/>` +
      `<text class="svg-label svg-title" x="1007" y="242" font-size="12" text-anchor="middle">Collettore «14.2» (5 Vie)</text>` +
      `<text class="svg-label svg-temp" x="1007" y="262" font-size="9.8" text-anchor="middle">OUT4 Studio · OUT5 WC · OUT6 Cam3</text>` +
      pill(1007, 298, '⚙ Spaccato 14.2', 9.4)
    );
    nodes += wrapNode('pannello_epj_sonde', 1, 'SND', 'Sonda 503 Studio / Soppalco (Modbus #1 P14)',
      `<rect class="machine-card" x="470" y="388" width="142" height="46" rx="8"/>` +
      `<text class="svg-label svg-temp" x="541" y="415" font-size="10" text-anchor="middle">Sonda 503 · MB#1</text>`
    );
    nodes += wrapNode('pannello_epj_sonde', 1, 'SND', 'Sonda 503 Bagno 2 (Modbus #2 P14)',
      `<rect class="machine-card" x="892" y="430" width="136" height="46" rx="8"/>` +
      `<text class="svg-label svg-temp" x="960" y="457" font-size="10" text-anchor="middle">Sonda 503 · MB#2</text>`
    );
    nodes += wrapNode('pannello_epj_sonde', 1, 'SND', 'Sonda 503 Camera 3 (Modbus #3 P14)',
      `<rect class="machine-card" x="1184" y="206" width="144" height="46" rx="8"/>` +
      `<text class="svg-label svg-temp" x="1256" y="233" font-size="10" text-anchor="middle">Sonda 503 · MB#3</text>`
    );

    // ---- TUTTI I CIRCUITI IDRAULICI E ARIA CHIUSI SULLA PIANTA P14 (0.00 INCROCI!) ----
    // 1. Circuito chiuso Acqua Refrigerata Montanti ⇄ RNW 1 + RNW 2 (Mandata in alto y=20, Ritorno sotto y=276!)
    pipes += line('p14-cw-1', [[180, 126], [196, 126], [196, 20], [776, 20], [776, 104]], 'link', 'link', { groupId: 'p14-cw-s', dim: isWinter, marker: isSummer });
    pipes += line('p14-cw-2', [[776, 20], [912, 20], [912, 98]], 'link', 'link', { groupId: 'p14-cw-s', dim: !isPeak, animated: isPeak, marker: isPeak });
    dots += jDot(776, 20, isWinter ? 'border-strong' : 'link');

    pipes += line('p14-cw-ret-2', [[886, 184], [868, 184], [868, 276], [838, 276]], 'warning', 'warning', { groupId: 'p14-cw-r', thin: true, dim: !isPeak, animated: isPeak, marker: false });
    pipes += line('p14-cw-ret-1', [[838, 202], [838, 276], [180, 276]], 'warning', 'warning', { groupId: 'p14-cw-r', thin: true, dim: isWinter, marker: isSummer });
    dots += jDot(838, 276, isWinter ? 'border-strong' : 'warning');

    // 2. Circuiti chiusi Aria RNW ⇄ Studio (M170) e Camera 3 (M170) + Condensa PP32 -> Sifone Bagno 2
    pipes += line('p14-air-st', [[744, 202], [744, 232], [608, 232], [608, 246]], isPeak ? 'link' : 'success', isPeak ? 'link' : 'success', { groupId: 'p14-air', kind: 'air', thin: true, dim: isWinter, marker: isSummer });
    pipes += line('p14-air-st2', [[744, 232], [744, 246]], isPeak ? 'link' : 'success', isPeak ? 'link' : 'success', { groupId: 'p14-air', kind: 'air', thin: true, dim: isWinter, marker: isSummer });
    pipes += line('p14-air-ret-st', [[786, 246], [786, 202]], 'warning', 'warning', { kind: 'air', thin: true, dim: isWinter, marker: isSummer });

    pipes += line('p14-air-c3', [[1128, 132], [1216, 132]], isPeak ? 'link' : 'success', isPeak ? 'link' : 'success', { kind: 'air', thin: true, dim: isWinter, marker: isSummer });
    pipes += line('p14-air-ret-c3', [[1273, 150], [1273, 168], [1128, 168]], 'warning', 'warning', { kind: 'air', thin: true, dim: isWinter, marker: isSummer });
    pipes += line('p14-pp32', [[1128, 186], [1146, 186], [1146, 452], [1138, 452]], 'link', 'link', { kind: 'condensate', dim: isWinter, marker: isSummer });

    // 3. Circuito chiuso Dorsale Pannelli Montanti ⇄ Collettore «14.2» (Ritorno y=288 + Mandata y=300)
    pipes += line('p14-rad-ret', [[886, 288], [180, 288]], retT, retT, { thin: true, marker: true });
    pipes += line('p14-rad-sup', [[180, 300], [886, 300]], supT, supT, { marker: true });

    // 4. ANELLI RADIANTI CHIUSI IN TUTTI E 3 I LOCALI DEL PIANO 14!
    pipes += line('p14-st-sup', [[886, 308], [834, 308], [834, 518], [472, 518], [472, 566], [816, 566], [816, 614], [472, 614]], supT, supT, { groupId: 'p14-z-st', thin: true, marker: false });
    pipes += line('p14-st-ret', [[472, 614], [472, 662], [816, 662], [816, 708], [848, 708], [848, 318], [886, 318]], retT, retT, { groupId: 'p14-z-st', thin: true, marker: true });

    pipes += line('p14-b2-sup', [[906, 322], [906, 344], [880, 344], [880, 554], [1016, 554], [1016, 606], [896, 606]], supT, supT, { groupId: 'p14-z-b2', thin: true, animated: isWinter, dim: !isWinter, marker: false });
    pipes += line('p14-b2-ret', [[896, 606], [896, 658], [1016, 658], [1016, 710], [868, 710], [868, 332], [894, 332], [894, 322]], retT, retT, { groupId: 'p14-z-b2', thin: true, animated: isWinter, dim: !isWinter, marker: isWinter });

    pipes += line('p14-c3-sup', [[1116, 322], [1116, 510], [1542, 510], [1542, 562], [1210, 562], [1210, 614], [1542, 614]], supT, supT, { groupId: 'p14-z-c3', thin: true, marker: false });
    pipes += line('p14-c3-ret', [[1542, 614], [1542, 666], [1210, 666], [1210, 714], [1564, 714], [1564, 488], [1134, 488], [1134, 308], [1128, 308]], retT, retT, { groupId: 'p14-z-c3', thin: true, marker: true });

    pipes += line('p14-can-bus', [[180, 214], [524, 214], [524, 152], [552, 152]], 'accent', 'accent', { kind: 'bus', thin: true, marker: true });

    return finalizeSvg(W, H, 'piano14', season, zones, pipes, nodes, dots);
  }

  // ============================================================================
  // 5) "controllo" — LIVELLO 1: SCHEMA DEDICATO SISTEMA DI CONTROLLO E QUADRO QE-A
  // ============================================================================
  const W = 1660, H = 900;
  let zones = '', pipes = '', nodes = '', dots = '';

  zones += `<rect class="zone-box" x="26" y="34" width="302" height="824" rx="18"/><text class="zone-caption" x="48" y="60">1 · Quadro Elettrico QE-A</text>`;
  zones += `<rect class="zone-box" x="356" y="34" width="356" height="824" rx="18"/><text class="zone-caption" x="378" y="60">2 · Sensori, BMS e Display EPJ</text>`;
  zones += `<rect class="zone-box" x="740" y="34" width="380" height="824" rx="18"/><text class="zone-caption" x="762" y="60">3 · I 2 Controllori PLC EVCO</text>`;
  zones += `<rect class="zone-box" x="1148" y="34" width="478" height="824" rx="18"/><text class="zone-caption" x="1170" y="60">4 · 14 Uscite OUT e Schede RDZ</text>`;

  // COLONNA 1: Quadro QE-A (Q3 + TR3 24V SELV + Q4)
  nodes += wrapNode('quadro_qea', 0, 'QE-A TR3', 'Partenza Q3 Termoregolazione e Trasformatore TR3 24V SELV',
    `<rect class="machine-card" x="46" y="88" width="262" height="236" rx="14"/>` +
    `<text class="svg-label svg-title" x="177" y="116" font-size="14" text-anchor="middle">Interruttore Q3 (Termoreg.)</text>` +
    `<text class="svg-label svg-sub" x="177" y="135" font-size="10.5" text-anchor="middle">RCBO BTicino 10 A · 30 mA Tipo A</text>` +
    `<rect class="machine-sub" x="62" y="150" width="230" height="68" rx="9"/>` +
    `<text class="svg-label svg-temp" x="177" y="174" font-size="11.2" text-anchor="middle">Fusibile F3.3 (2A gG) → 230 VAC</text>` +
    `<text class="svg-label svg-sub" x="177" y="196" font-size="10.2" text-anchor="middle">Alimenta PLC P13, PLC P14 e testine</text>` +
    `<rect class="machine-sub" x="62" y="230" width="230" height="78" rx="9"/>` +
    `<text class="svg-label svg-temp" x="177" y="254" font-size="11.2" text-anchor="middle">F3.1 → Trasf. TR3 (100 VA) → F3.2</text>` +
    `<text class="svg-label svg-sub" x="177" y="274" font-size="10.2" text-anchor="middle">Genera 24 V SELV isolati per Sonde 503</text>` +
    pill(177, 296, '⚙ Spaccato QE-A / TR3', 9.8)
  );

  zones += `<rect class="callout-box" x="46" y="362" width="262" height="176" rx="13"/>` +
    `<text class="svg-label svg-title" x="177" y="392" font-size="13" style="fill:var(--cp-accent)" text-anchor="middle">⚠ DOPPIA ALIMENTAZIONE</text>` +
    `<text class="svg-label svg-sub" x="177" y="416" font-size="10.8" text-anchor="middle">Sulle 3 schede RDZ coesistono:</text>` +
    `<text class="svg-label svg-sub" x="177" y="438" font-size="10.8" text-anchor="middle">• 230 V di potenza da Q4 (dx)</text>` +
    `<text class="svg-label svg-sub" x="177" y="458" font-size="10.8" text-anchor="middle">• Contatti di consenso da Q3/PLC (sx)</text>` +
    `<text class="svg-label svg-temp" x="177" y="492" font-size="10.8" style="fill:var(--cp-accent)" text-anchor="middle">Prima di aprire una macchina</text>` +
    `<text class="svg-label svg-temp" x="177" y="510" font-size="10.8" style="fill:var(--cp-accent)" text-anchor="middle">staccare SEMPRE sia Q3 sia Q4!</text>`;

  nodes += wrapNode('quadro_qea', 1, 'QE-A', 'Partenza Q4 Forza Motrice Deumidificatori',
    `<rect class="machine-card" x="46" y="576" width="262" height="196" rx="14"/>` +
    `<text class="svg-label svg-title" x="177" y="608" font-size="14" text-anchor="middle">Interruttore Q4 (Deumidif.)</text>` +
    `<text class="svg-label svg-sub" x="177" y="629" font-size="10.5" text-anchor="middle">RCBO BTicino 10 A · 30 mA Tipo A</text>` +
    `<rect class="machine-sub" x="62" y="648" width="230" height="76" rx="9"/>` +
    `<text class="svg-label svg-temp" x="177" y="674" font-size="11.2" text-anchor="middle">Linea 2,5 mm² → 230 VAC Forza</text>` +
    `<text class="svg-label svg-sub" x="177" y="696" font-size="10.2" text-anchor="middle">Compressori e ventilatori 3 × RNW 411</text>` +
    pill(177, 748, '⚙ Spaccato Linea Q4', 9.8)
  );

  // COLONNA 2: Sensori, Display EPJgraph e Supervisione BMS (ordinati dall'alto in basso per zero incroci!)
  nodes += wrapNode('pannello_epj_sonde', 1, 'SND', '3 Sonde 503 Modbus Piano 14',
    `<rect class="machine-card" x="376" y="88" width="316" height="118" rx="13"/>` +
    `<text class="svg-label svg-title" x="534" y="116" font-size="13.5" text-anchor="middle">3 × Sonde 503 NewtOhm (P14)</text>` +
    `<text class="svg-label svg-temp" x="534" y="138" font-size="10.8" text-anchor="middle">RS-485 Master A2/B2 · 19200 8N1</text>` +
    `<text class="svg-label svg-sub" x="534" y="158" font-size="10.4" text-anchor="middle">Ind. 1 Studio · 2 Bagno2 · 3 Camera3</text>` +
    pill(534, 184, '⚙ Sonde + Registri 1007–1023', 9.6)
  );

  nodes += wrapNode('pannello_epj_sonde', 0, 'EPJ', 'Display Grafico Unico Sala EVCO EPJgraph (Ponte CANbus P13 <-> P14)',
    `<rect class="machine-card" x="376" y="242" width="316" height="148" rx="13"/>` +
    `<rect x="392" y="266" width="84" height="62" rx="6" fill="var(--cp-link)" fill-opacity=".2" stroke="var(--cp-link)"/>` +
    `<text class="svg-label svg-temp" x="434" y="292" font-size="10.2" text-anchor="middle">Nodo 99</text>` +
    `<text class="svg-label svg-temp" x="434" y="312" font-size="10.8" text-anchor="middle">P13 ↔ P14</text>` +
    `<text class="svg-label svg-title" x="586" y="276" font-size="13.4" text-anchor="middle">Display Unico EPJgraph</text>` +
    `<text class="svg-label svg-sub" x="586" y="298" font-size="10.4" text-anchor="middle">Installato in Sala: misura T+UR Sala</text>` +
    `<text class="svg-label svg-sub" x="586" y="316" font-size="10.4" text-anchor="middle">e commuta tra PLC P13 e PLC P14</text>` +
    pill(534, 364, '⚙ Spaccato EPJgraph + CANbus', 9.8)
  );

  nodes += wrapNode('pannello_epj_sonde', 1, 'SND', '2 Sonde 503 Modbus Piano 13',
    `<rect class="machine-card" x="376" y="424" width="316" height="118" rx="13"/>` +
    `<text class="svg-label svg-title" x="534" y="452" font-size="13.5" text-anchor="middle">2 × Sonde 503 NewtOhm (P13)</text>` +
    `<text class="svg-label svg-temp" x="534" y="474" font-size="10.8" text-anchor="middle">RS-485 Master A2/B2 · 19200 8N1</text>` +
    `<text class="svg-label svg-sub" x="534" y="494" font-size="10.4" text-anchor="middle">Ind. 1 Camera1 · Ind. 2 Bagno1</text>` +
    pill(534, 520, '⚙ Sonde + Punto di Rugiada', 9.6)
  );

  nodes += wrapNode('plc_evco', 0, 'BMS PLC13', 'Supervisione Condominiale su Modbus Slave 62 (Solo P13)',
    `<rect class="machine-card" x="376" y="574" width="316" height="112" rx="13"/>` +
    `<text class="svg-label svg-title" x="534" y="602" font-size="13.4" text-anchor="middle">Supervisione Condominiale (BMS)</text>` +
    `<text class="svg-label svg-temp" x="534" y="624" font-size="10.8" text-anchor="middle">RS-485 A1/B1 · Slave 62 · 9600 8N2</text>` +
    `<text class="svg-label svg-sub" x="534" y="644" font-size="10.4" text-anchor="middle">Invia T_esterna (5,6 °C) e Stagione al P13</text>` +
    pill(534, 666, '⚙ Dettaglio Porta A1/B1', 9.6)
  );

  nodes += wrapNode('pompa_taco', 0, 'TACO SAUTER', 'Sonda NTC Mandata nel Cavedio Tecnico (Ingresso AI1)',
    `<rect class="machine-card" x="376" y="716" width="316" height="110" rx="13"/>` +
    `<text class="svg-label svg-title" x="534" y="744" font-size="13.4" text-anchor="middle">Sonda NTC Mandata (Cavedio)</text>` +
    `<text class="svg-label svg-temp" x="534" y="766" font-size="10.8" text-anchor="middle">Ingresso analogico AI1 su PLC P13</text>` +
    `<text class="svg-label svg-sub" x="534" y="786" font-size="10.4" text-anchor="middle">Retroazione PI valvola SAUTER (${isWinter ? '38,6 °C' : '19,0 °C'})</text>` +
    pill(534, 808, '⚙ Pozzetto NTC su Taco', 9.6)
  );

  // COLONNA 3: I Due Controllori PLC EVCO c-pro 3 giga
  nodes += wrapNode('plc_evco', 1, 'PLC14', 'Controllore PLC Piano 14 · EVCO c-pro 3 giga BASIC (28 I/O)',
    `<rect class="machine-card" x="760" y="88" width="340" height="278" rx="15"/>` +
    `<rect x="776" y="106" width="308" height="44" rx="6" fill="var(--cp-text)"/>` +
    `<text x="930" y="133" font-family="Segoe UI, sans-serif" font-size="13.8" font-weight="800" fill="var(--cp-bg)" text-anchor="middle">PLC PIANO 14 · EVCO BASIC (28 I/O)</text>` +
    `<text class="svg-label svg-sub" x="930" y="172" font-size="10.8" text-anchor="middle">• Porta A2/B2: Master 3 sonde P14 (19200)</text>` +
    `<text class="svg-label svg-sub" x="930" y="192" font-size="10.8" text-anchor="middle">• Porta CAN+/CAN-: dialogo con EPJ e P13</text>` +
    `<text class="svg-label svg-sub" x="930" y="212" font-size="10.8" text-anchor="middle">• Porta A1/B1: non cablata · Valv. Cool = 0</text>` +
    `<rect class="machine-sub" x="778" y="228" width="304" height="94" rx="9"/>` +
    `<text class="svg-label svg-temp" x="930" y="250" font-size="10.8" text-anchor="middle">7 Relè OUT cablati (morsettiera P14):</text>` +
    `<text class="svg-label svg-sub" x="930" y="270" font-size="10.4" text-anchor="middle">OUT4 Studio · OUT5 Bagno2 · OUT6 Cam3</text>` +
    `<text class="svg-label svg-sub" x="930" y="288" font-size="10.4" text-anchor="middle">OUT1,3 RNW 1 (48%) · OUT8,9 RNW 2 (61%)</text>` +
    `<text class="svg-label svg-temp" x="930" y="308" font-size="10.2" style="fill:var(--cp-accent)" text-anchor="middle">Rugiada calcolata P14: 8,9 °C</text>` +
    pill(930, 344, '⚙ Morsettiera PLC P14', 10)
  );

  nodes += wrapNode('plc_evco', 0, 'PLC13', 'Controllore PLC Piano 13 · EVCO c-pro 3 giga PLUS AO (43 I/O «DOMO 43»)',
    `<rect class="machine-card" x="760" y="424" width="340" height="402" rx="15"/>` +
    `<rect x="776" y="442" width="308" height="44" rx="6" fill="var(--cp-text)"/>` +
    `<text x="930" y="469" font-family="Segoe UI, sans-serif" font-size="13.5" font-weight="800" fill="var(--cp-bg)" text-anchor="middle">PLC PIANO 13 · PLUS AO (43 I/O «DOMO 43»)</text>` +
    `<text class="svg-label svg-sub" x="930" y="508" font-size="10.8" text-anchor="middle">• Porta CAN+/CAN-: Display EPJ Sala + P14</text>` +
    `<text class="svg-label svg-sub" x="930" y="528" font-size="10.8" text-anchor="middle">• Porta A2/B2: Master 2 sonde P13 (19200)</text>` +
    `<text class="svg-label svg-sub" x="930" y="548" font-size="10.8" text-anchor="middle">• Porta A1/B1: Slave 62 BMS (9600 8N2)</text>` +
    `<text class="svg-label svg-sub" x="930" y="568" font-size="10.8" text-anchor="middle">• Ingresso AI1: Sonda NTC mandata cavedio</text>` +
    `<rect class="machine-sub" x="778" y="586" width="304" height="190" rx="9"/>` +
    `<text class="svg-label svg-temp" x="930" y="610" font-size="10.8" text-anchor="middle">Regia Generale + 7 Relè OUT cablati:</text>` +
    `<text class="svg-label svg-sub" x="930" y="632" font-size="10.4" text-anchor="middle">• Curva climatica: 42 − 0,6×T_est = 38,6 °C</text>` +
    `<text class="svg-label svg-sub" x="930" y="652" font-size="10.4" text-anchor="middle">• Limite rugiada P13: 11,7 °C → Est. 19,0 °C</text>` +
    `<text class="svg-label svg-sub" x="930" y="674" font-size="10.4" text-anchor="middle">• OUT8 (4×Sala) · OUT9 (Bagno1) · OUT11 (Cam1)</text>` +
    `<text class="svg-label svg-sub" x="930" y="694" font-size="10.4" text-anchor="middle">• OUT3 (Deum 59%) · OUT10 (Int 27 °C)</text>` +
    `<text class="svg-label svg-sub" x="930" y="714" font-size="10.4" text-anchor="middle">• OUT1 (Pompa Taco 60s) · OUT2 (TECH Cool)</text>` +
    `<text class="svg-label svg-temp" x="930" y="742" font-size="10.2" style="fill:var(--cp-accent)" text-anchor="middle">PI Valvola SAUTER: Banda 50 · Ti 300 s</text>` +
    pill(930, 800, '⚙ Morsettiera PLC P13', 10)
  );

  // COLONNA 4: Attuatori e Schede RDZ (allineati alle uscite PLC: frecce orizzontali dritte e 0 incroci!)
  const actCards = [
    { y: 80, h: 100, m: 'collettore_rbm', mode: isWinter ? 0 : 1, tag: 'COL14', title: 'Testine RBM Piano 14 (OUT4, OUT5, OUT6)', l1: `OUT4 Studio: ON · OUT5 Bagno2: ${isWinter ? 'ON' : 'OFF (blocco estivo)'}`, l2: 'OUT6 Camera3: ON · Apertura termica a cera 230 V', active: true, plcY: 130 },
    { y: 196, h: 108, m: 'scheda_rdz', mode: isPeak ? 1 : 0, tag: 'RDZ RNW14-1', title: 'Scheda RDZ #1 · P14 RNW 1 (1° Stadio)', l1: `OUT1 Deum (>48%): ${isSummer ? 'CHIUSO' : 'APERTO'} · OUT3 Int (>27°): ${isPeak ? 'CHIUSO' : 'APERTO'}`, l2: 'Avvia compressore (Q4) solo se NTC H₂O ≤ 23 °C', active: isSummer, plcY: 250, rdzPowerY: 250 },
    { y: 320, h: 108, m: 'scheda_rdz', mode: isPeak ? 1 : 0, tag: 'RDZ RNW14-2', title: 'Scheda RDZ #2 · P14 RNW 2 (2° Stadio)', l1: `OUT8 Deum (>61%): ${isPeak ? 'CHIUSO' : 'APERTO'} · OUT9 Int (>29°): ${isPeak ? 'CHIUSO' : 'APERTO'}`, l2: 'Secondo stadio automatico per picchi afosi P14', active: isPeak, plcY: 344, rdzPowerY: 374 },
    { y: 460, h: 100, m: 'collettore_rbm', mode: isWinter ? 0 : 1, tag: 'COL13', title: 'Testine RBM Piano 13 (OUT8, OUT9, OUT11)', l1: `OUT8 4×Sala: ON · OUT9 Bagno1: ${isWinter ? 'ON' : 'OFF (blocco estivo)'}`, l2: 'OUT11 2×Camera1: ON · Testine 230 V NC', active: true, plcY: 510 },
    { y: 576, h: 108, m: 'scheda_rdz', mode: isPeak ? 1 : 0, tag: 'RDZ RNW13', title: 'Scheda RDZ #3 · P13 RNW 1 (Unico P13)', l1: `OUT3 Deum (>59%): ${isSummer ? 'CHIUSO' : 'APERTO'} · OUT10 Int (>27°): ${isPeak ? 'CHIUSO' : 'APERTO'}`, l2: 'Autotrasformatore 200/300 m³/h + NTC H₂O ≤ 23 °C', active: isSummer, plcY: 630, rdzPowerY: 630 },
    { y: 700, h: 126, m: 'valvola_sauter', mode: isWinter ? 0 : 1, tag: 'SAUTER TACO TECH', title: 'Attuatori Cavedio Tecnico 13.2', l1: `PI → SAUTER (${isWinter ? '38,6 °C' : '19,0 °C'}) · OUT1 → Pompa Taco ES2 (ON, rit. 60s)`, l2: `OUT2 → Valvola Cool TECH: ${isSummer ? 'APERTA (~14 °C ai 3 RNW)' : 'CHIUSA (Inverno)'}`, active: true, plcY: 760 }
  ];

  for (const ac of actCards) {
    nodes += wrapNode(ac.m, ac.mode, ac.tag, ac.title,
      `<rect class="machine-card" x="1168" y="${ac.y}" width="436" height="${ac.h}" rx="13"/>` +
      `<text class="svg-label svg-title" x="1386" y="${ac.y + 26}" font-size="13.2" text-anchor="middle">${esc(ac.title)}</text>` +
      `<text class="svg-label svg-temp" x="1386" y="${ac.y + 49}" font-size="10.5" text-anchor="middle">${esc(ac.l1)}</text>` +
      `<text class="svg-label svg-sub" x="1386" y="${ac.y + 69}" font-size="10.2" text-anchor="middle">${esc(ac.l2)}</text>` +
      pill(1386, ac.y + ac.h - 14, '⚙ Spaccato interno', 9.6)
    );
    pipes += line(`ctrl-out-${ac.y}`, [[1100, ac.plcY], [1168, ac.plcY]], ac.active ? 'accent' : 'border-strong', ac.active ? 'accent' : 'border-strong', { kind: 'bus', thin: true, animated: ac.active, dim: !ac.active });
  }

  // Cablaggi senza incroci tra Colonna 1, Colonna 2, Colonna 3 e Colonna 4:
  // 1) 24 V SELV da TR3 (308, 268) alle Sonde P14 e Sonde P13 nel corridoio x=342
  pipes += line('ctrl-24v-p14', [[308, 268], [342, 268], [342, 146], [376, 146]], 'link', 'link', { groupId: 'ctrl-24v', kind: 'power', thin: true });
  pipes += line('ctrl-24v-p13', [[342, 268], [342, 482], [376, 482]], 'link', 'link', { groupId: 'ctrl-24v', kind: 'power', thin: true });
  dots += jDot(342, 268, 'link', true);

  // 2) Bus tra Colonna 2 (x=692) e Colonna 3 (x=760) — tutti rigorosamente monotoni senza incroci!
  pipes += line('ctrl-mb-p14', [[692, 146], [760, 146]], 'link', 'link', { kind: 'bus', thin: true });
  pipes += line('ctrl-can-p14', [[692, 296], [726, 296], [726, 246], [760, 246]], 'accent', 'accent', { groupId: 'ctrl-can', kind: 'bus', thin: true });
  pipes += line('ctrl-can-p13', [[726, 296], [726, 456], [760, 456]], 'accent', 'accent', { groupId: 'ctrl-can', kind: 'bus', thin: true });
  dots += jDot(726, 296, 'accent', true);
  pipes += line('ctrl-mb-p13', [[692, 482], [726, 482], [726, 516], [760, 516]], 'link', 'link', { kind: 'bus', thin: true });
  pipes += line('ctrl-bms-p13', [[692, 630], [760, 630]], 'warning', 'warning', { kind: 'bus', thin: true });
  pipes += line('ctrl-ntc-p13', [[692, 770], [760, 770]], 'warning', 'warning', { kind: 'bus', thin: true });

  // 3) 230 VAC Regolazione da Q3 (F3.3): ramo alto y=22 -> PLC P14; ramo centrale x=326, y=878 -> PLC P13 (0 incroci!)
  pipes += line('ctrl-q3-p14', [[248, 88], [248, 22], [1020, 22], [1020, 88]], 'danger', 'danger', { groupId: 'ctrl-q3', kind: 'power', thin: true });
  pipes += line('ctrl-q3-p13', [[177, 324], [177, 344], [326, 344], [326, 878], [930, 878], [930, 826]], 'danger', 'danger', { groupId: 'ctrl-q3', kind: 'power', thin: true });

  // 4) 230 VAC Potenza Compressori da Q4 (46, 674) lungo x=12 -> y=8 -> x=1644 -> lato destro delle 3 Schede RDZ (0 incroci!)
  pipes += line('ctrl-q4-rdz1', [[46, 674], [12, 674], [12, 8], [1644, 8], [1644, 250], [1604, 250]], 'danger', 'danger', { groupId: 'ctrl-q4', kind: 'power', thin: true });
  pipes += line('ctrl-q4-rdz2', [[1644, 250], [1644, 374], [1604, 374]], 'danger', 'danger', { groupId: 'ctrl-q4', kind: 'power', thin: true });
  pipes += line('ctrl-q4-rdz3', [[1644, 374], [1644, 630], [1604, 630]], 'danger', 'danger', { groupId: 'ctrl-q4', kind: 'power', thin: true });
  dots += jDot(1644, 250, 'danger', true) + jDot(1644, 374, 'danger', true);

  assertZeroCrossings(recordedPolylines, 'controllo');
  return `<svg xmlns="http://www.w3.org/2000/svg" class="vector-map scene" data-diagram="controllo" viewBox="0 0 ${W} ${H}" role="group" aria-label="Schema dedicato Sistema di Controllo senza incroci">` +
    `<defs>${defs.join('')}</defs><g>${zones}</g><g>${pipes}${dots}</g><g>${nodes}</g><g class="flow-layer" aria-hidden="true"></g></svg>`;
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
    for (const svg of root.querySelectorAll('svg.vector-map')) {
      const layer = svg.querySelector('.flow-layer');
      if (!layer) continue;
      layer.replaceChildren();
      const filterMode = svg.getAttribute('data-layer-filter') || 'all';

      for (const path of svg.querySelectorAll('[data-flow-path="1"]')) {
        const kind = path.getAttribute('data-fluid-kind') || 'water';
        const isElec = kind === 'bus' || kind === 'power';
        if (filterMode === 'hyd' && isElec) continue;
        if (filterMode === 'elec' && !isElec) continue;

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
        const refPhase = path.getAttribute('data-ref-phase') || 'vapour';
        const customSpeed = Number(path.getAttribute('data-speed') || 0);
        const spacing = kind === 'ref' ? 38 : (kind === 'condensate' ? 28 : (isElec ? 64 : 48));
        const nParticles = Math.max(1, Math.floor(len / spacing));
        const fromT = path.getAttribute('data-temp-start') || 'link';
        const toT = path.getAttribute('data-temp-end') || fromT;
        const items = [];
        for (let i = 0; i < nParticles; i++) {
          if (kind === 'ref') {
            const rg = makeRefGlyph();
            layer.appendChild(rg.g);
            items.push({ ...rg, phase: (i / nParticles) * len });
          } else if (kind === 'condensate') {
            const g = document.createElementNS(NS, 'g');
            const drop = document.createElementNS(NS, 'circle');
            drop.setAttribute('r', '2.7');
            drop.style.fill = 'var(--cp-link)';
            drop.style.stroke = 'var(--cp-surface)';
            drop.style.strokeWidth = '1';
            g.appendChild(drop);
            layer.appendChild(g);
            items.push({ g, pill: drop, phase: (i / nParticles) * len });
          } else if (isElec) {
            const g = document.createElementNS(NS, 'g');
            const pkt = document.createElementNS(NS, 'rect');
            pkt.setAttribute('x', '-3.8'); pkt.setAttribute('y', '-2');
            pkt.setAttribute('width', '7.6'); pkt.setAttribute('height', '4'); pkt.setAttribute('rx', '1.8');
            pkt.style.fill = toneVar(fromT);
            pkt.style.stroke = 'var(--cp-surface)';
            pkt.style.strokeWidth = '1';
            g.appendChild(pkt);
            layer.appendChild(g);
            items.push({ g, pill: pkt, phase: (i / nParticles) * len });
          } else if (kind === 'air') {
            const g = document.createElementNS(NS, 'g');
            const chev = document.createElementNS(NS, 'path');
            chev.setAttribute('d', 'M-4 -3.6L3.4 0L-4 3.6');
            chev.setAttribute('fill', 'none');
            chev.style.stroke = toneVar(toT);
            chev.setAttribute('stroke-width', '2.2');
            chev.setAttribute('stroke-linecap', 'round');
            g.appendChild(chev);
            layer.appendChild(g);
            items.push({ g, pill: chev, phase: (i / nParticles) * len });
          } else {
            const g = document.createElementNS(NS, 'g');
            const pillEl = document.createElementNS(NS, 'rect');
            pillEl.setAttribute('x', '-5'); pillEl.setAttribute('y', '-2.1');
            pillEl.setAttribute('width', '10'); pillEl.setAttribute('height', '4.2'); pillEl.setAttribute('rx', '2.1');
            pillEl.style.fill = 'var(--cp-surface)';
            pillEl.style.strokeWidth = '1.4';
            g.appendChild(pillEl);
            layer.appendChild(g);
            items.push({ g, pill: pillEl, phase: (i / nParticles) * len });
          }
        }
        const defSpd = isElec ? 64 : (kind === 'condensate' ? 38 : 52);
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
          const g = document.createElementNS(NS, 'g');
          const w = document.createElementNS(NS, 'path');
          w.setAttribute('d', 'M-3.5 -5Q3.5 0 -3.5 5');
          w.setAttribute('fill', 'none');
          w.style.stroke = 'var(--cp-warning)';
          w.setAttribute('stroke-width', '2.2');
          w.setAttribute('stroke-linecap', 'round');
          g.appendChild(w);
          layer.appendChild(g);
          items.push({ g, phase: (i / nWaves) * len });
        }
        tracks.push({ kind: 'thermal', len, p0, p1, angle, items, speed: 34 });
      }

      for (const r of svg.querySelectorAll('[data-rotor="1"]')) {
        rotors.push({ el: r, cx: +r.dataset.cx, cy: +r.dataset.cy, rpm: +(r.dataset.rpm || 1.5) });
      }
      for (const o of svg.querySelectorAll('[data-orbit="1"]')) {
        orbits.push({ el: o, ecc: +(o.dataset.ecc || 3), rpm: +(o.dataset.rpm || 2.1) });
      }
      for (const p of svg.querySelectorAll('[data-pulse="1"]')) {
        pulses.push({ el: p });
      }
      for (const rc of svg.querySelectorAll('[data-recip="1"]')) {
        recips.push({ el: rc, amp: +(rc.dataset.amp || 4), hz: +(rc.dataset.hz || 1.2) });
      }
    }
  }

  function stepFrame(ts) {
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    offset += dt;

    for (const tr of tracks) {
      if (tr.kind === 'thermal') {
        for (const it of tr.items) {
          const d = (it.phase + offset * tr.speed) % tr.len;
          const k = d / tr.len;
          const x = tr.p0.x + (tr.p1.x - tr.p0.x) * k;
          const y = tr.p0.y + (tr.p1.y - tr.p0.y) * k;
          it.g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${tr.angle.toFixed(1)})`);
          it.g.setAttribute('opacity', String((Math.sin(k * Math.PI) * 0.9).toFixed(2)));
        }
        continue;
      }
      for (const it of tr.items) {
        const d = (it.phase + offset * tr.speed) % tr.len;
        const fIdx = (d / tr.len) * tr.count;
        const i0 = Math.min(tr.count, Math.floor(fIdx));
        const pt = tr.lut[i0];
        const col = toneVar(d / tr.len < 0.5 ? tr.fromT : tr.toT);
        it.g.setAttribute('transform', `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)}) rotate(${pt.a.toFixed(1)})`);
        if (tr.kind === 'ref') {
          it.vap.style.display = tr.refPhase === 'vapour' ? '' : 'none';
          it.liq.style.display = tr.refPhase === 'liquid' ? '' : 'none';
          it.mix.style.display = tr.refPhase === 'mixture' ? '' : 'none';
          it.c1.style.stroke = col; it.c2.style.stroke = col;
          it.liq.style.fill = col;
          for (const c of it.mix.children) c.style.stroke = col;
        } else if (tr.kind === 'water') {
          it.pill.style.stroke = col;
        }
      }
    }

    for (const r of rotors) {
      if (r.rpm === 0) continue;
      const deg = (offset * r.rpm * 360) % 360;
      r.el.setAttribute('transform', `rotate(${deg.toFixed(1)} ${r.cx} ${r.cy})`);
    }
    for (const o of orbits) {
      const ang = offset * o.rpm * Math.PI * 2;
      o.el.setAttribute('transform', `translate(${(Math.cos(ang) * o.ecc).toFixed(1)} ${(Math.sin(ang) * o.ecc).toFixed(1)})`);
    }
    for (const p of pulses) {
      const s = 0.65 + 0.35 * Math.sin(offset * 4.2);
      p.el.setAttribute('opacity', s.toFixed(2));
    }
    for (const rc of recips) {
      const dy = Math.sin(offset * rc.hz * Math.PI * 2) * rc.amp;
      rc.el.setAttribute('transform', `translate(0 ${dy.toFixed(1)})`);
    }

    rafId = requestAnimationFrame(stepFrame);
  }

  return {
    refresh(root = document) {
      cancelAnimationFrame(rafId);
      lastTs = 0;
      buildTracks(root);
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
          (tracks.length || rotors.length || orbits.length || pulses.length || recips.length)) {
        rafId = requestAnimationFrame(stepFrame);
      }
    },
    stop() {
      cancelAnimationFrame(rafId);
    }
  };
}
