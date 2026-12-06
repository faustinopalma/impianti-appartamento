// Generatore planare matematicamente certificato (0 incroci) delle 13 viste gerarchiche a Drill-Down:
// - Livello 0 ("insieme")     : Vista d'insieme a blocchi cliccabili
// - Livello 1 ("cavedio", "piano13", "piano14", "controllo") : Cavedio reale, Planimetrie architettoniche P13 e P14, Sistema di Controllo
// - Livello 2 ("loc_*")       : 8 Viste dedicate ad alta aderenza reale dei singoli locali e vani tecnici (in room-views.mjs)

import { renderRoomView } from './room-views.mjs';
import { renderSingleView } from './single-views.mjs';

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
.pipe-casing{fill:none;stroke:var(--cp-border-strong);stroke-width:9;stroke-linecap:round;stroke-linejoin:round;opacity:.56;pointer-events:none}
.pipe-core{fill:none;stroke-width:4.8;stroke-linecap:round;stroke-linejoin:round;pointer-events:none}
.pipe-core.thin{stroke-width:3.8}
.pipe-casing.thin{stroke-width:7}
.pipe-sheen{fill:none;stroke:var(--cp-sheen);stroke-width:1.2;stroke-linecap:round;stroke-linejoin:round;pointer-events:none}
.layer-hyd,.layer-elec{pointer-events:none}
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

