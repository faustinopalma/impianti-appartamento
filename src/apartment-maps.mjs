// Generatore planare matematicamente certificato (0 incroci) delle 2 mappe dinamiche:
// 1) "semplificato" — Home Page: 1 Piano + 1 Deumidificatore, tutti gli elementi collegati in un unico schema senza incroci
// 2) "completo"     — Grande tavola navigabile (Pan & Zoom, 2940×1960): Cavedio + Piano 14 (5 circuiti + 2 RNW) + Piano 13 (7 circuiti + 1 RNW)

export const mapStyle = `
.vector-map{display:block;width:100%;height:100%;overflow:hidden;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}
.svg-label{fill:var(--cp-text);font-family:"Segoe UI",Aptos,Calibri,-apple-system,BlinkMacSystemFont,sans-serif;pointer-events:none}
.svg-title{font-weight:700;fill:var(--cp-text)}
.svg-sub{fill:var(--cp-text-muted);font-weight:500}
.svg-temp{font-family:Consolas,"Courier New",monospace;font-weight:700;fill:var(--cp-text)}
.zone-box{fill:var(--cp-surface-soft);fill-opacity:.52;stroke:var(--cp-border);stroke-width:1.6;stroke-dasharray:6 5}
.zone-caption{fill:var(--cp-text-muted);font-size:13.5px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;pointer-events:none}
.machine-card{fill:var(--cp-surface);stroke:var(--cp-border-strong);stroke-width:2;transition:stroke .16s ease,stroke-width .16s ease}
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
.map-node{cursor:pointer;outline:none}
.map-node:hover .machine-card,.map-node:focus-visible .machine-card,.map-node.highlighted .machine-card{stroke:var(--cp-accent);stroke-width:3.4}
.map-node:hover .tag-pill-bg,.map-node:focus-visible .tag-pill-bg,.map-node.highlighted .tag-pill-bg{fill:var(--cp-accent);stroke:var(--cp-accent)}
.map-node:hover .tag-pill-text,.map-node:focus-visible .tag-pill-text,.map-node.highlighted .tag-pill-text{fill:var(--cp-accent-fg)}
.tag-pill-bg{fill:var(--cp-accent-soft);stroke:var(--cp-accent);stroke-width:1.4;transition:fill .15s ease}
.tag-pill-text{fill:var(--cp-accent);font-family:Consolas,"Courier New",monospace;font-weight:700;pointer-events:none}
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
    `<marker id="${prefix}-arr-${tone}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="3.5" markerHeight="3.5" orient="auto"><path d="M0 1L9 5L0 9Z" fill="var(--cp-${tone})"/></marker>`
  );

  const makeGrad = (p1, p2, fromT, toT) => {
    const id = `${prefix}-g-${++gradSeq}`;
    defs.push(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${p1[0]}" y1="${p1[1]}" x2="${p2[0]}" y2="${p2[1]}"><stop offset="0%" stop-color="var(--cp-${fromT})"/><stop offset="100%" stop-color="var(--cp-${toT})"/></linearGradient>`);
    return `url(#${id})`;
  };

  const recordedPolylines = [];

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
        const r = Math.min(7, l1 / 2.5, l2 / 2.5);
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
      return `<g class="${layerCls}" opacity="${op}"><path d="${d}" fill="none" stroke="${stroke}" stroke-width="${thin ? 2.1 : 2.7}" stroke-linecap="round" stroke-linejoin="round"${dash}${anim}${mEnd}/></g>`;
    }
    if (kind === 'air') {
      return `<g class="${layerCls}" opacity="${op}"><path d="${d}" fill="none" stroke="var(--cp-border)" stroke-width="${thin ? 8.5 : 11.5}" stroke-linecap="round" stroke-linejoin="round" opacity=".5"/><path d="${d}" fill="none" stroke="${stroke}" stroke-width="${thin ? 2.4 : 3.1}" stroke-dasharray="8 5" stroke-linecap="round"${anim}${mEnd}/></g>`;
    }
    if (kind === 'condensate') {
      return `<g class="${layerCls}" opacity="${op}"><path d="${d}" fill="none" stroke="var(--cp-border-strong)" stroke-width="4.4" stroke-linecap="round" opacity=".38"/><path d="${d}" fill="none" stroke="var(--cp-link)" stroke-width="2.2" stroke-dasharray="3 6" stroke-linecap="round"${anim}${mEnd}/></g>`;
    }
    const cls = thin ? ' thin' : '';
    return `<g class="${layerCls}" opacity="${op}"><path d="${d}" class="pipe-casing${cls}"/><path d="${d}" class="pipe-core${cls}" style="stroke:${stroke}"${anim}${mEnd}/><path d="${d}" class="pipe-sheen"/></g>`;
  };

  const jDot = (x, y, tone, elec = false) =>
    `<circle class="${elec ? 'layer-elec' : 'layer-hyd'}" cx="${x}" cy="${y}" r="4" fill="var(--cp-${tone})" stroke="var(--cp-surface)" stroke-width="1.3"/>`;

  const pill = (cx, cy, label, fs = 11) => {
    const w = Math.max(40, label.length * (fs * 0.63) + 14), h = fs + 8;
    return `<g class="tag-pill"><rect class="tag-pill-bg" x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}" rx="${h / 2}"/><text class="tag-pill-text" x="${cx}" y="${cy + fs * 0.35}" font-size="${fs}" text-anchor="middle">${esc(label)}</text></g>`;
  };

  const wrapNode = (machineId, modeIdx, tags, ariaLbl, inner) =>
    `<g class="map-node" data-open-machine="${esc(machineId)}" data-machine-mode="${modeIdx}" data-tags="${esc(tags)}" role="button" tabindex="0" aria-label="${esc(ariaLbl)} · Entra nello spaccato interno">${inner}</g>`;

  const rotor = (cx, cy, r = 15, rpm = 1.6) =>
    `<circle class="machine-sub" cx="${cx}" cy="${cy}" r="${r}"/>` +
    `<g data-rotor="1" data-cx="${cx}" data-cy="${cy}" data-rpm="${rpm}">` +
    [0, 90, 180, 270].map(a => `<path d="M${cx} ${cy}L${cx + r - 3} ${cy - 4}L${cx + r - 3} ${cy + 4}Z" fill="var(--cp-accent)" transform="rotate(${a} ${cx} ${cy})"/>`).join('') +
    `<circle cx="${cx}" cy="${cy}" r="3.2" fill="var(--cp-accent)"/></g>`;

  const renderPlanarFloorRadiant = cfg => {
    const {
      idPrefix, floorTitle, manifoldTag, zoneTag,
      boxX, boxY, boxW,
      retBarY, supBarY,
      slots,
      rooms,
      plc,
      archRightStart, archStepX, archTopInnerY, archStepY, archBotStartY, archBotStepY
    } = cfg;

    let pipes = '', nodes = '', roomCoils = '';
    const boxH = (supBarY - boxY) + 30;

    const N = slots.length;
    const outTopY = archTopInnerY - N * archStepY - 4;
    let mInner = `<rect class="machine-card" x="${boxX}" y="${boxY}" width="${boxW}" height="${boxH}" rx="13"/>`;
    mInner += `<text class="svg-label svg-title" x="${boxX + boxW / 2}" y="${outTopY - 10}" font-size="12.6" text-anchor="middle">${esc(floorTitle)}</text>`;

    const barLeft = boxX + 42, barRight = boxX + boxW - 34, barW = barRight - barLeft;
    mInner += `<rect x="${barLeft}" y="${retBarY - 8}" width="${barW}" height="16" rx="3.5" fill="var(--cp-text)" fill-opacity=".86"/>`;
    mInner += `<rect x="${boxX + 12}" y="${retBarY - 11}" width="26" height="22" rx="4" fill="var(--cp-link)"/>`;
    mInner += `<rect class="machine-sub" x="${barRight + 4}" y="${retBarY - 13}" width="15" height="26" rx="4"/>`;

    mInner += `<rect x="${barLeft}" y="${supBarY - 8}" width="${barW}" height="16" rx="3.5" fill="var(--cp-text)" fill-opacity=".86"/>`;
    mInner += `<rect x="${boxX + 12}" y="${supBarY - 11}" width="26" height="22" rx="4" fill="var(--cp-danger)"/>`;
    mInner += `<rect class="machine-sub" x="${barRight + 4}" y="${supBarY - 13}" width="15" height="26" rx="4"/>`;

    slots.forEach(sl => {
      const headCx = sl.x - 10;
      mInner += `<text class="svg-label svg-temp" x="${headCx - 3}" y="${retBarY - 50}" font-size="9" text-anchor="middle">${esc(sl.outCode)}</text>`;
      mInner += `<rect x="${headCx - 13}" y="${retBarY - 44}" width="26" height="30" rx="5" fill="var(--cp-surface)" stroke="var(--cp-border-strong)" stroke-width="1.5"/>`;
      mInner += `<rect x="${headCx - 8}" y="${retBarY - 14}" width="16" height="6" rx="1.5" fill="var(--cp-warning)"/>`;
      mInner += `<rect x="${headCx - 5}" y="${sl.active ? retBarY - 24 : retBarY - 19}" width="10" height="3.8" rx="1" fill="var(--cp-${sl.active ? 'danger' : 'border-strong'})"/>`;
      mInner += `<rect x="${sl.x - 28}" y="${retBarY + 12}" width="56" height="17" rx="4" fill="var(--cp-accent-soft)"/>`;
      mInner += `<text class="svg-label svg-temp" x="${sl.x}" y="${retBarY + 24}" font-size="9.6" text-anchor="middle">${esc(sl.backLabel)}</text>`;

      mInner += `<rect x="${sl.x - 7}" y="${supBarY - 36}" width="14" height="22" rx="2.5" fill="var(--cp-surface)" stroke="var(--cp-border-strong)" stroke-width="1.3"/>`;
      mInner += `<rect x="${sl.x - 5}" y="${sl.active ? supBarY - 20 : supBarY - 32}" width="10" height="3.5" fill="var(--cp-danger)"/>`;
      mInner += `<rect x="${sl.x - 9}" y="${supBarY - 14}" width="18" height="6" rx="1.5" fill="var(--cp-surface-soft)" stroke="var(--cp-border-strong)"/>`;
    });

    // Canalina interna 230V che distribuisce i comandi PLC a tutte le testine △rbm senza incrociare alcun tubo d'acqua
    mInner += `<line x1="${boxX + 8}" y1="${retBarY - 29}" x2="${slots[0].x - 24}" y2="${retBarY - 29}" stroke="var(--cp-accent)" stroke-width="2" stroke-dasharray="4 3"/>`;

    nodes += wrapNode('collettore_rbm', isWinter ? 0 : 1, manifoldTag, floorTitle, mInner);

    rooms.forEach(rm => {
      const K = rm.slotIndices.length;
      const halfSpan = Math.min(34, Math.max(14, (rm.w / K) * 0.34));

      // Sfondo della stanza cliccabile (sotto la serpentina)
      let rBase = `<g opacity="${rm.active ? '1' : '.48'}"><rect class="machine-card" x="${rm.x}" y="${rm.y}" width="${rm.w}" height="${rm.h}" rx="12"/>`;
      rBase += `<rect x="${rm.x + 6}" y="${rm.y + 44}" width="${rm.w - 12}" height="${rm.h - 50}" rx="8" fill="var(--cp-surface-soft)" stroke="var(--cp-border)" stroke-width="1"/></g>`;
      nodes += wrapNode('pavimento_radiante', isWinter ? 0 : 1, zoneTag, rm.name, rBase);

      rm.slotIndices.forEach(sIdx => {
        const sl = slots[sIdx];
        const xL = Math.max(rm.x + 12, sl.x - halfSpan);
        const xR = Math.min(rm.x + rm.w - 12, Math.max(sl.x + 16, sl.x + halfSpan));
        const outX = sl.x + 12;
        const y1 = rm.y + 54;
        const y2 = rm.y + 72;
        const y3 = rm.y + 90;
        const y4 = rm.y + 108;
        roomCoils += line(
          `${idPrefix}-loop-${sIdx}`,
          [
            [sl.x, supBarY + 8],
            [sl.x, y1],
            [xL, y1],
            [xL, y2],
            [xR, y2],
            [xR, y3],
            [xL, y3],
            [xL, y4],
            [outX, y4],
            [outX, rm.y + rm.h]
          ],
          supT, retT,
          { groupId: `${idPrefix}-w-${sIdx}`, thin: true, animated: sl.active, dim: !sl.active, marker: false }
        );
      });

      // Fascia intestazione stanza opaca sopra il tratto d'ingresso del tubo così il testo non viene mai attraversato
      roomCoils += `<g style="pointer-events:none" opacity="${rm.active ? '1' : '.58'}"><rect x="${rm.x + 3}" y="${rm.y + 3}" width="${rm.w - 6}" height="39" rx="9" fill="var(--cp-surface)"/><text class="svg-label svg-title" x="${rm.x + rm.w / 2}" y="${rm.y + 19}" font-size="11.8" text-anchor="middle">${esc(rm.name)}</text><text class="svg-label svg-sub" x="${rm.x + rm.w / 2}" y="${rm.y + 35}" font-size="9.4" text-anchor="middle">${esc(rm.sub)}</text></g>`;
    });

    let pInner = `<rect class="machine-card" x="${boxX}" y="${plc.y}" width="${boxW}" height="${plc.h}" rx="13"/>`;
    pInner += `<rect x="${boxX + 16}" y="${plc.y + 18}" width="${boxW - 32}" height="46" rx="6" fill="var(--cp-text)"/>`;
    pInner += `<rect x="${boxX + 26}" y="${plc.y + 28}" width="10" height="5" rx="1.5" fill="var(--cp-success)"/>`;
    pInner += `<rect x="${boxX + 26}" y="${plc.y + 38}" width="10" height="5" rx="1.5" fill="var(--cp-success)"/>`;
    pInner += `<rect x="${boxX + 26}" y="${plc.y + 48}" width="10" height="5" rx="1.5" fill="var(--cp-accent)"/>`;
    pInner += `<text x="${boxX + boxW / 2 + 8}" y="${plc.y + 47}" font-family="Segoe UI, sans-serif" font-size="15.5" font-weight="800" fill="var(--cp-bg)" text-anchor="middle">${esc(plc.title)}</text>`;
    pInner += `<text class="svg-label svg-temp" x="${boxX + boxW / 2}" y="${plc.y + 84}" font-size="10.5" text-anchor="middle">${esc(plc.modelSub)}</text>`;
    nodes += wrapNode('plc_evco', plc.machineMode, plc.tag, plc.title, pInner);

    // Archi ad U strettamente annidati per TUTTI gli N circuiti di ritorno acqua (100% disgiunti, 0 incroci!)
    for (let k = 0; k < N; k++) {
      const sIdx = N - 1 - k;
      const sl = slots[sIdx];
      const rm = rooms.find(r => r.slotIndices.includes(sIdx));
      const wX = sl.x + 12;
      const wBotY = archBotStartY + k * archBotStepY;
      const wRightX = archRightStart + k * archStepX;
      const wTopY = archTopInnerY - k * archStepY;
      pipes += line(
        `${idPrefix}-ret-${sIdx}`,
        [[wX, rm.y + rm.h], [wX, wBotY], [wRightX, wBotY], [wRightX, wTopY], [wX, wTopY], [wX, retBarY - 8]],
        retT, retT,
        { groupId: `${idPrefix}-w-${sIdx}`, thin: true, animated: sl.active, dim: !sl.active, marker: true }
      );
    }

    // Fascio cavi 230V comando testine dal PLC alla canalina superiore della Cassetta Collettore RBM (esterno a tutti gli archi d'acqua!)
    const outX = archRightStart + N * archStepX + 8;
    const headEntryX = slots[0].x - 24;
    pipes += line(
      `${idPrefix}-plc-heads`,
      [[boxX + boxW, plc.y + 12], [outX, plc.y + 12], [outX, outTopY], [headEntryX, outTopY], [headEntryX, boxY]],
      'accent', 'accent',
      { kind: 'power', thin: true, marker: true }
    );

    return { pipes, nodes, roomCoils };
  };

  // ============================================================================
  // VERSIONE 1: "semplificato" — HOME PAGE (1 PIANO + 1 DEUMIDIFICATORE, TUTTO IN UN UNICO SCHEMA SENZA INCROCI)
  // ============================================================================
  if (stepKey === 'semplificato') {
    const W = 1780, H = 940;
    let zones = '', pipes = '', nodes = '', roomCoils = '', dots = '';

    zones += `<rect class="zone-box" x="22" y="26" width="486" height="888" rx="18"/><text class="zone-caption" x="42" y="50">1 · Cavedio Tecnico</text>`;
    zones += `<rect class="zone-box" x="528" y="26" width="632" height="680" rx="18"/><text class="zone-caption" x="548" y="50">2 · Collettore RBM, Serpentine nei Locali e Controllore PLC</text>`;
    zones += `<rect class="zone-box" x="1180" y="26" width="576" height="680" rx="18"/><text class="zone-caption" x="1200" y="50">3 · Pannello Sala EPJgraph, Sonde 503 e Quadro Elettrico QE-A</text>`;
    zones += `<rect class="zone-box" x="528" y="722" width="1228" height="192" rx="18"/><text class="zone-caption" x="776" y="746">4 · Controsoffitto · Scheda RDZ, Deumidificatore RNW 411, Bocchette e Sifone PP32</text>`;

    const rad = renderPlanarFloorRadiant({
      idPrefix: 's1',
      floorTitle: 'Collettore RBM (Ritorno con Testine sopra · Mandata con Flussometri sotto)',
      manifoldTag: 'COL13',
      zoneTag: 'Z13',
      boxX: 556, boxY: 146, boxW: 452,
      retBarY: 218, supBarY: 312,
      slots: [
        { x: 656, backLabel: 'S · Sala', outCode: 'OUT8', active: true },
        { x: 786, backLabel: 'B.1 · Bagno', outCode: 'OUT9', active: isWinter },
        { x: 916, backLabel: 'C.1 · Cam.', outCode: 'OUT11', active: true }
      ],
      rooms: [
        { name: 'Sala (×4)', sub: 'EPJ CAN · 21,5°', x: 584, y: 374, w: 132, h: 124, active: true, slotIndices: [0] },
        { name: 'Bagno (×1)', sub: isWinter ? 'Modbus 2 · 21,5°' : 'Estate OFF', x: 726, y: 374, w: 126, h: 124, active: isWinter, slotIndices: [1] },
        { name: 'Camera (×2)', sub: 'Modbus 1 · 21,5°', x: 862, y: 374, w: 136, h: 124, active: true, slotIndices: [2] }
      ],
      plc: {
        machineMode: 0, tag: 'PLC13',
        title: 'PLC EVCO c-pro 3 · Logica Domo',
        modelSub: 'Curva climatica · Punto di rugiada · Consensi Pompa / TECH / RDZ',
        y: 580, h: 108
      },
      archRightStart: 1030, archStepX: 13,
      archTopInnerY: 126, archStepY: 9,
      archBotStartY: 508, archBotStepY: 10
    });
    pipes += rad.pipes;
    nodes += rad.nodes;
    roomCoils += rad.roomCoils;

    pipes += line('s1-cond-in', [[108, 134], [108, 312]], supT, supT, { groupId: 'mandata-rete', marker: false });
    pipes += line('s1-rad-mix1', [[108, 312], [196, 312]], supT, supT, { groupId: 'mandata-rete', marker: true });
    pipes += line('s1-rad-mix2', [[320, 312], [358, 312]], supT, supT, { marker: true });
    pipes += line('s1-rad-sup', [[488, 312], [556, 312]], supT, supT, { marker: true });
    dots += jDot(108, 312, supT);

    pipes += line('s1-cool-1', [[108, 312], [108, 824], [204, 824]], 'link', 'link', { groupId: 'mandata-rete', dim: isWinter, marker: isSummer });
    pipes += line('s1-cool-2', [[336, 824], [364, 824], [364, 902], [796, 902], [796, 886]], 'link', 'link', { dim: isWinter, marker: isSummer });

    pipes += line('s1-rad-ret-main', [[556, 218], [368, 218]], retT, retT, { groupId: 'ritorno-tot', marker: false });
    pipes += line('s1-sauter-rec', [[368, 218], [258, 218], [258, 268]], retT, retT, { groupId: 'ritorno-tot', thin: true, speed: 34, marker: true });
    pipes += line('s1-rad-to-join', [[368, 218], [368, 190]], retT, retT, { groupId: 'ritorno-tot', marker: false });
    dots += jDot(368, 218, retT);

    pipes += line('s1-rnw-ret', [[844, 886], [844, 928], [1766, 928], [1766, 12], [386, 12], [386, 190], [368, 190]], 'warning', 'warning', { groupId: 'ritorno-tot', thin: true, dim: isWinter, marker: false });
    pipes += line('s1-elf-in', [[368, 190], [336, 190]], retT, retT, { groupId: 'ritorno-tot', marker: true });
    pipes += line('s1-cond-out', [[266, 158], [266, 134]], retT, retT, { marker: true });
    dots += jDot(368, 190, retT);

    const airOutT = isPeak ? 'link' : 'success';
    pipes += line('s1-air-sup', [[1216, 796], [1360, 796]], airOutT, airOutT, { kind: 'air', dim: isWinter, speed: isPeak ? 76 : 50 });
    pipes += line('s1-air-ret', [[1360, 838], [1216, 838]], 'warning', 'warning', { kind: 'air', dim: isWinter, speed: isPeak ? 76 : 50 });
    pipes += line('s1-cond-pp32', [[1140, 886], [1140, 900], [1360, 900]], 'link', 'link', { kind: 'condensate', dim: isWinter });

    pipes += line('s1-cmd-cav', [[556, 610], [258, 610], [258, 356]], 'accent', 'accent', { groupId: 'plc-cav', kind: 'bus', thin: true });
    pipes += line('s1-cmd-taco', [[416, 610], [416, 356]], 'accent', 'accent', { groupId: 'plc-cav', kind: 'power', thin: true });
    pipes += line('s1-cmd-ntc', [[472, 356], [472, 610]], 'warning', 'warning', { groupId: 'plc-cav', kind: 'bus', thin: true, marker: false });
    pipes += line('s1-cmd-tech', [[270, 610], [270, 776]], isSummer ? 'accent' : 'border-strong', isSummer ? 'accent' : 'border-strong', { groupId: 'plc-cav', kind: 'power', thin: true, animated: isSummer, dim: !isSummer });
    dots += jDot(416, 610, 'accent', true) + jDot(270, 610, 'accent', true);

    pipes += line('s1-bus-sens', [[1210, 152], [1136, 152], [1136, 606], [1008, 606]], 'accent', 'accent', { kind: 'bus', thin: true });
    pipes += line('s1-bms-line', [[1210, 344], [1152, 344], [1152, 632], [1008, 632]], 'warning', 'warning', { kind: 'bus', thin: true });
    pipes += line('s1-q3-plc', [[1210, 566], [1168, 566], [1168, 658], [1008, 658]], 'danger', 'danger', { kind: 'power', thin: true });
    pipes += line('s1-tr3-24v', [[1720, 540], [1734, 540], [1734, 160], [1720, 160]], 'link', 'link', { kind: 'power', thin: true });
    pipes += line('s1-q4-rdz', [[1720, 596], [1746, 596], [1746, 714], [706, 714], [706, 774]], 'danger', 'danger', { kind: 'power', thin: true });
    pipes += line('s1-cmd-rdz', [[652, 688], [652, 774]], isSummer ? 'accent' : 'border-strong', isSummer ? 'accent' : 'border-strong', { kind: 'bus', thin: true, animated: isSummer, dim: !isSummer });

    nodes += wrapNode('modulo_utenza', isWinter ? 0 : 1, 'MOD', 'Mandata Rete Condominiale',
      `<rect class="machine-card" x="42" y="72" width="132" height="62" rx="11"/><text class="svg-label svg-title" x="108" y="98" font-size="12.5" text-anchor="middle">Mandata Rete</text><text class="svg-label svg-temp" x="108" y="119" font-size="11.2" text-anchor="middle">${isWinter ? 'Calda ~43 °C' : 'Fredda ~14 °C'}</text>`);

    nodes += wrapNode('modulo_utenza', isWinter ? 0 : 1, 'MOD', 'Ritorno Rete Condominiale',
      `<rect class="machine-card" x="196" y="72" width="140" height="62" rx="11"/><text class="svg-label svg-title" x="266" y="98" font-size="12.5" text-anchor="middle">Ritorno Rete</text><text class="svg-label svg-temp" x="266" y="119" font-size="11.2" text-anchor="middle">Al centralizzato</text>`);

    nodes += wrapNode('contatore_elf2', isWinter ? 0 : 1, 'ELF2 MOD', 'Contatore di energia Apator ELF 2',
      `<rect class="machine-card" x="196" y="158" width="140" height="64" rx="22"/><text class="svg-label svg-title" x="266" y="186" font-size="12.8" text-anchor="middle">Apator ELF 2</text><text class="svg-label svg-temp" x="266" y="206" font-size="10.8" text-anchor="middle">${isWinter ? 'kWh Caldo' : 'kWh Freddo'}</text>`);

    nodes += wrapNode('valvola_sauter', isWinter ? 0 : 1, 'SAUTER MOD', 'Valvola Miscelatrice 3 vie SAUTER',
      `<rect class="machine-card" x="196" y="268" width="124" height="88" rx="13"/><text class="svg-label svg-title" x="258" y="294" font-size="12.8" text-anchor="middle">3-Vie SAUTER</text><text class="svg-label svg-sub" x="258" y="313" font-size="10.5" text-anchor="middle">Miscela ritorno</text>${pill(258, 336, isWinter ? 'PI → 38,6 °C' : 'PI → 19,0 °C', 10.2)}`);

    nodes += wrapNode('pompa_taco', 0, 'TACO MOD', 'Circolatore Taco ES2 e Pozzetto NTC Mandata',
      `<rect class="machine-card" x="358" y="268" width="130" height="88" rx="13"/>${rotor(388, 308, 16, 1.9)}<text class="svg-label svg-title" x="444" y="298" font-size="12.5" text-anchor="middle">Taco ES2</text><text class="svg-label svg-temp" x="444" y="317" font-size="10.2" text-anchor="middle">OUT1 · 60 s</text><rect x="462" y="330" width="20" height="10" rx="2" fill="var(--cp-warning)"/><text class="svg-label svg-temp" x="434" y="344" font-size="9.5" text-anchor="middle">NTC</text>`);

    nodes += wrapNode('modulo_utenza', isWinter ? 0 : 1, 'MOD', 'Linea Acqua Fredda Sanitaria separata',
      `<rect class="machine-sub" x="134" y="446" width="106" height="94" rx="11"/><text class="svg-label svg-title" x="187" y="472" font-size="11.5" text-anchor="middle">Acqua Potabile</text><text class="svg-label svg-sub" x="187" y="491" font-size="10" text-anchor="middle">Contatore m³</text><text class="svg-label svg-temp" x="187" y="514" font-size="10" text-anchor="middle">Separata</text>`);

    nodes += wrapNode('valvola_tech', isSummer ? 1 : 0, 'TECH MOD', 'Valvola Freddo TECH 230V NC',
      `<rect class="machine-card" x="204" y="776" width="132" height="84" rx="13"/><text class="svg-label svg-title" x="270" y="803" font-size="12.8" text-anchor="middle">Valvola TECH</text><text class="svg-label svg-sub" x="270" y="822" font-size="10.5" text-anchor="middle">230 V · 2,5 W · NC</text>${pill(270, 844, isSummer ? 'OUT2 · APERTA' : 'CHIUSA', 10)}`);

    nodes += wrapNode('pannello_epj_sonde', isWinter ? 0 : 2, 'EPJ SND', 'Pannello Unico Sala EPJgraph (CAN) e Sonde 503 Modbus',
      `<rect class="machine-card" x="1210" y="74" width="510" height="170" rx="14"/><rect x="1230" y="96" width="146" height="106" rx="7" fill="var(--cp-link)" fill-opacity=".18" stroke="var(--cp-link)" stroke-width="1.8"/><text class="svg-label svg-temp" x="1303" y="120" font-size="11" text-anchor="middle">🏠 5.6 °C · ${isWinter ? '❄' : '☀'}</text><text class="svg-label svg-temp" x="1303" y="144" font-size="12" text-anchor="middle">Mand. ${isWinter ? '38.6°' : '19.0°'}</text><text class="svg-label svg-temp" x="1303" y="166" font-size="11.5" text-anchor="middle">22.4 °C · 46.8%</text><text class="svg-label svg-temp" x="1303" y="188" font-size="11" text-anchor="middle">Rugiada 11.7 °C</text><text class="svg-label svg-title" x="1544" y="114" font-size="14" text-anchor="middle">EPJgraph + Sonde 503</text><text class="svg-label svg-sub" x="1544" y="138" font-size="11.2" text-anchor="middle">• Sala: display EPJ su CANbus</text><text class="svg-label svg-sub" x="1544" y="158" font-size="11.2" text-anchor="middle">• Stanze: NewtOhm RS-485 19200</text><text class="svg-label svg-sub" x="1544" y="178" font-size="11.2" text-anchor="middle">• Calcolo punto di rugiada</text>${pill(1544, 212, 'EPJ · SND · ⚙ Spaccato', 10.5)}`);

    nodes += wrapNode('plc_evco', 0, 'BMS PLC13', 'Linea Supervisione Condominiale (Modbus Slave 62)',
      `<rect class="machine-card" x="1210" y="292" width="510" height="104" rx="13"/><text class="svg-label svg-title" x="1465" y="322" font-size="13.8" text-anchor="middle">Supervisione Condominiale (Porta A1/B1 · Slave 62)</text><text class="svg-label svg-sub" x="1465" y="346" font-size="11.2" text-anchor="middle">9600 baud 8N2 · Comunica Temperatura Esterna (5,6 °C) e Stagione</text>${pill(1465, 374, 'BMS · Slave 62 · ⚙', 10)}`);

    nodes += wrapNode('quadro_qea', 0, 'QE-A TR3', 'Quadro Elettrico Appartamento QE-A (Q3, TR3 24V, Q4)',
      `<rect class="machine-card" x="1210" y="488" width="510" height="178" rx="14"/><text class="svg-label svg-title" x="1465" y="516" font-size="14.5" text-anchor="middle">Quadro Elettrico Appartamento QE-A</text><rect class="machine-sub" x="1228" y="534" width="148" height="110" rx="9"/><text class="svg-label svg-temp" x="1302" y="562" font-size="11.2" text-anchor="middle">Q3 · 10A 30mA</text><text class="svg-label svg-sub" x="1302" y="584" font-size="10.2" text-anchor="middle">Fusibile F3.3 (2A)</text><text class="svg-label svg-temp" x="1302" y="612" font-size="10.5" text-anchor="middle">→ 230V PLC/Testine</text><rect class="machine-sub" x="1390" y="534" width="148" height="110" rx="9"/><text class="svg-label svg-temp" x="1464" y="562" font-size="11.2" text-anchor="middle">TR3 · 100 VA</text><text class="svg-label svg-sub" x="1464" y="584" font-size="10.2" text-anchor="middle">F3.1 / F3.2 SELV</text><text class="svg-label svg-temp" x="1464" y="612" font-size="10.5" text-anchor="middle">→ 24V Sonde 503</text><rect class="machine-sub" x="1552" y="534" width="150" height="110" rx="9"/><text class="svg-label svg-temp" x="1627" y="562" font-size="11.2" text-anchor="middle">Q4 · 10A 30mA</text><text class="svg-label svg-sub" x="1627" y="584" font-size="10.2" text-anchor="middle">Linea 2,5 mm²</text><text class="svg-label svg-temp" x="1627" y="612" font-size="10.5" text-anchor="middle">→ 230V Forza RNW</text>`);

    nodes += wrapNode('scheda_rdz', isPeak ? 1 : 0, 'RDZ', 'Scheda a Bordo Macchina RDZ 0701448',
      `<rect class="machine-card" x="556" y="774" width="196" height="106" rx="12"/><text class="svg-label svg-title" x="654" y="799" font-size="12.6" text-anchor="middle">Scheda RDZ 0701448</text><text class="svg-label svg-temp" x="654" y="820" font-size="10.4" text-anchor="middle">OUT3 Deum · OUT10 Int</text><text class="svg-label svg-sub" x="654" y="839" font-size="9.8" text-anchor="middle">NTC H₂O ≤23 °C + Press. HP</text>${pill(654, 860, 'RDZ · ⚙', 10)}`);

    nodes += wrapNode('deumidificatore_rnw', isPeak ? 1 : 0, 'RNW13', 'Deumidificatore Controsoffitto RDZ RNW 411',
      `<rect class="machine-card" x="776" y="766" width="440" height="120" rx="14"/><text class="svg-label svg-title" x="996" y="791" font-size="13.6" text-anchor="middle">Deumidificatore Controsoffitto RDZ RNW 411</text><rect class="plate-pack" x="796" y="804" width="24" height="68" rx="4"/><rect x="828" y="804" width="34" height="68" rx="5" fill="var(--cp-link)" fill-opacity="${isSummer ? '.26' : '.06'}" stroke="var(--cp-${isSummer ? 'link' : 'border-strong'})"/><rect x="870" y="804" width="34" height="68" rx="5" fill="var(--cp-danger)" fill-opacity="${isSummer ? '.22' : '.06'}" stroke="var(--cp-${isSummer ? 'danger' : 'border-strong'})"/><rect class="plate-pack" x="912" y="804" width="26" height="68" rx="4"/>${rotor(984, 838, 20, isSummer ? (isPeak ? 2.8 : 1.7) : 0)}<text class="svg-label svg-temp" x="1116" y="824" font-size="11" text-anchor="middle">${isWinter ? 'Spento in inverno' : (isPeak ? '300 m³/h · Integraz.' : '200 m³/h · Isotermico')}</text><text class="svg-label svg-sub" x="1116" y="843" font-size="10.2" text-anchor="middle">Acqua ~15 °C · 240 l/h</text>${pill(1116, 866, 'RNW 411 · ⚙', 10)}`);

    nodes += wrapNode('deumidificatore_rnw', isPeak ? 1 : 0, 'RNW13 PP32', 'Bocchette Aria Ambiente e Scarico Sifonato PP32',
      `<rect class="machine-card" x="1360" y="766" width="360" height="96" rx="13"/><text class="svg-label svg-title" x="1540" y="792" font-size="13.8" text-anchor="middle">Bocchette Aria nelle Stanze</text><text class="svg-label svg-temp" x="1540" y="816" font-size="11.8" text-anchor="middle">${isWinter ? 'Ricircolo fermo' : (isPeak ? 'Mandata ~19 °C · 38% UR' : 'Mandata neutra ~26 °C · 38% UR')}</text><text class="svg-label svg-sub" x="1540" y="838" font-size="10.6" text-anchor="middle">Ripresa aria umida → restituisce aria asciutta</text><rect class="machine-sub" x="1360" y="882" width="360" height="32" rx="8"/><text class="svg-label svg-temp" x="1540" y="902" font-size="11" text-anchor="middle">💧 Sifone → Scarico Condensa Bagno PP32</text>`);

    assertZeroCrossings(recordedPolylines, 'semplificato');

    return `<svg xmlns="http://www.w3.org/2000/svg" class="vector-map scene" data-diagram="semplificato" viewBox="0 0 ${W} ${H}" role="group" aria-label="Schema semplificato 1 piano senza incroci">` +
      `<defs>${defs.join('')}</defs><g>${zones}</g><g>${pipes}${dots}</g><g>${nodes}</g><g style="pointer-events:none">${roomCoils}</g><g class="flow-layer" aria-hidden="true"></g></svg>`;
  }

  // ============================================================================
  // VERSIONE 2: "completo" — GRANDE TAVOLA COMPLETA P13 + P14 (2940 × 1960 · PAN & ZOOM · 0 INCROCI!)
  // ============================================================================
  const W = 2940, H = 1960;
  let zones = '', pipes = '', nodes = '', roomCoils = '', dots = '';

  const p14Back = p14Labels || ['#1 Studio*', '#2 Studio*', '#3 WC*', '#4 Cam3*', '#5 Cam3*'];

  zones += `<rect class="zone-box" x="28" y="20" width="576" height="1906" rx="20"/><text class="zone-caption" x="56" y="42">Cavedio Tecnico Comune (Consegna P13 e P14)</text>`;
  zones += `<rect class="zone-box" x="644" y="34" width="1364" height="888" rx="20"/><text class="zone-caption" x="668" y="62">Piano 14 · Livello Superiore — Collettore 5 Vie, 3 Locali, PLC 28 I/O e 3 Sonde Modbus</text>`;
  zones += `<rect class="zone-box" x="644" y="968" width="1364" height="958" rx="20"/><text class="zone-caption" x="668" y="996">Piano 13 · Livello Inferiore — Collettore 7 Vie (S,S,S,S,B.1,C.1,C.1), 3 Locali, PLC 43 I/O e Quadro QE-A</text>`;
  zones += `<rect class="zone-box" x="2084" y="34" width="788" height="888" rx="20"/><text class="zone-caption" x="2356" y="62">Controsoffitto Piano 14 — 2 × RDZ RNW 411 (48% + 61% UR)</text>`;
  zones += `<rect class="zone-box" x="2084" y="968" width="788" height="958" rx="20"/><text class="zone-caption" x="2356" y="996">Controsoffitto Piano 13 — 1 × RDZ RNW 411 (59% UR)</text>`;

  const rad14 = renderPlanarFloorRadiant({
    idPrefix: 'p14',
    floorTitle: 'Collettore RBM Piano 14 (5 vie · etichette singole da confermare con foto)',
    manifoldTag: 'COL14',
    zoneTag: 'Z14',
    boxX: 700, boxY: 204, boxW: 720,
    retBarY: 282, supBarY: 392,
    slots: [
      { x: 806, backLabel: p14Back[0], outCode: 'OUT4', active: true },
      { x: 926, backLabel: p14Back[1], outCode: 'OUT4', active: true },
      { x: 1066, backLabel: p14Back[2], outCode: 'OUT5', active: isWinter },
      { x: 1206, backLabel: p14Back[3], outCode: 'OUT6', active: true },
      { x: 1326, backLabel: p14Back[4], outCode: 'OUT6', active: true }
    ],
    rooms: [
      { name: 'Studio (Zona scala)', sub: 'P14·OUT4 · Modbus 1 · 21,5°', x: 758, y: 460, w: 222, h: 132, active: true, slotIndices: [0, 1] },
      { name: 'Bagno 2 (WC)', sub: isWinter ? 'P14·OUT5 · 21,5°' : 'Estate OFF', x: 996, y: 460, w: 138, h: 132, active: isWinter, slotIndices: [2] },
      { name: 'Camera 3 (Cam 2)', sub: 'P14·OUT6 · Modbus 3 · 21,5°', x: 1150, y: 460, w: 226, h: 132, active: true, slotIndices: [3, 4] }
    ],
    plc: {
      machineMode: 1, tag: 'PLC14',
      title: 'PLC Piano 14 · EVCO c-pro 3 BASIC (28 I/O)',
      modelSub: 'Uscite cablate: OUT1,3 (RNW1) · OUT4,5,6 (Zone P14) · OUT8,9 (RNW2)',
      y: 708, h: 108
    },
    archRightStart: 1444, archStepX: 11,
    archTopInnerY: 186, archStepY: 10,
    archBotStartY: 604, archBotStepY: 10
  });
  pipes += rad14.pipes;
  nodes += rad14.nodes;
  roomCoils += rad14.roomCoils;

  const rad13 = renderPlanarFloorRadiant({
    idPrefix: 'p13',
    floorTitle: 'Collettore RBM Piano 13 (7 vie verificate: 4×Sala + 1×Bagno1 + 2×Camera1)',
    manifoldTag: 'COL13',
    zoneTag: 'Z13',
    boxX: 700, boxY: 1178, boxW: 816,
    retBarY: 1256, supBarY: 1366,
    slots: [
      { x: 790, backLabel: 'S (1)', outCode: 'OUT8', active: true },
      { x: 882, backLabel: 'S (2)', outCode: 'OUT8', active: true },
      { x: 974, backLabel: 'S (3)', outCode: 'OUT8', active: true },
      { x: 1066, backLabel: 'S (4)', outCode: 'OUT8', active: true },
      { x: 1192, backLabel: 'B.1', outCode: 'OUT9', active: isWinter },
      { x: 1318, backLabel: 'C.1 (1)', outCode: 'OUT11', active: true },
      { x: 1410, backLabel: 'C.1 (2)', outCode: 'OUT11', active: true }
    ],
    rooms: [
      { name: 'Sala (4 circuiti: S, S, S, S)', sub: 'P13·OUT8 · EPJ CAN · 21,5 / 23,5 °C', x: 744, y: 1434, w: 364, h: 132, active: true, slotIndices: [0, 1, 2, 3] },
      { name: 'Bagno 1 (B.1)', sub: isWinter ? 'P13·OUT9 · 21,5°' : 'Estate OFF', x: 1122, y: 1434, w: 132, h: 132, active: isWinter, slotIndices: [4] },
      { name: 'Camera 1 (2 circuiti: C.1)', sub: 'P13·OUT11 · Modbus 1 · 21,5 / 25 °C', x: 1268, y: 1434, w: 192, h: 132, active: true, slotIndices: [5, 6] }
    ],
    plc: {
      machineMode: 0, tag: 'PLC13',
      title: 'PLC Piano 13 · EVCO c-pro 3 PLUS AO (43 I/O «DOMO 43»)',
      modelSub: 'Uscite cablate: OUT1 Pompa · OUT2 TECH · OUT3,10 RNW1 · OUT8,9,11 Zone P13',
      y: 1712, h: 108
    },
    archRightStart: 1534, archStepX: 10,
    archTopInnerY: 1162, archStepY: 8.5,
    archBotStartY: 1578, archBotStepY: 9.5
  });
  pipes += rad13.pipes;
  nodes += rad13.nodes;
  roomCoils += rad13.roomCoils;

  // ==========================================================================
  // 1. CIRCUITO IDRAULICO COMPLETO P13 + P14 + 3×RNW (100% CONTINUO, ZERO INCROCI)
  // ==========================================================================
  // Mandata Rete (208..336, 124..190) + TECH (208..336, 48..104) a sinistra; Ritorno Rete + Apator ELF 2 (456..590) a destra!
  pipes += line('c-cond-in', [[256, 190], [256, 896]], supT, supT, { groupId: 'c-mandata', marker: true });
  pipes += line('c-cool-1', [[272, 124], [272, 104]], 'link', 'link', { groupId: 'c-mandata', dim: isWinter, marker: isSummer });
  pipes += line('c-cool-main', [[208, 58], [44, 58], [44, 1916], [2334, 1916], [2334, 224], [2350, 224]], 'link', 'link', { groupId: 'c-cool-tree', dim: isWinter, marker: isSummer });
  pipes += line('c-cool-p14-2', [[2334, 574], [2350, 574]], 'link', 'link', { groupId: 'c-cool-tree', dim: !isPeak, marker: isPeak });
  pipes += line('c-cool-p13', [[2334, 1316], [2350, 1316]], 'link', 'link', { groupId: 'c-cool-tree', dim: isWinter, marker: isSummer });
  dots += jDot(2334, 574, 'link') + jDot(2334, 1316, 'link');

  pipes += line('c-mix-taco', [[356, 944], [404, 944]], supT, supT, { marker: true });
  pipes += line('c-taco-split', [[564, 944], [632, 944]], supT, supT, { groupId: 'c-rad-sup', marker: false });
  pipes += line('c-sup-p14', [[632, 944], [632, 392], [700, 392]], supT, supT, { groupId: 'c-rad-sup', marker: true });
  pipes += line('c-sup-p13', [[632, 944], [632, 1366], [700, 1366]], supT, supT, { groupId: 'c-rad-sup', marker: true });
  dots += jDot(632, 944, supT);

  pipes += line('c-ret-p14', [[700, 282], [520, 282], [520, 220]], retT, retT, { groupId: 'c-ret-tot', marker: true });
  pipes += line('c-sauter-rec', [[520, 282], [336, 282], [336, 896]], retT, retT, { groupId: 'c-ret-tot', thin: true, speed: 34, marker: true });
  pipes += line('c-ret-p13', [[744, 1248], [744, 1068], [2318, 1068], [2318, 28], [574, 28], [574, 144]], retT, retT, { groupId: 'c-ret-tot', marker: true });
  dots += jDot(520, 282, retT);

  pipes += line('c-rnw13-ret', [[2688, 1404], [2884, 1404], [2884, 662]], 'warning', 'warning', { groupId: 'c-ret-tot', thin: true, dim: isWinter, marker: false });
  pipes += line('c-rnw14-2-ret', [[2688, 662], [2884, 662]], 'warning', 'warning', { groupId: 'c-ret-tot', thin: true, dim: !isPeak, marker: false });
  pipes += line('c-rnw14-1-ret', [[2688, 312], [2884, 312]], 'warning', 'warning', { groupId: 'c-ret-tot', thin: true, dim: isWinter, marker: false });
  pipes += line('c-rnw-top-ret', [[2884, 662], [2884, 14], [612, 14], [612, 182], [590, 182]], 'warning', 'warning', { groupId: 'c-ret-tot', thin: true, dim: isWinter, marker: true });
  pipes += line('c-cond-out', [[506, 144], [506, 114]], retT, retT, { marker: true });
  dots += jDot(2884, 662, 'warning') + jDot(2884, 312, 'warning');

  const air14_1 = isPeak ? 'link' : 'success';
  pipes += line('c-air14-1-s', [[2688, 212], [2720, 212]], air14_1, air14_1, { kind: 'air', thin: true, dim: isWinter });
  pipes += line('c-air14-1-r', [[2720, 258], [2688, 258]], 'warning', 'warning', { kind: 'air', thin: true, dim: isWinter });
  pipes += line('c-pp32-14-1', [[2520, 336], [2520, 366], [2720, 366]], 'link', 'link', { kind: 'condensate', dim: isWinter });

  pipes += line('c-air14-2-s', [[2688, 562], [2720, 562]], 'link', 'link', { kind: 'air', thin: true, dim: !isPeak });
  pipes += line('c-air14-2-r', [[2720, 608], [2688, 608]], 'warning', 'warning', { kind: 'air', thin: true, dim: !isPeak });
  pipes += line('c-pp32-14-2', [[2520, 686], [2520, 716], [2720, 716]], 'link', 'link', { kind: 'condensate', dim: !isPeak });

  pipes += line('c-air13-s', [[2688, 1304], [2720, 1304]], air14_1, air14_1, { kind: 'air', thin: true, dim: isWinter });
  pipes += line('c-air13-r', [[2720, 1350], [2688, 1350]], 'warning', 'warning', { kind: 'air', thin: true, dim: isWinter });
  pipes += line('c-pp32-13', [[2520, 1428], [2520, 1458], [2720, 1458]], 'link', 'link', { kind: 'condensate', dim: isWinter });

  // ==========================================================================
  // 2. BUS E POTENZA PIANO 14 (100% INTERNI A P14, ZERO INCROCI)
  // ==========================================================================
  pipes += line('c-mb-p14', [[1614, 364], [1614, 736], [1420, 736]], 'link', 'link', { kind: 'bus', thin: true });
  pipes += line('c-can-p14', [[1690, 606], [1634, 606], [1634, 756], [1420, 756]], 'accent', 'accent', { groupId: 'canbus', kind: 'bus', thin: true });
  pipes += line('c-q3-p14', [[1690, 636], [1654, 636], [1654, 776], [1420, 776]], 'danger', 'danger', { groupId: 'q3-230', kind: 'power', thin: true });
  pipes += line('c-tr3-p14', [[1840, 578], [1840, 364]], 'link', 'link', { groupId: 'tr3-selv', kind: 'power', thin: true });

  pipes += line('c-p14-rdz', [[1420, 796], [2304, 796], [2304, 282], [2288, 282]], isSummer ? 'accent' : 'border-strong', isSummer ? 'accent' : 'border-strong', { groupId: 'c-cmd-p14', kind: 'bus', thin: true, animated: isSummer, dim: !isSummer });
  pipes += line('c-p14-rdz2', [[2304, 632], [2288, 632]], isPeak ? 'accent' : 'border-strong', isPeak ? 'accent' : 'border-strong', { groupId: 'c-cmd-p14', kind: 'bus', thin: true, animated: isPeak, dim: !isPeak });
  dots += jDot(2304, 632, 'accent', true);

  pipes += line('c-q4-p14', [[1990, 620], [2064, 620], [2064, 246], [2106, 246]], 'danger', 'danger', { groupId: 'c-q4', kind: 'power', thin: true });
  pipes += line('c-q4-p14-2', [[2064, 596], [2106, 596]], 'danger', 'danger', { groupId: 'c-q4', kind: 'power', thin: true });
  dots += jDot(2064, 596, 'danger', true);

  // ==========================================================================
  // 3. BUS E POTENZA PIANO 13 + CAVEDIO (100% INTERNI A P13/CAVEDIO, ZERO INCROCI)
  // ==========================================================================
  pipes += line('c-can-p13', [[1722, 1148], [1626, 1148], [1626, 1742], [1516, 1742]], 'accent', 'accent', { groupId: 'canbus', kind: 'bus', thin: true });
  pipes += line('c-mb-p13', [[1722, 1274], [1642, 1274], [1642, 1758], [1516, 1758]], 'link', 'link', { kind: 'bus', thin: true });
  pipes += line('c-bms-p13', [[1748, 1404], [1658, 1404], [1658, 1774], [1516, 1774]], 'warning', 'warning', { kind: 'bus', thin: true });
  pipes += line('c-q3-p13', [[1766, 1590], [1674, 1590], [1674, 1790], [1516, 1790]], 'danger', 'danger', { groupId: 'q3-230', kind: 'power', thin: true });

  pipes += line('c-tr3-p13', [[2022, 1500], [2036, 1500], [2036, 1274], [2012, 1274]], 'link', 'link', { groupId: 'tr3-selv', kind: 'power', thin: true });
  pipes += line('c-can-scala', [[1496, 1820], [1496, 1836], [1878, 1836], [1878, 1760]], 'accent', 'accent', { groupId: 'canbus', kind: 'bus', thin: true });
  pipes += line('c-qea-scala', [[1894, 1656], [1894, 1692]], 'danger', 'danger', { groupId: 'q3-230', kind: 'power', thin: true });

  pipes += line('c-p13-rdz13', [[1472, 1820], [1472, 1852], [2304, 1852], [2304, 1368], [2288, 1368]], isSummer ? 'accent' : 'border-strong', isSummer ? 'accent' : 'border-strong', { kind: 'bus', thin: true, animated: isSummer, dim: !isSummer });
  pipes += line('c-q4-p13', [[2022, 1560], [2072, 1560], [2072, 1332], [2106, 1332]], 'danger', 'danger', { groupId: 'c-q4', kind: 'power', thin: true });

  pipes += line('c-cmd-cav', [[700, 1760], [282, 1760], [282, 992]], 'accent', 'accent', { groupId: 'c-cmd-p13', kind: 'bus', thin: true });
  pipes += line('c-cmd-taco', [[464, 1760], [464, 992]], 'accent', 'accent', { groupId: 'c-cmd-p13', kind: 'power', thin: true });
  pipes += line('c-cmd-ntc', [[534, 992], [534, 1760]], 'warning', 'warning', { groupId: 'c-cmd-p13', kind: 'bus', thin: true, marker: false });
  pipes += line('c-cmd-tech-real', [[282, 1760], [72, 1760], [72, 88], [208, 88]], isSummer ? 'accent' : 'border-strong', isSummer ? 'accent' : 'border-strong', { groupId: 'c-cmd-p13', kind: 'power', thin: true, animated: isSummer, dim: !isSummer });
  dots += jDot(464, 1760, 'accent', true) + jDot(282, 1760, 'accent', true);

  nodes += wrapNode('modulo_utenza', isWinter ? 0 : 1, 'MOD', 'Mandata Rete Condominiale Comune',
    `<rect class="machine-card" x="208" y="124" width="128" height="66" rx="12"/><text class="svg-label svg-title" x="272" y="152" font-size="12.5" text-anchor="middle">Mandata Rete</text><text class="svg-label svg-temp" x="272" y="173" font-size="11" text-anchor="middle">${isWinter ? 'Calda ~43 °C' : 'Fredda ~14 °C'}</text>`);

  nodes += wrapNode('valvola_tech', isSummer ? 1 : 0, 'TECH MOD', 'Valvola Freddo TECH 230V NC',
    `<rect class="machine-card" x="208" y="48" width="128" height="56" rx="11"/><text class="svg-label svg-title" x="272" y="71" font-size="12" text-anchor="middle">TECH 230V NC</text><text class="svg-label svg-temp" x="272" y="90" font-size="10.2" text-anchor="middle">${isSummer ? 'OUT2 APERTA' : 'CHIUSA'}</text>`);

  nodes += wrapNode('modulo_utenza', isWinter ? 0 : 1, 'MOD', 'Ritorno Rete Condominiale Comune',
    `<rect class="machine-card" x="456" y="48" width="102" height="66" rx="12"/><text class="svg-label svg-title" x="507" y="76" font-size="12" text-anchor="middle">Ritorno Rete</text><text class="svg-label svg-temp" x="507" y="97" font-size="10" text-anchor="middle">Condominio</text>`);

  nodes += wrapNode('contatore_elf2', isWinter ? 0 : 1, 'ELF2 MOD', 'Contatore di energia Apator ELF 2',
    `<rect class="machine-card" x="456" y="144" width="134" height="76" rx="24"/><text class="svg-label svg-title" x="523" y="176" font-size="13" text-anchor="middle">Apator ELF 2</text><text class="svg-label svg-temp" x="523" y="198" font-size="10.8" text-anchor="middle">${isWinter ? 'Conteggio Caldo' : 'Conteggio Freddo'}</text>`);

  nodes += wrapNode('modulo_utenza', isWinter ? 0 : 1, 'MOD', 'Linea Acqua Fredda Sanitaria separata',
    `<rect class="machine-sub" x="372" y="540" width="192" height="106" rx="13"/><text class="svg-label svg-title" x="468" y="570" font-size="13" text-anchor="middle">Acqua Fredda Sanitaria</text><text class="svg-label svg-sub" x="468" y="592" font-size="11" text-anchor="middle">Contatore volumetrico blu</text><text class="svg-label svg-temp" x="468" y="618" font-size="11" text-anchor="middle">Circuito potabile separato</text>`);

  nodes += wrapNode('valvola_sauter', isWinter ? 0 : 1, 'SAUTER MOD', 'Valvola Miscelatrice 3 vie SAUTER',
    `<rect class="machine-card" x="208" y="896" width="148" height="96" rx="14"/><text class="svg-label svg-title" x="282" y="924" font-size="13.5" text-anchor="middle">3-Vie SAUTER</text><text class="svg-label svg-sub" x="282" y="945" font-size="11" text-anchor="middle">Miscela col ritorno</text>${pill(282, 970, isWinter ? 'PI → 38,6 °C' : 'PI → 19,0 °C', 10.8)}`);

  nodes += wrapNode('pompa_taco', 0, 'TACO MOD', 'Circolatore Taco ES2 e Pozzetto NTC Mandata',
    `<rect class="machine-card" x="404" y="896" width="160" height="96" rx="14"/>${rotor(438, 940, 18, 1.9)}<text class="svg-label svg-title" x="506" y="926" font-size="13.5" text-anchor="middle">Taco ES2</text><text class="svg-label svg-temp" x="506" y="947" font-size="10.8" text-anchor="middle">P13·OUT1 (60 s)</text><rect x="524" y="964" width="22" height="11" rx="2.5" fill="var(--cp-warning)"/><text class="svg-label svg-temp" x="492" y="974" font-size="10" text-anchor="middle">NTC</text>`);

  nodes += wrapNode('pannello_epj_sonde', 1, 'SND', '3 Sonde 503 Modbus Piano 14',
    `<rect class="machine-card" x="1600" y="216" width="290" height="148" rx="14"/><text class="svg-label svg-title" x="1745" y="246" font-size="13.8" text-anchor="middle">3 × Sonde 503 P14</text><text class="svg-label svg-temp" x="1745" y="272" font-size="11.2" text-anchor="middle">RS-485 A2/B2 · 19200 8N1</text><text class="svg-label svg-sub" x="1745" y="296" font-size="10.8" text-anchor="middle">1: Studio · 2: Bagno2 · 3: Cam.3</text>${pill(1745, 334, 'SND · 24V SELV · ⚙', 10.5)}`);

  nodes += wrapNode('quadro_qea', 0, 'QE-A CAN', 'Arrivo Dorsale Scala Interna P13 → P14 (CANbus + 230V Q3/Q4 + 24V SELV)',
    `<rect class="machine-card" x="1690" y="578" width="300" height="84" rx="13"/><text class="svg-label svg-title" x="1840" y="604" font-size="12.8" text-anchor="middle">▼ Dorsale Scala da P13 (QE-A + CAN)</text><text class="svg-label svg-temp" x="1840" y="625" font-size="10.4" text-anchor="middle">CAN+ / CAN- · 230V Q3/Q4 · 24V SELV TR3</text><text class="svg-label svg-sub" x="1840" y="644" font-size="9.8" text-anchor="middle">Corrugato interno scala P13 ↔ P14</text>`);

  nodes += wrapNode('pannello_epj_sonde', 0, 'EPJ', 'Pannello Grafico Unico Sala EVCO EPJgraph (Piano 13)',
    `<rect class="machine-card" x="1722" y="1092" width="290" height="104" rx="14"/><rect x="1738" y="1108" width="84" height="64" rx="6" fill="var(--cp-link)" fill-opacity=".2" stroke="var(--cp-link)"/><text class="svg-label svg-temp" x="1780" y="1132" font-size="10.2" text-anchor="middle">P13 ↔ P14</text><text class="svg-label svg-temp" x="1780" y="1154" font-size="10.8" text-anchor="middle">22.4° 46.8%</text><text class="svg-label svg-title" x="1912" y="1126" font-size="13" text-anchor="middle">Display EPJgraph</text><text class="svg-label svg-sub" x="1912" y="1146" font-size="10.4" text-anchor="middle">Unico pannello in Sala</text>${pill(1912, 1176, 'EPJ · CAN 99 · ⚙', 9.8)}`);

  nodes += wrapNode('pannello_epj_sonde', 1, 'SND', '2 Sonde 503 Modbus Piano 13',
    `<rect class="machine-card" x="1722" y="1210" width="290" height="128" rx="13"/><text class="svg-label svg-title" x="1867" y="1238" font-size="13.5" text-anchor="middle">2 × Sonde 503 P13</text><text class="svg-label svg-temp" x="1867" y="1262" font-size="11" text-anchor="middle">A2/B2 · 1: Cam1 · 2: Bagno1</text><text class="svg-label svg-sub" x="1867" y="1284" font-size="10.5" text-anchor="middle">(Sala letta su CAN da EPJ)</text>${pill(1867, 1314, 'SND · 24V SELV · ⚙', 10)}`);

  nodes += wrapNode('plc_evco', 0, 'BMS PLC13', 'Porta Modbus Slave 62 Condominiale',
    `<rect class="machine-card" x="1748" y="1352" width="268" height="104" rx="13"/><text class="svg-label svg-title" x="1882" y="1378" font-size="13" text-anchor="middle">BMS Condominio (Slave 62)</text><text class="svg-label svg-temp" x="1882" y="1400" font-size="10.6" text-anchor="middle">Solo su P13 A1/B1 · 9600 8N2</text>${pill(1882, 1432, 'BMS · T_est 5,6 °C · ⚙', 9.8)}`);

  nodes += wrapNode('quadro_qea', 0, 'QE-A TR3', 'Quadro Elettrico Appartamento QE-A',
    `<rect class="machine-card" x="1766" y="1476" width="256" height="180" rx="14"/><text class="svg-label svg-title" x="1894" y="1504" font-size="13.8" text-anchor="middle">Quadro Elettrico QE-A</text><text class="svg-label svg-temp" x="1894" y="1530" font-size="10.8" text-anchor="middle">• Q3 (10A) → F3.3 230V</text><text class="svg-label svg-temp" x="1894" y="1552" font-size="10.8" text-anchor="middle">• TR3 (100VA) → 24V SELV</text><text class="svg-label svg-temp" x="1894" y="1574" font-size="10.8" text-anchor="middle">• Q4 (10A) → Forza 3×RNW</text>${pill(1894, 1624, 'QE-A · TR3 · ⚙', 10.5)}`);

  nodes += wrapNode('quadro_qea', 0, 'QE-A CAN', 'Partenza Dorsale Scala Interna P13 → P14 (CANbus + 230V Q3/Q4 + 24V SELV)',
    `<rect class="machine-card" x="1766" y="1692" width="224" height="68" rx="12"/><text class="svg-label svg-title" x="1878" y="1718" font-size="12" text-anchor="middle">▲ Dorsale Scala verso P14</text><text class="svg-label svg-temp" x="1878" y="1740" font-size="10" text-anchor="middle">CANbus + 230V Q3/Q4 + 24V</text>`);

  const rnwUnits = [
    { y: 176, tag: 'RNW14-1', title: 'P14 · RNW 1 (1° Stadio)', sub: '48% UR (OUT1) · 27 °C (OUT3)', active: isSummer, intOn: isPeak, drainLbl: 'Bagno2 PP32' },
    { y: 526, tag: 'RNW14-2', title: 'P14 · RNW 2 (2° Stadio)', sub: '61% UR (OUT8) · 29 °C (OUT9)', active: isPeak, intOn: isPeak, drainLbl: 'Bagno2 PP32' },
    { y: 1268, tag: 'RNW13', title: 'P13 · RNW 1 (Unico P13)', sub: '59% UR (OUT3) · 27 °C (OUT10)', active: isSummer, intOn: isPeak, drainLbl: 'Bagno1 PP32' }
  ];
  for (const u of rnwUnits) {
    nodes += wrapNode('scheda_rdz', u.intOn ? 1 : 0, 'RDZ', `Scheda a Bordo Macchina RDZ (${u.title})`,
      `<rect class="machine-card" x="2106" y="${u.y + 18}" width="182" height="128" rx="13"/><text class="svg-label svg-title" x="2197" y="${u.y + 44}" font-size="12.2" text-anchor="middle">Scheda RDZ 0701448</text><text class="svg-label svg-temp" x="2197" y="${u.y + 66}" font-size="10.2" text-anchor="middle">⚡ Q4 230V · Consensi</text><text class="svg-label svg-sub" x="2197" y="${u.y + 86}" font-size="9.8" text-anchor="middle">Autotrasf. · NTC ≤23°</text>${pill(2197, u.y + 116, 'RDZ · ⚙', 10)}`);

    nodes += wrapNode('deumidificatore_rnw', u.intOn ? 1 : 0, u.tag, u.title,
      `<rect class="machine-card" x="2350" y="${u.y}" width="338" height="160" rx="14"/><text class="svg-label svg-title" x="2519" y="${u.y + 25}" font-size="13.5" text-anchor="middle">${esc(u.title)}</text><text class="svg-label svg-sub" x="2519" y="${u.y + 45}" font-size="10.8" text-anchor="middle">${esc(u.sub)}</text><rect class="plate-pack" x="2368" y="${u.y + 62}" width="22" height="78" rx="4"/><rect x="2398" y="${u.y + 62}" width="32" height="78" rx="5" fill="var(--cp-link)" fill-opacity="${u.active ? '.26' : '.06'}" stroke="var(--cp-${u.active ? 'link' : 'border-strong'})"/><rect x="2438" y="${u.y + 62}" width="32" height="78" rx="5" fill="var(--cp-danger)" fill-opacity="${u.active ? '.22' : '.06'}" stroke="var(--cp-${u.active ? 'danger' : 'border-strong'})"/>${rotor(2504, u.y + 101, 20, u.active ? (u.intOn ? 2.8 : 1.7) : 0)}<text class="svg-label svg-temp" x="2608" y="${u.y + 92}" font-size="10.8" text-anchor="middle">${u.active ? (u.intOn ? '300 m³/h · Int.' : '200 m³/h · Iso.') : 'In attesa'}</text>${pill(2608, u.y + 124, `${u.tag} · ⚙`, 10)}`);

    nodes += wrapNode('deumidificatore_rnw', u.intOn ? 1 : 0, `${u.tag} PP32`, `Bocchette e Scarico ${u.title}`,
      `<rect class="machine-card" x="2720" y="${u.y}" width="144" height="114" rx="12"/><text class="svg-label svg-title" x="2792" y="${u.y + 28}" font-size="12" text-anchor="middle">Bocchette Aria</text><text class="svg-label svg-temp" x="2792" y="${u.y + 52}" font-size="10.8" text-anchor="middle">${u.active ? (u.intOn ? '~19 °C' : '~26 °C') : 'Ferme'}</text><text class="svg-label svg-sub" x="2792" y="${u.y + 74}" font-size="9.8" text-anchor="middle">Ricircolo</text><rect class="machine-sub" x="2720" y="${u.y + 172}" width="144" height="36" rx="9"/><text class="svg-label svg-temp" x="2792" y="${u.y + 194}" font-size="9.8" text-anchor="middle">💧 ${esc(u.drainLbl)}</text>`);
  }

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

  assertZeroCrossings(recordedPolylines, 'completo');

  return `<svg xmlns="http://www.w3.org/2000/svg" class="vector-map scene" data-diagram="completo" viewBox="0 0 ${W} ${H}" role="group" aria-label="Mappa completa Piani 13 e 14 senza incroci">` +
    `<defs>${defs.join('')}</defs><g>${zones}</g><g>${pipes}${dots}</g><g>${nodes}</g><g style="pointer-events:none">${roomCoils}</g><g class="flow-layer" aria-hidden="true"></g></svg>`;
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