export function renderApartmentMap(stepKey, season = 'summer', prefix = 'map', p14Labels = null, withPower = true, profile = 'attico') {
  const single = profile === 'single';
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const isWinter = season === 'winter';
  const isSummer = season === 'summer' || season === 'peak';
  const isPeak = season === 'peak';
  const priT = isWinter ? 'danger' : 'link';
  const supT = isWinter ? 'accent' : 'cool-supply';
  const retT = isWinter ? 'link' : 'warning';

  let gradSeq = 0;
  const defs = ['danger', 'link', 'cool-supply', 'warning', 'accent', 'success'].map(tone =>
    `<marker id="${prefix}-arr-${tone}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="3.6" markerHeight="3.6" orient="auto"><path d="M0 1L9 5L0 9Z" fill="var(--cp-${tone})"/></marker>`
  );

  const makeGrad = (p1, p2, fromT, toT) => {
    const id = `${prefix}-g-${++gradSeq}`;
    defs.push(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${p1[0]}" y1="${p1[1]}" x2="${p2[0]}" y2="${p2[1]}"><stop offset="0%" stop-color="var(--cp-${fromT})"/><stop offset="100%" stop-color="var(--cp-${toT})"/></linearGradient>`);
    return `url(#${id})`;
  };

  const makeStopGrad = (p1, p2, stopStart, stopEnd) => {
    if (stopStart === stopEnd || (Math.abs(p2[0] - p1[0]) < 0.1 && Math.abs(p2[1] - p1[1]) < 0.1)) return stopStart;
    const id = `${prefix}-g-${++gradSeq}`;
    defs.push(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${p1[0].toFixed(1)}" y1="${p1[1].toFixed(1)}" x2="${p2[0].toFixed(1)}" y2="${p2[1].toFixed(1)}"><stop offset="0%" stop-color="${stopStart}"/><stop offset="100%" stop-color="${stopEnd}"/></linearGradient>`);
    return `url(#${id})`;
  };

  const mixToneCss = (fromT, toT, u) => {
    const pct = Math.round((1 - Math.max(0, Math.min(1, u))) * 100);
    if (pct >= 100 || fromT === toT) return `var(--cp-${fromT})`;
    if (pct <= 0) return `var(--cp-${toT})`;
    return `color-mix(in srgb, var(--cp-${fromT}) ${pct}%, var(--cp-${toT}))`;
  };

  const buildRoundedPieces = (pts, maxR = 8) => {
    const m = pts.length - 1;
    if (m < 1) return { dFull: '', pieces: [], vertS: [0], totalLen: 0 };
    const enterPt = new Array(pts.length);
    const exitPt = new Array(pts.length);
    const rad = new Array(pts.length).fill(0);
    exitPt[0] = pts[0];
    enterPt[m] = pts[m];
    for (let i = 1; i < m; i++) {
      const prev = pts[i - 1], curr = pts[i], next = pts[i + 1];
      const dx1 = curr[0] - prev[0], dy1 = curr[1] - prev[1], l1 = Math.hypot(dx1, dy1);
      const dx2 = next[0] - curr[0], dy2 = next[1] - curr[1], l2 = Math.hypot(dx2, dy2);
      const u1x = l1 ? dx1 / l1 : 0, u1y = l1 ? dy1 / l1 : 0;
      const u2x = l2 ? dx2 / l2 : 0, u2y = l2 ? dy2 / l2 : 0;
      const r = Math.min(maxR, l1 / 2.5, l2 / 2.5);
      if (r > 1.4 && (Math.abs(u1x - u2x) > 1e-3 || Math.abs(u1y - u2y) > 1e-3)) {
        enterPt[i] = [curr[0] - u1x * r, curr[1] - u1y * r];
        exitPt[i] = [curr[0] + u2x * r, curr[1] + u2y * r];
        rad[i] = r;
      } else {
        enterPt[i] = curr;
        exitPt[i] = curr;
      }
    }
    const pieces = [];
    const vertS = new Array(pts.length).fill(0);
    let s = 0;
    let dFull = `M${pts[0][0]} ${pts[0][1]}`;
    for (let seg = 0; seg < m; seg++) {
      const a = exitPt[seg], b = enterPt[seg + 1];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const cmdL = `L${b[0]} ${b[1]}`;
      dFull += cmdL;
      if (l > 0.05) {
        pieces.push({ p1: a, p2: b, cmd: cmdL, d: `M${a[0]} ${a[1]}${cmdL}`, s0: s, s1: s + l });
        s += l;
      }
      if (seg + 1 < m && rad[seg + 1] > 0) {
        const v = seg + 1;
        const c = pts[v], qEnd = exitPt[v];
        const arcLen = Math.hypot(qEnd[0] - b[0], qEnd[1] - b[1]) * 1.11;
        vertS[v] = s + arcLen * 0.5;
        const cmdQ = `Q${c[0]} ${c[1]} ${qEnd[0]} ${qEnd[1]}`;
        dFull += cmdQ;
        pieces.push({ p1: b, p2: qEnd, cmd: cmdQ, d: `M${b[0]} ${b[1]}${cmdQ}`, s0: s, s1: s + arcLen });
        s += arcLen;
      } else {
        vertS[seg + 1] = s;
      }
    }
    vertS[m] = s;
    return { dFull, pieces, vertS, totalLen: s };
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
    const { thin = false, animated = true, speed = 52, marker = true, dim = false, kind = 'water', groupId = id, exchangeIdx = null } = opts;
    recordedPolylines.push({ id, groupId, kind, pts });
    const isProgressive = !dim && fromT !== toT && pts.length >= 2;
    const geom = isProgressive ? buildRoundedPieces(pts, 8) : null;
    const d = geom ? geom.dFull : roundPath(pts);
    const ex0 = exchangeIdx ? Math.max(0, exchangeIdx[0]) : 0;
    const ex1 = exchangeIdx ? Math.min(pts.length - 1, exchangeIdx[1]) : pts.length - 1;
    const sStart = geom ? geom.vertS[ex0] : 0;
    const sEnd = geom ? Math.max(sStart + 1e-3, geom.vertS[ex1]) : 1;
    const t0Attr = geom ? ` data-grad-t0="${(sStart / Math.max(1e-3, geom.totalLen)).toFixed(4)}" data-grad-t1="${(sEnd / Math.max(1e-3, geom.totalLen)).toFixed(4)}"` : '';
    const stroke = dim ? 'var(--cp-border-strong)' : (fromT === toT ? `var(--cp-${fromT})` : makeGrad(pts[0], pts.at(-1), fromT, toT));
    const anim = (animated && !dim)
      ? ` data-flow-path="1" data-edge-id="${esc(id)}" data-edge-group="${esc(groupId)}" data-fluid-kind="${kind}" data-speed="${speed}" data-temp-start="${fromT}" data-temp-end="${toT}"${t0Attr}`
      : ` data-edge-id="${esc(id)}" data-edge-group="${esc(groupId)}"`;
    const mEnd = (marker && !dim) ? ` marker-end="url(#${prefix}-arr-${toT})"` : '';
    const op = dim ? '.28' : '1';
    const layerCls = (kind === 'bus' || kind === 'power') ? 'layer-elec' : 'layer-hyd';

    const renderProgressiveStrokes = (mkCorePath) => {
      const pre = geom.pieces.filter(pc => pc.s1 <= sStart + 0.05);
      const mid = geom.pieces.filter(pc => pc.s1 > sStart + 0.05 && pc.s0 < sEnd - 0.05);
      const post = geom.pieces.filter(pc => pc.s0 >= sEnd - 0.05);
      let out = '';
      if (pre.length) {
        const dPre = `M${pre[0].p1[0]} ${pre[0].p1[1]}${pre.map(p => p.cmd).join('')}`;
        out += mkCorePath(dPre, `var(--cp-${fromT})`, '');
      }
      mid.forEach((pc, idx) => {
        const u0 = (pc.s0 - sStart) / (sEnd - sStart);
        const u1 = (pc.s1 - sStart) / (sEnd - sStart);
        const st = makeStopGrad(pc.p1, pc.p2, mixToneCss(fromT, toT, u0), mixToneCss(fromT, toT, u1));
        const isFinal = post.length === 0 && idx === mid.length - 1;
        out += mkCorePath(pc.d, st, isFinal ? mEnd : '');
      });
      if (post.length) {
        const dPost = `M${post[0].p1[0]} ${post[0].p1[1]}${post.map(p => p.cmd).join('')}`;
        out += mkCorePath(dPost, `var(--cp-${toT})`, mEnd);
      }
      return out;
    };

    if (kind === 'bus' || kind === 'power') {
      const dash = kind === 'bus' ? ' stroke-dasharray="6 4"' : '';
      return `<g class="${layerCls}" opacity="${op}"><path d="${d}" fill="none" stroke="${stroke}" stroke-width="${thin ? 2.2 : 2.8}" stroke-linecap="round" stroke-linejoin="round"${dash}${anim}${mEnd}/></g>`;
    }
    if (kind === 'air') {
      if (isProgressive) {
        const sw = thin ? 2.8 : 3.4;
        const core = renderProgressiveStrokes((segD, segStroke, segMarker) =>
          `<path d="${segD}" fill="none" stroke="${segStroke}" stroke-width="${sw}" stroke-dasharray="9 5" stroke-linecap="round" stroke-linejoin="round"${segMarker}/>`
        );
        return `<g class="${layerCls}" opacity="${op}"><path d="${d}" fill="none" stroke="var(--cp-border-strong)" stroke-width="${thin ? 9.5 : 12}" stroke-linecap="round" stroke-linejoin="round" opacity=".28"/><path d="${d}" fill="none" stroke="var(--cp-surface)" stroke-width="${thin ? 6.2 : 8}" stroke-linecap="round" stroke-linejoin="round" opacity=".82"/><path d="${d}" fill="none" stroke="var(--cp-${fromT})" stroke-width="1.6" stroke-opacity=".02"${anim}/>${core}</g>`;
      }
      return `<g class="${layerCls}" opacity="${op}"><path d="${d}" fill="none" stroke="var(--cp-border-strong)" stroke-width="${thin ? 9.5 : 12}" stroke-linecap="round" stroke-linejoin="round" opacity=".28"/><path d="${d}" fill="none" stroke="var(--cp-surface)" stroke-width="${thin ? 6.2 : 8}" stroke-linecap="round" stroke-linejoin="round" opacity=".82"/><path d="${d}" fill="none" stroke="${stroke}" stroke-width="${thin ? 2.8 : 3.4}" stroke-dasharray="9 5" stroke-linecap="round"${anim}${mEnd}/></g>`;
    }
    if (kind === 'condensate') {
      return `<g class="${layerCls}" opacity="${op}"><path d="${d}" fill="none" stroke="var(--cp-border-strong)" stroke-width="4.6" stroke-linecap="round" opacity=".4"/><path d="${d}" fill="none" stroke="var(--cp-link)" stroke-width="2.3" stroke-dasharray="3 6" stroke-linecap="round"${anim}${mEnd}/></g>`;
    }
    const cls = thin ? ' thin' : '';
    if (isProgressive) {
      const core = renderProgressiveStrokes((segD, segStroke, segMarker) =>
        `<path d="${segD}" class="pipe-core${cls}" style="stroke:${segStroke}"${segMarker}/>`
      );
      return `<g class="${layerCls}" opacity="${op}"><path d="${d}" class="pipe-casing${cls}"/><path d="${d}" fill="none" stroke="var(--cp-${fromT})" stroke-width="2" stroke-linecap="round"${anim}/>${core}<path d="${d}" class="pipe-sheen"/></g>`;
    }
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
      `<defs>${defs.join('')}</defs><g>${zones}</g><g>${pipes}${dots}</g><g class="flow-layer" aria-hidden="true"></g><g>${nodes}</g>${extra}</svg>`;
  };

  // Delega immediata per tutte le 8 viste dedicate dei singoli locali (Livello 2 · Zoom Semantico sui Locali)
  if (stepKey.startsWith('loc_') && !single) {
    const roomSvg = renderRoomView(stepKey, {
      single: profile === 'single-room', season, isWinter, isSummer, isPeak, supT, retT,
      esc, line, makeGrad, jDot, pill, ctaBtn, wrapNode, wrapDrill, rotor, finalizeSvg
    });
    if (roomSvg) return roomSvg;
  }

  // ============================================================================
  // 1) "insieme" — LIVELLO 0 (HOME PAGE): VISTA D'INSIEME A BLOCCHI CLICCABILI
  // ============================================================================
  if (stepKey === 'insieme' && !single) {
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
    pipes += line('ov-cond-up2', [[134, 302], [134, 268]], priT, priT, { thin: true, marker: true });

    // Collegamenti tra i 5 blocchi (100% privi di incroci!)
    pipes += line('ov-pri-in', [[224, 224], [304, 224]], priT, priT, { marker: true });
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
      `<text class="svg-label svg-title" x="486" y="272" font-size="13" text-anchor="middle">2. La SAUTER a due vie dosa la primaria</text>` +
      `<text class="svg-label svg-sub" x="486" y="294" font-size="11.2" text-anchor="middle">Il ritorno pannelli raggiunge la primaria in M</text>` +
      `<text class="svg-label svg-temp" x="486" y="318" font-size="11.8" text-anchor="middle">${isWinter ? '43 °C + ritorno 31 °C → Mandata 38,6 °C' : '14 °C + ritorno 22 °C → Mandata 19,0 °C'}</text>` +
      `${rotor(362, 356, 16, 1.8)}` +
      `<text class="svg-label svg-sub" x="504" y="360" font-size="11" text-anchor="middle">Taco ES2 → mandata miscelata ai pannelli</text>` +
      `<rect class="machine-sub" x="326" y="406" width="320" height="122" rx="11"/>` +
      `<text class="svg-label svg-title" x="486" y="434" font-size="13" text-anchor="middle">3. Ritorno Unico · Contatore Apator ELF 2</text>` +
      `<text class="svg-label svg-sub" x="486" y="456" font-size="11.2" text-anchor="middle">Misura il ritorno verso il condominio</text>` +
      `<text class="svg-label svg-sub" x="486" y="475" font-size="11.2" text-anchor="middle">dopo la confluenza dei rami in H4</text>` +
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

    return finalizeSvg(W, H, 'insieme', season, zones, pipes, nodes, dots);
  }

  // ============================================================================
  // 2) "cavedio" — LIVELLO 1: VISTA DEDICATA CAVEDIO TECNICO E RIMESCOLAMENTO
  // ============================================================================
  if (stepKey === 'cavedio' && !single) {
    const W = 1520, H = 880;
    let zones = '', pipes = '', nodes = '', dots = '';

    // Schema funzionale del modulo fotografato, non rilievo sotto la coibentazione.
    zones += `<rect x="48" y="34" width="1124" height="696" rx="18" fill="var(--cp-surface-soft)" stroke="var(--cp-border-strong)" stroke-width="2.4"/>`;
    // Targhetta blu/bianca ULTERIA in alto a sinistra + guide asolate montanti
    zones += `<rect x="76" y="48" width="132" height="30" rx="5" fill="var(--cp-surface)" stroke="var(--cp-link)" stroke-width="1.8"/>`;
    zones += `<text class="svg-label svg-title" x="142" y="68" font-size="13" style="fill:var(--cp-link)" text-anchor="middle">ULTERIA · 13.2</text>`;
    zones += `<text class="zone-caption" x="228" y="68">Modulo fotografato · schema dei flussi</text>`;
    zones += `<text class="svg-label svg-sub" x="228" y="88" font-size="11.5">Il ponte orizzontale si innesta sotto l’attuatore, dopo un tratto verticale. Sotto l’innesto scende la linea della Taco.</text>`;
    zones += `<text class="svg-label svg-sub" x="228" y="105" font-size="11.5">③ si divide in R: davanti torna a M; dietro si unisce a ④ in H4 e prosegue verso ELF 2.</text>`;

    zones += `<text class="svg-label svg-title" x="577" y="394" font-size="12" text-anchor="middle">M · Raccordo di miscelazione</text>`;
    zones += `<text class="svg-label svg-sub" x="578" y="426" font-size="11" text-anchor="middle">← ricircolo dal ③</text>`;

    // Il ramo diretto TECH si stacca prima del dosaggio della primaria.
    pipes += line('cav-pri-in', [[1208, 126], [456, 126]], priT, priT, { groupId: 'cav-pri', marker: true });
    pipes += line('cav-pri-deum', [[456, 126], [188, 126], [188, 354]], 'link', 'link', { groupId: 'cav-pri', dim: isWinter, marker: isSummer });
    pipes += line('cav-deum-out', [[188, 466], [188, 744]], 'link', 'link', { dim: isWinter, marker: isSummer });
    pipes += line('cav-pri-sauter', [[456, 126], [456, 246]], priT, priT, { groupId: 'cav-pri', marker: true });
    dots += jDot(456, 126, priT);

    const mixPoint = [456, 404], returnTee = [716, 552], returnJoin = [948, 552];
    pipes += line('cav-sauter-mix', [[456, 368], mixPoint], priT, priT, { marker: true });
    pipes += line('cav-mix-taco', [mixPoint, [456, 444]], supT, supT, { marker: true });
    pipes += line('cav-taco-out', [[456, 598], [456, 744]], supT, supT, { marker: true });

    pipes += line('cav-ret-pan-up', [[716, 744], returnTee], retT, retT, { groupId: 'cav-ret', marker: true });
    pipes += line('cav-rear-branch', [returnTee, returnJoin], retT, retT, { groupId: 'cav-ret', marker: true });
    pipes += line('cav-remix', [returnTee, [716, 404], mixPoint], retT, retT, { groupId: 'cav-ret', thin: true, speed: 36, marker: true });
    pipes += line('cav-ret-pan-net', [returnJoin, [948, 392]], retT, retT, { groupId: 'cav-ret', marker: true });
    dots += jDot(...returnTee, retT) + jDot(...mixPoint, supT);

    pipes += line('cav-ret-deum-up', [[948, 744], returnJoin], 'warning', 'warning', { groupId: 'cav-ret', thin: true, dim: isWinter, marker: isSummer });
    dots += jDot(...returnJoin, retT);
    zones += `<text class="svg-label svg-sub" x="735" y="540">R → H4 · ramo posteriore</text>`;
    pipes += line('cav-elf-in', [[948, 392], [992, 392]], retT, retT, { groupId: 'cav-ret', marker: true });
    pipes += line('cav-elf-out', [[1152, 392], [1208, 392]], retT, retT, { marker: true });
    dots += jDot(948, 392, retT);

    // Sonda temperatura primaria Pt500 da mandata ingresso a calcolatore Apator ELF 2
    pipes += line('cav-pt500', [[1072, 126], [1072, 338]], 'warning', 'warning', { kind: 'bus', thin: true, marker: true });
    dots += jDot(1072, 126, 'warning', true);

    // Camera elettrica interna (x=280..360) per i comandi degli attuatori.
    pipes += line('cav-el-bus', [[316, 228], [316, 668]], 'accent', 'accent', { groupId: 'cav-el', kind: 'bus', thin: true, marker: false });
    pipes += line('cav-el-sauter', [[316, 308], [360, 308]], 'accent', 'accent', { groupId: 'cav-el', kind: 'bus', thin: true });
    pipes += line('cav-el-tech', [[316, 410], [280, 410]], isSummer ? 'accent' : 'border-strong', isSummer ? 'accent' : 'border-strong', { groupId: 'cav-el', kind: 'power', thin: true, animated: isSummer, dim: !isSummer });
    pipes += line('cav-el-taco', [[316, 504], [358, 504]], 'accent', 'accent', { groupId: 'cav-el', kind: 'power', thin: true });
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
    pipes += line('cav-cond-loop2', [[1346, 216], [1346, 174]], priT, priT, { thin: true, marker: true });
    [[priT, 'Primaria dosata'], [retT, 'Ritorno comune'], [supT, 'Mandata miscelata']].forEach(([tone, label], i) => {
      const y = 468 + 24 * i;
      zones += `<path d="M1230 ${y}h36" style="stroke:var(--cp-${tone})" stroke-width="5"/><text class="svg-label svg-sub" x="1278" y="${y + 4}" font-size="12">${label}</text>`;
    });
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
      `<text class="svg-label svg-sub" x="188" y="401" font-size="10.6" text-anchor="middle">Primaria diretta ai deumidificatori</text>` +
      `<text class="svg-label svg-temp" x="188" y="422" font-size="11" text-anchor="middle">${isSummer ? 'P13·OUT2 → APERTA (~14 °C)' : 'CHIUSA (Inverno)'}</text>` +
      pill(188, 448, '⚙ Entra nello spaccato', 10.2)
    );

    nodes += wrapNode('valvola_sauter', isWinter ? 0 : 1, 'SAUTER MOD', 'Valvola a due vie sotto l’attuatore SAUTER',
      `<rect class="machine-card" x="360" y="246" width="192" height="122" rx="14"/>` +
      `<text class="svg-label svg-title" x="456" y="274" font-size="13.8" text-anchor="middle">SAUTER · due vie</text>` +
      `<text class="svg-label svg-sub" x="456" y="294" font-size="10.6" text-anchor="middle">Dosa soltanto la portata primaria</text>` +
      `<text class="svg-label svg-temp" x="456" y="316" font-size="11.2" text-anchor="middle">↓ Al raccordo esterno</text>` +
      pill(456, 346, '⚙ Entra nello spaccato', 10.2)
    );

    nodes += wrapNode('pompa_taco', 0, 'TACO MOD', 'Circolatore Taco ES2 sulla mandata miscelata ai pannelli',
      `<rect class="machine-card" x="358" y="444" width="196" height="154" rx="14"/>` +
      `${rotor(394, 496, 19, 1.9)}` +
      `<text class="svg-label svg-title" x="476" y="478" font-size="13.8" text-anchor="middle">Pompa Taco ES2</text>` +
      `<text class="svg-label svg-temp" x="476" y="499" font-size="10.8" text-anchor="middle">P13·OUT1 (ritardo 60 s)</text>` +
      `<text class="svg-label svg-sub" x="476" y="518" font-size="10.2" text-anchor="middle">Mandata ai pannelli P13+P14</text>` +
      `<text class="svg-label svg-temp" x="456" y="576" font-size="11" style="fill:var(--cp-${supT})" text-anchor="middle">Miscelata · ${isWinter ? '38,6 °C' : '19,0 °C'}</text>`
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
  // Helper condiviso per le viste concettuali di Piano 13 e Piano 14:
  // Apparati tecnici separati a sinistra (Acqua + Controllo) e destra (Aria + Deumidificatori),
  // con flussi concettuali chiusi e tubi/canali sempre disegnati nitidamente sopra le 3 stanze centrali!
  const renderConceptualFloor = cfg => {
    const W = 1620, H = 900;
    let zones = '', pipes = '', nodes = '', dots = '';

    // 3 contenitori di colonna + le 3 stanze cliccabili nello strato di fondo (zones), COSÌ I TUBI CI PASSANO VISIBILMENTE SOPRA!
    zones += `<rect class="zone-box" x="24" y="36" width="420" height="824" rx="18"/>`;
    zones += `<text class="zone-caption" x="234" y="62" text-anchor="middle">${esc(cfg.leftCaption)}</text>`;

    zones += `<rect class="zone-box" x="520" y="36" width="580" height="824" rx="18"/>`;
    zones += `<text class="zone-caption" x="810" y="62" text-anchor="middle">${esc(cfg.centerCaption)}</text>`;

    zones += `<rect class="zone-box" x="1176" y="36" width="420" height="824" rx="18"/>`;
    zones += `<text class="zone-caption" x="1386" y="62" text-anchor="middle">${esc(cfg.rightCaption)}</text>`;

    cfg.rooms.forEach((rm, idx) => {
      const ry = 80 + idx * 260; // 80, 340, 600 (h=232)
      const isOff = rm.active === false;
      zones += wrapDrill(rm.stepId, rm.tags, `Apri vista dedicata di ${rm.title}`,
        `<g opacity="${isOff ? '.72' : '1'}"><rect class="arch-room" x="536" y="${ry}" width="548" height="232" rx="14"/>` +
        `<rect x="552" y="${ry + 74}" width="328" height="142" rx="10" fill="var(--cp-surface-soft)" stroke="var(--cp-border)" stroke-width="1.2"/>` +
        `<text class="svg-label svg-title" x="558" y="${ry + 30}" font-size="14.2">${esc(rm.title)}</text>` +
        `<text class="svg-label svg-sub" x="558" y="${ry + 50}" font-size="10.6">${esc(rm.sub)}</text></g>`
      );
      nodes += wrapDrill(rm.stepId, rm.tags, `Apri dettaglio ${rm.title}`,
        ctaBtn(994, ry + 32, '🔍 Dettaglio ▸', 142, 26, 10.8)
      );
    });

    // ---- COLONNA SINISTRA: DORSALE CAVEDIO + COLLETTORE RBM + PLC + SONDE ----
    nodes += wrapDrill('cavedio', 'MOD SAUTER TACO', 'Torna al Cavedio Tecnico 13.2',
      `<rect class="drill-frame" x="44" y="80" width="380" height="102" rx="13"/>` +
      `<text class="svg-label svg-title" x="234" y="106" font-size="13.2" text-anchor="middle">${esc(cfg.radRiserTitle)}</text>` +
      `<text class="svg-label svg-temp" x="234" y="128" font-size="11" text-anchor="middle">Da Taco ${isWinter ? '38,6 °C · ritorno al modulo ~31 °C' : '19,0 °C · ritorno al modulo ~22 °C'}</text>` +
      pill(234, 158, '◀ Apri Cavedio Tecnico', 9.8)
    );
    pipes += line(`${cfg.id}-pri-sup`, [[168, 182], [168, 232]], supT, supT, { marker: true });
    pipes += line(`${cfg.id}-pri-ret`, [[300, 232], [300, 182]], retT, retT, { marker: true });

    // Collettore RBM (separato a parte, con barre rossa/blu visibili)
    nodes += wrapNode('collettore_rbm', isWinter ? 0 : 1, cfg.colTag, cfg.colTitle,
      `<rect class="machine-card" x="44" y="232" width="380" height="280" rx="14"/>` +
      `<text class="svg-label svg-title" x="234" y="260" font-size="13.6" text-anchor="middle">${esc(cfg.colTitle)}</text>` +
      `<text class="svg-label svg-sub" x="234" y="280" font-size="10.4" text-anchor="middle">${esc(cfg.colSub)}</text>` +
      `<rect x="68" y="306" width="332" height="58" rx="8" fill="var(--cp-surface-soft)" stroke="var(--cp-link)" stroke-width="1.6"/>` +
      `<text class="svg-label svg-temp" x="234" y="330" font-size="10.8" text-anchor="middle">Barra Ritorno (Blu) · Testine 230V NC</text>` +
      `<text class="svg-label svg-sub" x="234" y="350" font-size="10" text-anchor="middle">${esc(cfg.headsTxt)}</text>` +
      `<rect x="68" y="382" width="332" height="58" rx="8" fill="var(--cp-surface-soft)" stroke="var(--cp-danger)" stroke-width="1.6"/>` +
      `<text class="svg-label svg-temp" x="234" y="406" font-size="10.8" text-anchor="middle">Barra Mandata (Rossa) · Flussimetri</text>` +
      `<text class="svg-label svg-sub" x="234" y="426" font-size="10" text-anchor="middle">Ripartisce la portata sui circuiti chiusi delle stanze</text>` +
      pill(234, 482, '⚙ Entra nello Spaccato Collettore RBM', 10)
    );

    nodes += wrapNode('plc_evco', cfg.plcMode, cfg.plcTag, cfg.plcTitle,
      `<rect class="machine-card" x="44" y="556" width="380" height="148" rx="14"/>` +
      `<rect x="64" y="572" width="340" height="38" rx="6" fill="var(--cp-text)"/>` +
      `<text x="234" y="596" font-family="Segoe UI,sans-serif" font-size="13" font-weight="800" fill="var(--cp-bg)" text-anchor="middle">${esc(cfg.plcTitle)}</text>` +
      `<text class="svg-label svg-temp" x="234" y="632" font-size="10.4" text-anchor="middle">${esc(cfg.plcRelays)}</text>` +
      `<text class="svg-label svg-sub" x="234" y="652" font-size="10" text-anchor="middle">${esc(cfg.plcNote)}</text>` +
      pill(234, 682, '⚙ Spaccato PLC EVCO', 9.8)
    );
    pipes += line(`${cfg.id}-plc-col`, [[234, 556], [234, 512]], 'accent', 'accent', { kind: 'power', thin: true, marker: true });

    nodes += wrapNode('pannello_epj_sonde', cfg.sensorMode, 'EPJ SND', cfg.sensorTitle,
      `<rect class="machine-card" x="44" y="730" width="380" height="108" rx="13"/>` +
      `<text class="svg-label svg-title" x="234" y="756" font-size="12.8" text-anchor="middle">${esc(cfg.sensorTitle)}</text>` +
      `<text class="svg-label svg-sub" x="234" y="776" font-size="10.2" text-anchor="middle">${esc(cfg.sensorSub)}</text>` +
      pill(234, 810, '⚙ Spaccato Display EPJ & Sonde 503', 9.6)
    );
    pipes += line(`${cfg.id}-epj-plc`, [[234, 730], [234, 704]], 'accent', 'accent', { kind: 'bus', thin: true, marker: true });

    // ---- 3 ANELLI D'ACQUA CHIUSI CON TRANSIZIONE TERMICA PROGRESSIVA NELLA SERPENTINA (0.00 INCROCI!) ----
    // Stanza 1 (y=80..312): Mandata (supT) entra in soletta a x=568, scambia calore progressivamente lungo tutta la serpentina fino a (864,284) e rientra sul Ritorno (retT) del Collettore
    pipes += line(`${cfg.id}-r1-loop`, [
      [424, 272], [488, 272], [488, 204], [568, 204],
      [842, 204], [842, 232], [574, 232], [574, 260], [842, 260], [842, 284], [864, 284],
      [864, 174], [462, 174], [462, 250], [424, 250]
    ], supT, retT, { groupId: `${cfg.id}-w1`, thin: true, marker: true, exchangeIdx: [3, 10] });

    // Stanza 2 (y=340..572): Mandata dritta a y=462, cambio di colore progressivo lungo la serpentina, Ritorno dritto a y=432 -> Collettore
    pipes += line(`${cfg.id}-r2-loop`, [
      [424, 462], [568, 462],
      [842, 462], [842, 490], [574, 490], [574, 518], [842, 518], [842, 544], [864, 544],
      [864, 432], [424, 432]
    ], supT, retT, { groupId: `${cfg.id}-w2`, thin: true, marker: true, exchangeIdx: [1, 8] });

    // Stanza 3 Bagno (y=600..832): attivo con transizione progressiva in inverno, spento e grigio in estate!
    pipes += line(`${cfg.id}-r3-loop`, [
      [424, 480], [488, 480], [488, 696], [568, 696],
      [842, 696], [842, 734], [574, 734], [574, 772], [842, 772], [842, 804],
      [462, 804], [462, 500], [424, 500]
    ], supT, retT, { groupId: `${cfg.id}-w3`, thin: true, animated: isWinter, dim: !isWinter, marker: isWinter, exchangeIdx: [3, 9] });

    // Schede bocchette aria / sifone sul lato destro interno delle 3 stanze
    cfg.rooms.forEach((rm, idx) => {
      const ry = 80 + idx * 260;
      if (idx < 2) {
        nodes += wrapNode('deumidificatore_rnw', isPeak ? 1 : 0, cfg.rnwTag, `Bocchette aria ${rm.title}`,
          `<rect class="machine-sub" x="898" y="${ry + 92}" width="170" height="114" rx="10"/>` +
          `<text class="svg-label svg-title" x="983" y="${ry + 118}" font-size="11.6" text-anchor="middle">${esc(rm.airTitle)}</text>` +
          `<text class="svg-label svg-temp" x="983" y="${ry + 140}" font-size="10" text-anchor="middle">${isWinter ? 'Ricircolo fermo' : (isPeak ? 'Aria fresca ~16–19°' : 'Aria secca neutra')}</text>` +
          `<text class="svg-label svg-sub" x="983" y="${ry + 162}" font-size="9.6" text-anchor="middle">Mandata + Ripresa</text>` +
          pill(983, ry + 186, esc(rm.probeBadge), 9)
        );
      } else {
        nodes += wrapNode('deumidificatore_rnw', isPeak ? 1 : 0, 'PP32', `Scarico condensa sifonato in ${rm.title}`,
          `<rect class="machine-sub" x="898" y="${ry + 92}" width="170" height="114" rx="10"/>` +
          `<text class="svg-label svg-title" x="983" y="${ry + 116}" font-size="11.4" text-anchor="middle">💧 Sifone PP32</text>` +
          `<text class="svg-label svg-sub" x="983" y="${ry + 136}" font-size="9.6" text-anchor="middle">Riceve condensa RNW</text>` +
          `<text class="svg-label svg-sub" x="983" y="${ry + 156}" font-size="9.4" text-anchor="middle">⊘ Aria bagno → VMC R80</text>` +
          pill(983, ry + 186, esc(rm.probeBadge), 9)
        );
      }
    });

    // ---- COLONNA DESTRA: DEUMIDIFICATORI E CIRCUITI ARIA CHIUSI ----
    cfg.buildRightColumn({
      isWinter, isSummer, isPeak, esc, line, jDot, pill, wrapNode, wrapDrill, rotor,
      addPipes: s => { pipes += s; },
      addNodes: s => { nodes += s; },
      addDots: s => { dots += s; }
    });

    return finalizeSvg(W, H, stepKey, season, zones, pipes, nodes, dots);
  };

  if (single) {
    return renderSingleView(stepKey, {
      season, isWinter, isSummer, isPeak, priT, supT, retT, withPower,
      esc, line, makeGrad, jDot, pill, ctaBtn, wrapNode, wrapDrill, rotor, finalizeSvg, renderConceptualFloor,
      base: key => renderApartmentMap(key, season, prefix, p14Labels, withPower, 'single-room')
    });
  }

  if (stepKey === 'piano13') {
    return renderConceptualFloor({
      id: 'p13',
      leftCaption: '1 · Acqua Radiante e Controllo P13 (a parte)',
      centerCaption: '2 · Flussi Concettuali nei 3 Locali del Piano 13',
      rightCaption: '3 · Aria e Deumidificazione P13 (a parte)',
      radRiserTitle: '⇄ Dorsale Pannelli da/verso Cavedio (20×15)',
      colTag: 'COL13',
      colTitle: 'Collettore RBM 7 Vie · Piano 13',
      colSub: '4×Sala (OUT 8) · 1×Bagno 1 (OUT 9) · 2×Camera 1 (OUT 11)',
      headsTxt: 'Etichette testine: S · S · S · S · B1 · C1 · C1',
      plcMode: 0, plcTag: 'PLC13 QE-A',
      plcTitle: 'PLC P13 (43 I/O «DOMO») + Quadro QE-A',
      plcRelays: 'OUT 8 Sala · OUT 9 Bagno 1 · OUT 11 Cam 1 · OUT 3/10 RNW',
      plcNote: 'Governa anche Pompa Taco (OUT 1) e Valvola TECH (OUT 2)',
      sensorMode: 0,
      sensorTitle: 'Display EPJgraph (Sala) + 2 Sonde 503',
      sensorSub: 'EPJ su CANbus · Cam 1 (MB#1) e Bagno 1 (MB#2) su RS-485',
      rnwTag: 'RNW13',
      rooms: [
        { stepId: 'loc_sala', tags: 'Z13 EPJ', title: '🛋 SALA e CUCINA (4 anelli «S» · OUT 8)', sub: 'Attiva Inv. 21,5 °C / Est. 23,5 °C · Misura da Display EPJgraph', airTitle: 'Bocchette M220 + M170', probeBadge: 'Sonda: EPJ CAN', active: true },
        { stepId: 'loc_camera1', tags: 'Z13 SND', title: '🛏 CAMERA 1 (2 anelli «C1» · OUT 11)', sub: 'Attiva Inv. 21,5 °C / Est. 25,0 °C · Gruppo Notte', airTitle: 'Bocchetta M160', probeBadge: 'Sonda 503 · MB#1', active: true },
        { stepId: 'loc_bagno1', tags: 'Z13 SND PP32', title: '🚿 BAGNO 1 (1 anello «B1» · OUT 9)', sub: isWinter ? 'Inverno ATTIVO (21,5 °C) + IRSAP elettrico' : '⊘ Pavimento ESCLUSO IN ESTATE («Attiva in Estate = No»)', airTitle: '', probeBadge: 'Sonda 503 · MB#2', active: isWinter }
      ],
      buildRightColumn: h => {
        const airCol = isPeak ? 'link' : 'success';
        h.addNodes(wrapDrill('cavedio', 'MOD TECH', 'Linea acqua fredda diretta dal Cavedio Tecnico',
          `<rect class="drill-frame" x="1196" y="80" width="380" height="102" rx="13"/>` +
          `<text class="svg-label svg-title" x="1386" y="106" font-size="13.2" text-anchor="middle">⇄ Acqua Fredda Cavedio (20×15)</text>` +
          `<text class="svg-label svg-temp" x="1386" y="128" font-size="11" text-anchor="middle">${isWinter ? 'Valvola TECH Chiusa (0 L/h)' : 'Mandata ~14,0 °C · Ritorno ~18,5 °C'}</text>` +
          h.pill(1386, 158, '◀ Apri Cavedio Tecnico', 9.8)
        ));
        h.addPipes(h.line('p13-cw-sup', [[1320, 182], [1320, 232]], 'link', 'link', { dim: isWinter, marker: isSummer }));
        h.addPipes(h.line('p13-cw-ret', [[1452, 232], [1452, 182]], 'warning', 'warning', { dim: isWinter, marker: isSummer }));

        h.addNodes(wrapNode('deumidificatore_rnw', isPeak ? 1 : 0, 'RNW13', 'Deumidificatore RDZ RNW 411 (#1 Piano 13)',
          `<rect class="machine-card" x="1196" y="232" width="380" height="280" rx="14"/>` +
          `<text class="svg-label svg-title" x="1386" y="262" font-size="13.6" text-anchor="middle">Deumidificatore RDZ RNW 411 (#1 P13)</text>` +
          `<text class="svg-label svg-sub" x="1386" y="284" font-size="10.4" text-anchor="middle">Soglia UR > 59% (OUT 3) · Integraz. T > 27 °C (OUT 10)</text>` +
          `<rect class="machine-sub" x="1220" y="308" width="144" height="118" rx="9"/>` +
          `<text class="svg-label svg-temp" x="1292" y="346" font-size="11" text-anchor="middle">${isWinter ? 'SPENTO' : 'Batteria ~14 °C'}</text>` +
          `<text class="svg-label svg-sub" x="1292" y="368" font-size="9.8" text-anchor="middle">+ Circuito R134a</text>` +
          `<text class="svg-label svg-sub" x="1292" y="390" font-size="9.8" text-anchor="middle">Ripresa R 300 m³/h</text>` +
          `${h.rotor(1424, 366, 24, isSummer ? (isPeak ? 2.6 : 1.7) : 0)}` +
          `<text class="svg-label svg-temp" x="1512" y="362" font-size="10.8" text-anchor="middle">${isWinter ? '0 m³/h' : (isPeak ? '300 m³/h' : '200 m³/h')}</text>` +
          `<text class="svg-label svg-sub" x="1512" y="382" font-size="9.6" text-anchor="middle">${isPeak ? 'Integraz.' : 'Isoterm.'}</text>` +
          h.pill(1386, 476, '⚙ Entra nello Spaccato RNW 411', 10)
        ));

        // Circuito chiuso Aria Sala (Mandata y=202, Ripresa y=252)
        h.addPipes(h.line('p13-air-s-sup', [[1196, 252], [1158, 252], [1158, 202], [1068, 202]], airCol, airCol, { kind: 'air', thin: true, dim: isWinter, marker: isSummer }));
        h.addPipes(h.line('p13-air-s-ret', [[1068, 254], [1130, 254], [1130, 278], [1196, 278]], 'warning', 'warning', { kind: 'air', thin: true, dim: isWinter, marker: isSummer }));

        // Circuito chiuso Aria Camera 1 (Mandata y=458, Ripresa y=490)
        h.addPipes(h.line('p13-air-c-sup', [[1196, 458], [1068, 458]], airCol, airCol, { kind: 'air', thin: true, dim: isWinter, marker: isSummer }));
        h.addPipes(h.line('p13-air-c-ret', [[1068, 492], [1196, 492]], 'warning', 'warning', { kind: 'air', thin: true, dim: isWinter, marker: isSummer }));

        // Scarico condensa PP32 nel sifone del Bagno 1
        h.addPipes(h.line('p13-pp32', [[1196, 506], [1142, 506], [1142, 748], [1068, 748]], 'link', 'link', { kind: 'condensate', dim: isWinter, marker: isSummer }));

        h.addNodes(wrapNode('scheda_rdz', isPeak ? 1 : 0, 'RDZ', 'Scheda a bordo macchina RDZ 0701448',
          `<rect class="machine-card" x="1196" y="556" width="380" height="148" rx="14"/>` +
          `<text class="svg-label svg-title" x="1386" y="588" font-size="13.4" text-anchor="middle">Scheda Bordo Macchina RDZ 0701448</text>` +
          `<text class="svg-label svg-temp" x="1386" y="612" font-size="10.6" text-anchor="middle">Consensi PLC P13: OUT 3 (Deum) · OUT 10 (Integraz.)</text>` +
          `<text class="svg-label svg-sub" x="1386" y="634" font-size="10.2" text-anchor="middle">Avvia il compressore solo se acqua ≤ 23 °C e HP OK</text>` +
          h.pill(1386, 676, '⚙ Spaccato Scheda RDZ', 9.8)
        ));
        h.addPipes(h.line('p13-rdz-pwr', [[1386, 556], [1386, 512]], isSummer ? 'danger' : 'border-strong', isSummer ? 'danger' : 'border-strong', { kind: 'power', thin: true, animated: isSummer, dim: !isSummer }));
        h.addPipes(h.line('p13-plc-rdz', [[424, 668], [442, 668], [442, 878], [1586, 878], [1586, 630], [1576, 630]], isSummer ? 'accent' : 'border-strong', isSummer ? 'accent' : 'border-strong', { kind: 'bus', thin: true, animated: isSummer, dim: !isSummer, marker: isSummer }));

        h.addNodes(wrapDrill('loc_disimpegno_p13', 'COL13 RNW13', 'Apri vista dettagliata apparati P13 (Collettore 7 vie + RNW)',
          `<rect class="drill-frame" x="1196" y="730" width="380" height="108" rx="13"/>` +
          `<text class="svg-label svg-title" x="1386" y="758" font-size="12.8" text-anchor="middle">🔍 Vista Dettagliata Apparati P13</text>` +
          `<text class="svg-label svg-sub" x="1386" y="780" font-size="10.2" text-anchor="middle">Cassetta RBM 7 vie + Botola RNW 411 viste da vicino</text>` +
          h.pill(1386, 810, 'Apri Dettaglio Apparati P13 ▸', 9.8)
        ));
      }
    });
  }

  if (stepKey === 'piano14') {
    return renderConceptualFloor({
      id: 'p14',
      leftCaption: '1 · Acqua Radiante e Controllo P14 (a parte)',
      centerCaption: '2 · Flussi Concettuali nei 3 Locali del Piano 14',
      rightCaption: '3 · 2 × Deumidificatori in Cascata P14 (a parte)',
      radRiserTitle: '⇄ Montanti Pannelli da/verso Cavedio (32×20)',
      colTag: 'COL14',
      colTitle: 'Collettore RBM 5 Vie «14.2» · Piano 14',
      colSub: '2×Studio (OUT 4) · 1×Bagno 2 (OUT 5) · 2×Camera 3 (OUT 6)',
      headsTxt: 'Ingressi principali da destra · 5 testine 230V NC',
      plcMode: 1, plcTag: 'PLC14',
      plcTitle: 'PLC P14 · EVCO Basic (28 I/O)',
      plcRelays: 'OUT 4 Studio · OUT 5 Bagno 2 · OUT 6 Cam 3 · OUT 1,3 / 8,9 RNW',
      plcNote: 'Collegato via CANbus al Display unico EPJgraph in Sala',
      sensorMode: 1,
      sensorTitle: 'Rete CANbus Sala ↔ P14 + 3 Sonde 503',
      sensorSub: 'Studio (MB#1) · Bagno 2 (MB#2) · Camera 3 (MB#3) su RS-485',
      rnwTag: 'RNW14-1 RNW14-2',
      rooms: [
        { stepId: 'loc_studio', tags: 'Z14 SND', title: '💻 STUDIO / SOPPALCO (2 anelli · OUT 4)', sub: 'Attivo Inv. 21,5 °C / Est. 23,0 °C (compensa aria calda dal P13)', airTitle: '2 × Bocchette M170', probeBadge: 'Sonda 503 · MB#1', active: true },
        { stepId: 'loc_camera3', tags: 'Z14 SND', title: '🛏 CAMERA 3 / «CAM 2» (anelli OUT 6)', sub: 'Attiva Inv. 21,5 °C / Est. 25,0 °C · Camera Matrimoniale', airTitle: 'Bocchetta M170', probeBadge: 'Sonda 503 · MB#3', active: true },
        { stepId: 'loc_bagno2', tags: 'Z14 SND PP32', title: '🚿 BAGNO 2 (1 anello · OUT 5)', sub: isWinter ? 'Inverno ATTIVO (21,5 °C) + IRSAP elettrico' : '⊘ Pavimento ESCLUSO IN ESTATE («Attiva in Estate = No»)', airTitle: '', probeBadge: 'Sonda 503 · MB#2', active: isWinter }
      ],
      buildRightColumn: h => {
        const airCol = isPeak ? 'link' : 'success';
        h.addNodes(wrapDrill('cavedio', 'MOD TECH', 'Montante acqua fredda 26x20 dal Cavedio Tecnico',
          `<rect class="drill-frame" x="1196" y="80" width="376" height="96" rx="13"/>` +
          `<text class="svg-label svg-title" x="1384" y="106" font-size="13" text-anchor="middle">⇄ Montanti Acqua Fredda (26×20)</text>` +
          `<text class="svg-label svg-temp" x="1384" y="126" font-size="10.8" text-anchor="middle">${isWinter ? 'Valvola TECH Chiusa (0 L/h)' : 'Mandata ~14,0 °C · Ritorno ~18,5 °C'}</text>` +
          h.pill(1384, 152, '◀ Apri Cavedio Tecnico', 9.6)
        ));

        // Circuito acqua chiuso su RNW 1 (diretto) + RNW 2 (archi concentrici a destra x=1590 / x=1606: 0 incroci!)
        h.addPipes(h.line('p14-cw1-s', [[1320, 176], [1320, 212]], 'link', 'link', { dim: isWinter, marker: isSummer }));
        h.addPipes(h.line('p14-cw1-r', [[1448, 212], [1448, 176]], 'warning', 'warning', { dim: isWinter, marker: isSummer }));
        h.addPipes(h.line('p14-cw2-s', [[1572, 118], [1590, 118], [1590, 474], [1572, 474]], 'link', 'link', { thin: true, dim: !isPeak, animated: isPeak, marker: isPeak }));
        h.addPipes(h.line('p14-cw2-r', [[1572, 534], [1606, 534], [1606, 94], [1572, 94]], 'warning', 'warning', { thin: true, dim: !isPeak, animated: isPeak, marker: isPeak }));

        // 1° Stadio RNW 1 (> 48% UR)
        h.addNodes(wrapNode('deumidificatore_rnw', isPeak ? 1 : 0, 'RNW14-1', '1° Deumidificatore RNW 1 P14 (> 48% UR)',
          `<rect class="machine-card" x="1196" y="212" width="376" height="184" rx="14"/>` +
          `<text class="svg-label svg-title" x="1384" y="238" font-size="13.2" text-anchor="middle">1° Stadio · RNW 1 P14 (> 48% UR)</text>` +
          `<text class="svg-label svg-sub" x="1384" y="258" font-size="10.2" text-anchor="middle">Prioritario · OUT 1 Deum (48%) · OUT 3 Int (27 °C)</text>` +
          `${h.rotor(1262, 314, 21, isSummer ? (isPeak ? 2.6 : 1.8) : 0)}` +
          `<text class="svg-label svg-temp" x="1414" y="310" font-size="11.2" text-anchor="middle">${isWinter ? 'SPENTO (Inverno)' : (isPeak ? 'ATTIVO · 300 m³/h' : '1° STADIO IN MARCIA')}</text>` +
          `<text class="svg-label svg-sub" x="1414" y="330" font-size="9.8" text-anchor="middle">Parte per primo appena UR sale</text>` +
          h.pill(1384, 370, '⚙ Spaccato RNW 1', 9.6)
        ));

        // 2° Stadio RNW 2 (> 61% UR)
        h.addNodes(wrapNode('deumidificatore_rnw', isPeak ? 1 : 0, 'RNW14-2', '2° Deumidificatore RNW 2 P14 (> 61% UR)',
          `<g opacity="${isPeak ? '1' : '.72'}"><rect class="machine-card" x="1196" y="424" width="376" height="184" rx="14"/>` +
          `<text class="svg-label svg-title" x="1384" y="450" font-size="13.2" text-anchor="middle">2° Stadio · RNW 2 P14 (> 61% UR)</text>` +
          `<text class="svg-label svg-sub" x="1384" y="470" font-size="10.2" text-anchor="middle">Rinforzo · OUT 8 Deum (61%) · OUT 9 Int (29 °C)</text>` +
          `${h.rotor(1262, 526, 21, isPeak ? 2.6 : 0)}` +
          `<text class="svg-label svg-temp" x="1414" y="522" font-size="11.2" text-anchor="middle">${isPeak ? 'RINFORZO ATTIVO!' : 'IN STAND-BY (UR ≤ 61%)'}</text>` +
          `<text class="svg-label svg-sub" x="1414" y="542" font-size="9.8" text-anchor="middle">Interviene solo nei picchi afosi</text>` +
          h.pill(1384, 582, '⚙ Spaccato RNW 2', 9.6) + `</g>`
        ));

        // Aria chiusa Studio + Camera 3 + Condensa PP32 in Bagno 2 (0 incroci!)
        h.addPipes(h.line('p14-air-s-sup', [[1196, 244], [1158, 244], [1158, 202], [1068, 202]], airCol, airCol, { kind: 'air', thin: true, dim: isWinter, marker: isSummer }));
        h.addPipes(h.line('p14-air-s-ret', [[1068, 254], [1130, 254], [1130, 274], [1196, 274]], 'warning', 'warning', { kind: 'air', thin: true, dim: isWinter, marker: isSummer }));

        h.addPipes(h.line('p14-air-c-s1', [[1196, 368], [1158, 368], [1158, 458], [1068, 458]], airCol, airCol, { groupId: 'p14-air-c', kind: 'air', thin: true, dim: isWinter, marker: isSummer }));
        h.addPipes(h.line('p14-air-c-s2', [[1196, 458], [1158, 458]], airCol, airCol, { groupId: 'p14-air-c', kind: 'air', thin: true, dim: !isPeak, animated: isPeak, marker: false }));
        h.addDots(h.jDot(1158, 458, isWinter ? 'border-strong' : airCol));
        h.addPipes(h.line('p14-air-c-ret', [[1068, 496], [1196, 496]], 'warning', 'warning', { kind: 'air', thin: true, dim: isWinter, marker: isSummer }));

        h.addPipes(h.line('p14-pp32', [[1196, 582], [1142, 582], [1142, 748], [1068, 748]], 'link', 'link', { kind: 'condensate', dim: isWinter, marker: isSummer }));

        h.addNodes(wrapNode('scheda_rdz', isPeak ? 1 : 0, 'RDZ', '2 Schede RDZ 0701448 a bordo macchina P14',
          `<rect class="machine-card" x="1196" y="636" width="376" height="84" rx="12"/>` +
          `<text class="svg-label svg-title" x="1384" y="662" font-size="12.6" text-anchor="middle">2 × Schede Bordo RDZ 0701448</text>` +
          `<text class="svg-label svg-sub" x="1384" y="682" font-size="10" text-anchor="middle">Controllano NTC acqua ≤ 23 °C e pressostato HP</text>` +
          h.pill(1384, 704, '⚙ Spaccato RDZ', 9.4)
        ));
        h.addPipes(h.line('p14-rdz-pwr', [[1384, 636], [1384, 608]], isSummer ? 'danger' : 'border-strong', isSummer ? 'danger' : 'border-strong', { kind: 'power', thin: true, animated: isSummer, dim: !isSummer }));
        h.addPipes(h.line('p14-plc-rdz', [[424, 668], [442, 668], [442, 878], [1586, 878], [1586, 678], [1572, 678]], isSummer ? 'accent' : 'border-strong', isSummer ? 'accent' : 'border-strong', { kind: 'bus', thin: true, animated: isSummer, dim: !isSummer, marker: isSummer }));

        h.addNodes(wrapDrill('loc_vano_p14', 'COL14 RNW14-1 RNW14-2', 'Apri vista dettagliata apparati P14 (Collettore 14.2 + PLC + 2×RNW)',
          `<rect class="drill-frame" x="1196" y="738" width="376" height="100" rx="13"/>` +
          `<text class="svg-label svg-title" x="1384" y="764" font-size="12.6" text-anchor="middle">🔍 Vista Dettagliata Apparati P14</text>` +
          `<text class="svg-label svg-sub" x="1384" y="784" font-size="10" text-anchor="middle">Cassetta «14.2» da destra + PLC + 2×RNW in cascata</text>` +
          h.pill(1384, 812, 'Apri Dettaglio Apparati P14 ▸', 9.6)
        ));
      }
    });
  }

  // ============================================================================
  // 5) "controllo" — LIVELLO 1: SCHEMA DEDICATO SISTEMA DI CONTROLLO E QUADRO QE-A
  // ============================================================================
  const W = 1660, H = 900;
  let zones = '', pipes = '', nodes = '', dots = '';

  if (withPower) zones += `<rect class="zone-box" x="26" y="34" width="302" height="824" rx="18"/><text class="zone-caption" x="48" y="60">1 · Quadro Elettrico QE-A</text>`;
  zones += `<rect class="zone-box" x="356" y="34" width="356" height="824" rx="18"/><text class="zone-caption" x="378" y="60">2 · Sensori, BMS e Display EPJ</text>`;
  zones += `<rect class="zone-box" x="740" y="34" width="380" height="824" rx="18"/><text class="zone-caption" x="762" y="60">3 · I 2 Controllori PLC EVCO</text>`;
  zones += `<rect class="zone-box" x="1148" y="34" width="478" height="824" rx="18"/><text class="zone-caption" x="1170" y="60">4 · 14 Uscite OUT e Schede RDZ</text>`;

  // COLONNA 1: Quadro QE-A (Q3 + TR3 24V SELV + Q4)
  if (withPower) nodes += wrapNode('quadro_qea', 0, 'QE-A TR3', 'Partenza Q3 Termoregolazione e Trasformatore TR3 24V SELV',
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

  if (withPower) zones += `<rect class="callout-box" x="46" y="362" width="262" height="176" rx="13"/>` +
    `<text class="svg-label svg-title" x="177" y="392" font-size="13" style="fill:var(--cp-accent)" text-anchor="middle">⚠ DOPPIA ALIMENTAZIONE</text>` +
    `<text class="svg-label svg-sub" x="177" y="416" font-size="10.8" text-anchor="middle">Sulle 3 schede RDZ coesistono:</text>` +
    `<text class="svg-label svg-sub" x="177" y="438" font-size="10.8" text-anchor="middle">• 230 V di potenza da Q4 (dx)</text>` +
    `<text class="svg-label svg-sub" x="177" y="458" font-size="10.8" text-anchor="middle">• Contatti di consenso da Q3/PLC (sx)</text>` +
    `<text class="svg-label svg-temp" x="177" y="492" font-size="10.8" style="fill:var(--cp-accent)" text-anchor="middle">Prima di aprire una macchina</text>` +
    `<text class="svg-label svg-temp" x="177" y="510" font-size="10.8" style="fill:var(--cp-accent)" text-anchor="middle">staccare SEMPRE sia Q3 sia Q4!</text>`;

  if (withPower) nodes += wrapNode('quadro_qea', 1, 'QE-A', 'Partenza Q4 Forza Motrice Deumidificatori',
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

  nodes += wrapNode('modulo_utenza', isWinter ? 0 : 1, 'MOD SAUTER', 'Sonda NTC mandata pannelli (ingresso AI1); posizione esatta non documentata',
    `<rect class="machine-card" x="376" y="716" width="316" height="110" rx="13"/>` +
    `<text class="svg-label svg-title" x="534" y="744" font-size="13.4" text-anchor="middle">Sonda NTC Mandata (Cavedio)</text>` +
    `<text class="svg-label svg-temp" x="534" y="766" font-size="10.8" text-anchor="middle">Ingresso analogico AI1 su PLC P13</text>` +
    `<text class="svg-label svg-sub" x="534" y="786" font-size="10.4" text-anchor="middle">PI: dosa la primaria in base alla mandata miscelata</text>` +
    pill(534, 808, 'Posizione NTC non documentata', 9.6)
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
  if (withPower) {
  pipes += line('ctrl-24v-p14', [[308, 268], [342, 268], [342, 146], [376, 146]], 'link', 'link', { groupId: 'ctrl-24v', kind: 'power', thin: true });
  pipes += line('ctrl-24v-p13', [[342, 268], [342, 482], [376, 482]], 'link', 'link', { groupId: 'ctrl-24v', kind: 'power', thin: true });
  dots += jDot(342, 268, 'link', true);
  }

  // 2) Bus tra Colonna 2 (x=692) e Colonna 3 (x=760) — tutti rigorosamente monotoni senza incroci!
  pipes += line('ctrl-mb-p14', [[692, 146], [760, 146]], 'link', 'link', { kind: 'bus', thin: true });
  pipes += line('ctrl-can-p14', [[692, 296], [726, 296], [726, 246], [760, 246]], 'accent', 'accent', { groupId: 'ctrl-can', kind: 'bus', thin: true });
  pipes += line('ctrl-can-p13', [[726, 296], [726, 456], [760, 456]], 'accent', 'accent', { groupId: 'ctrl-can', kind: 'bus', thin: true });
  dots += jDot(726, 296, 'accent', true);
  pipes += line('ctrl-mb-p13', [[692, 482], [726, 482], [726, 516], [760, 516]], 'link', 'link', { kind: 'bus', thin: true });
  pipes += line('ctrl-bms-p13', [[692, 630], [760, 630]], 'warning', 'warning', { kind: 'bus', thin: true });
  pipes += line('ctrl-ntc-p13', [[692, 770], [760, 770]], 'warning', 'warning', { kind: 'bus', thin: true });

  // 3) 230 VAC Regolazione da Q3 (F3.3): ramo alto y=22 -> PLC P14; ramo centrale x=326, y=878 -> PLC P13 (0 incroci!)
  if (withPower) {
  pipes += line('ctrl-q3-p14', [[248, 88], [248, 22], [1020, 22], [1020, 88]], 'danger', 'danger', { groupId: 'ctrl-q3', kind: 'power', thin: true });
  pipes += line('ctrl-q3-p13', [[177, 324], [177, 344], [326, 344], [326, 878], [930, 878], [930, 826]], 'danger', 'danger', { groupId: 'ctrl-q3', kind: 'power', thin: true });

  // 4) 230 VAC Potenza Compressori da Q4 (46, 674) lungo x=12 -> y=8 -> x=1644 -> lato destro delle 3 Schede RDZ (0 incroci!)
  pipes += line('ctrl-q4-rdz1', [[46, 674], [12, 674], [12, 8], [1644, 8], [1644, 250], [1604, 250]], 'danger', 'danger', { groupId: 'ctrl-q4', kind: 'power', thin: true });
  pipes += line('ctrl-q4-rdz2', [[1644, 250], [1644, 374], [1604, 374]], 'danger', 'danger', { groupId: 'ctrl-q4', kind: 'power', thin: true });
  pipes += line('ctrl-q4-rdz3', [[1644, 374], [1644, 630], [1604, 630]], 'danger', 'danger', { groupId: 'ctrl-q4', kind: 'power', thin: true });
  dots += jDot(1644, 250, 'danger', true) + jDot(1644, 374, 'danger', true);
  }

  return finalizeSvg(W, H, 'controllo', season, zones, pipes, nodes, dots);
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
        const t0 = path.hasAttribute('data-grad-t0') ? Number(path.getAttribute('data-grad-t0')) : 0;
        const t1 = path.hasAttribute('data-grad-t1') ? Number(path.getAttribute('data-grad-t1')) : 1;
        tracks.push({ kind, refPhase, len, lut, count, items, speed: customSpeed || defSpd, fromT, toT, t0, t1 });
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
        const r = d / tr.len;
        const fIdx = r * tr.count;
        const i0 = Math.min(tr.count, Math.floor(fIdx));
        const pt = tr.lut[i0];
        let col = toneVar(tr.fromT);
        if (tr.fromT !== tr.toT) {
          const u = Math.max(0, Math.min(1, (r - tr.t0) / Math.max(0.001, tr.t1 - tr.t0)));
          const pct = Math.round((1 - u) * 100);
          col = pct >= 99 ? toneVar(tr.fromT) : (pct <= 1 ? toneVar(tr.toT) : `color-mix(in srgb, ${toneVar(tr.fromT)} ${pct}%, ${toneVar(tr.toT)})`);
        }
        const fade = Math.min(1, d / 10, (tr.len - d) / 10);
        it.g.setAttribute('opacity', fade.toFixed(2));
        it.g.setAttribute('transform', `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)}) rotate(${pt.a.toFixed(1)})`);
        if (tr.kind === 'ref') {
          it.vap.style.display = tr.refPhase === 'vapour' ? '' : 'none';
          it.liq.style.display = tr.refPhase === 'liquid' ? '' : 'none';
          it.mix.style.display = tr.refPhase === 'mixture' ? '' : 'none';
          it.c1.style.stroke = col; it.c2.style.stroke = col;
          it.liq.style.fill = col;
          for (const c of it.mix.children) c.style.stroke = col;
        } else if (tr.kind === 'water' || tr.kind === 'air') {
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
