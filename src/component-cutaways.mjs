// Spaccati interni animati ad alta fedeltà fisica, elettronica e reale per i 12 componenti dell'appartamento
export function renderComponentCutaway(machineId, modeIdx = 0, activePart = 0, scope = 'mc') {
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pfx = `${scope}-${machineId}-${modeIdx}`;

  let gradSeq = 0;
  const defs = ['danger', 'link', 'warning', 'accent', 'success'].map(tone =>
    `<marker id="${pfx}-arr-${tone}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 1L9 5L0 9Z" fill="var(--cp-${tone})"/></marker>`
  );

  const makeGrad = (x1, y1, x2, y2, fromTone, toTone) => {
    const id = `${pfx}-g-${++gradSeq}`;
    defs.push(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">` +
      `<stop offset="0%" stop-color="var(--cp-${fromTone})"/><stop offset="100%" stop-color="var(--cp-${toTone})"/></linearGradient>`);
    return `url(#${id})`;
  };

  const makeStopGrad = (p1, p2, s0, s1) => {
    if (s0 === s1 || (Math.abs(p2[0] - p1[0]) < 0.1 && Math.abs(p2[1] - p1[1]) < 0.1)) return s0;
    const id = `${pfx}-g-${++gradSeq}`;
    defs.push(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${p1[0].toFixed(1)}" y1="${p1[1].toFixed(1)}" x2="${p2[0].toFixed(1)}" y2="${p2[1].toFixed(1)}">` +
      `<stop offset="0%" stop-color="${s0}"/><stop offset="100%" stop-color="${s1}"/></linearGradient>`);
    return `url(#${id})`;
  };

  const mixToneCss = (fromT, toT, u) => {
    const pct = Math.round((1 - Math.max(0, Math.min(1, u))) * 100);
    if (pct >= 100 || fromT === toT) return `var(--cp-${fromT})`;
    if (pct <= 0) return `var(--cp-${toT})`;
    return `color-mix(in srgb, var(--cp-${fromT}) ${pct}%, var(--cp-${toT}))`;
  };

  const buildRoundedPieces = (pts, maxR = 10) => {
    const m = pts.length - 1;
    if (m < 1) return { dFull: '', pieces: [], vertS: [0], totalLen: 0 };
    const enterPt = new Array(pts.length), exitPt = new Array(pts.length), rad = new Array(pts.length).fill(0);
    exitPt[0] = pts[0];
    enterPt[m] = pts[m];
    for (let i = 1; i < m; i++) {
      const prev = pts[i - 1], curr = pts[i], next = pts[i + 1];
      const dx1 = curr[0] - prev[0], dy1 = curr[1] - prev[1], l1 = Math.hypot(dx1, dy1);
      const dx2 = next[0] - curr[0], dy2 = next[1] - curr[1], l2 = Math.hypot(dx2, dy2);
      const u1x = l1 ? dx1 / l1 : 0, u1y = l1 ? dy1 / l1 : 0;
      const u2x = l2 ? dx2 / l2 : 0, u2y = l2 ? dy2 / l2 : 0;
      const r = Math.min(maxR, l1 / 2.4, l2 / 2.4);
      if (r > 1.5 && (Math.abs(u1x - u2x) > 1e-3 || Math.abs(u1y - u2y) > 1e-3)) {
        enterPt[i] = [curr[0] - u1x * r, curr[1] - u1y * r];
        exitPt[i] = [curr[0] + u2x * r, curr[1] + u2y * r];
        rad[i] = r;
      } else {
        enterPt[i] = curr;
        exitPt[i] = curr;
      }
    }
    const pieces = [], vertS = new Array(pts.length).fill(0);
    let s = 0, dFull = `M${pts[0][0]} ${pts[0][1]}`;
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
        const v = seg + 1, c = pts[v], qEnd = exitPt[v];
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
        const r = Math.min(10, l1 / 2.4, l2 / 2.4);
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

  const pipe = (pts, fromT, toT = fromT, opts = {}) => {
    const { thin = false, animated = true, speed = 54, marker = false, dim = false, kind = 'water', phase = 'vapour', exchangeIdx = null } = opts;
    const isProg = !dim && fromT !== toT && pts.length >= 2 && kind === 'water';
    const geom = isProg ? buildRoundedPieces(pts, 10) : null;
    const d = geom ? geom.dFull : roundPath(pts);
    const ex0 = exchangeIdx ? Math.max(0, exchangeIdx[0]) : 0;
    const ex1 = exchangeIdx ? Math.min(pts.length - 1, exchangeIdx[1]) : pts.length - 1;
    const sStart = geom ? geom.vertS[ex0] : 0;
    const sEnd = geom ? Math.max(sStart + 1e-3, geom.vertS[ex1]) : 1;
    const tAttr = geom ? ` data-grad-t0="${(sStart / Math.max(1e-3, geom.totalLen)).toFixed(4)}" data-grad-t1="${(sEnd / Math.max(1e-3, geom.totalLen)).toFixed(4)}"` : '';
    const stroke = dim ? 'var(--cp-border-strong)' : (fromT === toT ? `var(--cp-${fromT})` : makeGrad(pts[0][0], pts[0][1], pts.at(-1)[0], pts.at(-1)[1], fromT, toT));
    const cls = thin ? ' thin' : '';
    const anim = (animated && !dim) ? ` data-flow-path="1" data-fluid-kind="${kind}" data-ref-phase="${phase}" data-speed="${speed}" data-temp-start="${fromT}" data-temp-end="${toT}"${tAttr}` : '';
    const mEnd = (marker && !dim) ? ` marker-end="url(#${pfx}-arr-${toT})"` : '';
    if (kind === 'ref') {
      return `<g opacity="${dim ? '.32' : '1'}"><path d="${d}" class="ref-casing${cls}"/><path d="${d}" class="ref-channel${cls}"/><path d="${d}" class="ref-core ${phase}" style="stroke:${stroke}"${anim}${mEnd}/></g>`;
    }
    if (kind === 'bus' || kind === 'power') {
      const dash = kind === 'bus' ? ' stroke-dasharray="6 4"' : '';
      return `<g opacity="${dim ? '.3' : '1'}"><path d="${d}" fill="none" stroke="${stroke}" stroke-width="${thin ? 2.4 : 3.2}" stroke-linecap="round" stroke-linejoin="round"${dash}${anim}${mEnd}/></g>`;
    }
    if (kind === 'air') {
      return `<g opacity="${dim ? '.32' : '1'}"><path d="${d}" fill="none" stroke="var(--cp-border)" stroke-width="${thin ? 12 : 18}" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/><path d="${d}" fill="none" stroke="${stroke}" stroke-width="${thin ? 3 : 4.2}" stroke-dasharray="10 6" stroke-linecap="round"${anim}${mEnd}/></g>`;
    }
    if (kind === 'condensate') {
      return `<g opacity="${dim ? '.3' : '1'}"><path d="${d}" fill="none" stroke="var(--cp-border-strong)" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round" opacity=".45"/><path d="${d}" fill="none" stroke="var(--cp-link)" stroke-width="2.6" stroke-dasharray="3 6" stroke-linecap="round"${anim}/></g>`;
    }
    if (isProg) {
      const pre = geom.pieces.filter(pc => pc.s1 <= sStart + 0.05);
      const mid = geom.pieces.filter(pc => pc.s1 > sStart + 0.05 && pc.s0 < sEnd - 0.05);
      const post = geom.pieces.filter(pc => pc.s0 >= sEnd - 0.05);
      let core = '';
      if (pre.length) core += `<path d="M${pre[0].p1[0]} ${pre[0].p1[1]}${pre.map(p => p.cmd).join('')}" class="pipe-core${cls}" style="stroke:var(--cp-${fromT})"/>`;
      mid.forEach((pc, idx) => {
        const u0 = (pc.s0 - sStart) / (sEnd - sStart), u1 = (pc.s1 - sStart) / (sEnd - sStart);
        const st = makeStopGrad(pc.p1, pc.p2, mixToneCss(fromT, toT, u0), mixToneCss(fromT, toT, u1));
        core += `<path d="${pc.d}" class="pipe-core${cls}" style="stroke:${st}"${post.length === 0 && idx === mid.length - 1 ? mEnd : ''}/>`;
      });
      if (post.length) core += `<path d="M${post[0].p1[0]} ${post[0].p1[1]}${post.map(p => p.cmd).join('')}" class="pipe-core${cls}" style="stroke:var(--cp-${toT})"${mEnd}/>`;
      return `<g opacity="1"><path d="${d}" class="pipe-casing${cls}"/><path d="${d}" fill="none" stroke="var(--cp-${fromT})" stroke-width="2" stroke-linecap="round"${anim}/>${core}<path d="${d}" class="pipe-sheen"/></g>`;
    }
    return `<g opacity="${dim ? '.32' : '1'}"><path d="${d}" class="pipe-casing${cls}"/><path d="${d}" class="pipe-core${cls}" style="stroke:${stroke}"${anim}${mEnd}/><path d="${d}" class="pipe-sheen"/></g>`;
  };

  const heatWave = (x1, y1, x2, y2) =>
    `<path class="thermal-track" data-thermal-path="1" d="M${x1} ${y1}L${x2} ${y2}" marker-end="url(#${pfx}-arr-warning)"/>`;

  const badge = (cx, cy, label, tone = 'muted', wCustom = 0) => {
    const w = wCustom || Math.max(76, label.length * 7.1 + 18);
    const fill = tone === 'muted' ? 'var(--cp-surface-soft)' : 'var(--cp-accent-soft)';
    const stroke = tone === 'muted' ? 'var(--cp-border-strong)' : `var(--cp-${tone})`;
    const col = tone === 'muted' ? 'var(--cp-text-muted)' : `var(--cp-${tone})`;
    return `<rect x="${cx - w / 2}" y="${cy - 11}" width="${w}" height="22" rx="11" fill="${fill}" stroke="${stroke}" stroke-width="1.4"/>` +
      `<text class="svg-label" x="${cx}" y="${cy + 4}" font-size="11.5" font-weight="700" style="fill:${col}" text-anchor="middle">${esc(label)}</text>`;
  };

  const impeller = (cx, cy, r = 22, rpm = 1.5) =>
    `<circle class="machine-sub" cx="${cx}" cy="${cy}" r="${r}"/>` +
    `<g data-rotor="1" data-cx="${cx}" data-cy="${cy}" data-rpm="${rpm}">` +
    [0, 60, 120, 180, 240, 300].map(a =>
      `<path d="M${cx} ${cy}Q${cx + r * 0.42} ${cy - r * 0.34} ${cx + r - 3} ${cy}" fill="none" stroke="var(--cp-accent)" stroke-width="2.5" stroke-linecap="round" transform="rotate(${a} ${cx} ${cy})"/>`
    ).join('') +
    `<circle cx="${cx}" cy="${cy}" r="4.5" fill="var(--cp-accent)"/></g>`;

  const relaySwitch = (x, y, label, closed, tone = 'accent') =>
    `<g><rect class="machine-sub" x="${x}" y="${y}" width="78" height="38" rx="7"/>` +
    `<circle cx="${x + 18}" cy="${y + 22}" r="3.2" fill="var(--cp-text)"/>` +
    `<circle cx="${x + 58}" cy="${y + 22}" r="3.2" fill="var(--cp-text)"/>` +
    `<line x1="${x + 18}" y1="${y + 22}" x2="${x + 56}" y2="${closed ? y + 22 : y + 10}" stroke="var(--cp-${closed ? tone : 'border-strong'})" stroke-width="2.8" stroke-linecap="round"/>` +
    `<text class="svg-label svg-temp" x="${x + 39}" y="${y - 5}" font-size="11" text-anchor="middle">${esc(label)}</text></g>`;

  const pin = (idx, x, y) => {
    if (scope === 'card') return '';
    const isAct = activePart === idx;
    return `<g class="part-pin${isAct ? ' active' : ''}" data-part-idx="${idx}" role="button" tabindex="0" aria-label="Organo ${idx + 1}">` +
      `<circle cx="${x}" cy="${y}" r="18" fill="var(--cp-surface)" opacity="0"/>` +
      `<circle class="pin-ring" cx="${x}" cy="${y}" r="13.5"/>` +
      `<text class="pin-num" x="${x}" y="${y + 4.8}" font-size="13.5" text-anchor="middle">${idx + 1}</text></g>`;
  };

  const organBox = (idx, x, y, w, h, rx = 12) =>
    activePart === idx ? `<rect class="organ-focus" x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}"/>` : '';

  let body = '', pins = '', focus = '';

  // 1. MODULO D'UTENZA IDRAULICO (CAVEDIO)
  if (machineId === 'modulo_utenza') {
    const isSummer = modeIdx === 1;
    const isCompare = modeIdx === 2;
    const supT = isSummer ? 'link' : 'danger';
    const mixT = isSummer ? 'link' : 'danger';
    const retT = isSummer ? 'warning' : 'link';

    // Piastra zincata Ulteria reale
    body += `<rect class="machine-card" x="42" y="18" width="796" height="426" rx="18"/>`;
    body += `<text class="svg-label svg-sub" x="180" y="42" font-size="12.5" text-anchor="middle">PIASTRA CAVEDIO ULTERIA (Vista frontale reale)</text>`;

    // Scatola derivazione bianca 13.2 in alto a destra
    body += `<rect class="machine-sub" x="455" y="76" width="142" height="84" rx="8"/>`;
    body += `<text class="svg-label svg-title" x="526" y="106" font-size="13.5" text-anchor="middle">Morsettiera Cavedio</text>`;
    body += `<text class="svg-label svg-temp" x="526" y="128" font-size="11.5" text-anchor="middle">⚡ 230 V + Sonde NTC</text>`;
    body += `<rect x="468" y="138" width="116" height="14" rx="4" fill="var(--cp-warning)" fill-opacity=".22"/>`;

    // Ingresso centralizzato in alto a destra
    body += pipe([[858, 56], [286, 56]], supT, supT, { marker: true });
    body += `<rect x="748" y="42" width="22" height="28" rx="4" fill="var(--cp-danger)"/>`;
    body += `<text class="svg-label svg-temp" x="780" y="34" font-size="12" text-anchor="middle">${isSummer ? 'Mandata ~14 °C' : 'Mandata ~43 °C'}</text>`;

    if (isCompare) {
      // Box confronto schema tipo n.9 vs reale
      body += `<rect x="576" y="30" width="154" height="52" rx="9" fill="var(--cp-accent-soft)" stroke="var(--cp-accent)" stroke-dasharray="5 3" stroke-width="1.8"/>`;
      body += `<text class="svg-label svg-temp" x="653" y="51" font-size="11" text-anchor="middle">Schema tipo: Valv. n.9</text>`;
      body += `<text class="svg-label svg-sub" x="653" y="69" font-size="10.5" text-anchor="middle">prima dello stacco a T</text>`;
    }

    // Ramo 1 (sinistro): Mandata diretta Deumidificatori + TECH
    body += pipe([[286, 56], [116, 56], [116, 206]], supT, supT, { dim: !isSummer && !isCompare });
    body += pipe([[116, 206], [116, 444]], supT, supT, { dim: !isSummer, marker: isSummer });
    // Testina TECH squadrata inclinata
    body += `<g transform="translate(116 206) rotate(-25)"><rect class="machine-card" x="-26" y="-22" width="52" height="40" rx="6"/>` +
      `<rect x="-10" y="8" width="20" height="6" rx="2" fill="var(--cp-${isSummer ? 'success' : 'danger'})"/>` +
      `<text class="svg-label svg-temp" x="0" y="-2" font-size="11" text-anchor="middle">TECH</text></g>`;
    body += badge(116, 252, isSummer ? '230V ON · Aperta' : 'NC · Chiusa', isSummer ? 'success' : 'muted');

    // Ramo 2 (secondo da sx): Miscelatrice 3 vie SAUTER + Taco ES2 + Pozzetto NTC
    body += pipe([[286, 56], [248, 56], [248, 132]], supT, supT);
    // Ricircolo ("Rimescolamento") dal tubo 3 (Ritorno pannelli) dentro la 3-vie SAUTER
    body += pipe([[364, 444], [364, 152], [268, 152]], retT, retT, { thin: true, speed: 36, marker: true });
    body += badge(326, 126, '🔄 Rimescolamento', 'accent', 124);
    // Corpo 3 vie + cilindro bianco SAUTER
    body += `<circle class="machine-sub" cx="248" cy="152" r="20"/>`;
    body += `<rect class="machine-card" x="226" y="86" width="44" height="48" rx="14"/>`;
    body += `<text class="svg-label svg-temp" x="248" y="114" font-size="10.5" text-anchor="middle">SAUTER</text>`;
    // Mandata miscelata verso Taco ES2 e giù al tubo 2
    body += pipe([[248, 172], [248, 444]], mixT, mixT, { marker: true });
    // Circolatore nero Taco ES2
    body += `<rect class="machine-card" x="212" y="218" width="72" height="72" rx="12"/>`;
    body += impeller(248, 254, 21, 1.8);
    body += `<circle cx="273" cy="229" r="5" fill="var(--cp-success)"/>`;
    body += `<text class="svg-label svg-temp" x="248" y="307" font-size="11.5" text-anchor="middle">Taco ES2</text>`;
    // Pozzetto NTC mandata sotto Taco ES2
    body += `<rect x="240" y="326" width="28" height="12" rx="3" fill="var(--cp-warning)"/>`;
    body += pipe([[268, 332], [455, 332], [455, 160]], 'accent', 'accent', { kind: 'bus', thin: true, speed: 44 });
    body += `<text class="svg-label svg-sub" x="314" y="324" font-size="11" text-anchor="middle">NTC Mandata</text>`;

    // Ritorno pannelli (tubo 3) e Ritorno RNW (tubo 4) verso Apator ELF 2
    body += pipe([[364, 250], [546, 250]], retT, retT, { thin: true });
    body += pipe([[476, 444], [476, 250], [546, 250]], retT, retT, { thin: true, dim: !isSummer });
    body += pipe([[546, 250], [858, 250]], retT, retT, { marker: true });

    // Contatore ovale inclinato Apator ELF 2 sul ritorno a destra
    body += `<g transform="translate(658 250) rotate(-18)"><rect class="machine-card" x="-48" y="-26" width="96" height="52" rx="24"/>` +
      `<rect class="machine-sub" x="-30" y="-13" width="46" height="24" rx="4"/>` +
      `<text class="svg-label svg-temp" x="-7" y="4" font-size="10.5" text-anchor="middle">ELF 2</text>` +
      `<circle cx="28" cy="0" r="6" fill="var(--cp-accent)"/></g>`;
    body += `<rect x="748" y="236" width="22" height="28" rx="4" fill="var(--cp-danger)"/>`;
    body += `<text class="svg-label svg-temp" x="782" y="226" font-size="12" text-anchor="middle">Ritorno Rete</text>`;

    // 4 valvole rosse inferiori + etichette reali sx -> dx
    for (const [vx, l1, l2] of [
      [116, '1 · Mand. RNW', isSummer ? '~14 °C' : 'Chiuso'],
      [248, '2 · Mand. Pann.', isSummer ? '19,0 °C' : '38,6 °C'],
      [364, '3 · Rit. Pann.', isSummer ? '~23 °C' : '~33 °C'],
      [476, '4 · Rit. RNW', isSummer ? '~19 °C' : 'Fermo']
    ]) {
      body += `<rect x="${vx - 12}" y="378" width="24" height="18" rx="4" fill="var(--cp-danger)"/>`;
      body += `<text class="svg-label svg-title" x="${vx}" y="416" font-size="11.5" text-anchor="middle">${esc(l1)}</text>`;
      body += `<text class="svg-label svg-temp" x="${vx}" y="433" font-size="11" text-anchor="middle">${esc(l2)}</text>`;
    }

    // Linea acqua fredda sanitaria a destra: rappresentata attenuata e chiaramente FUORI SCOPE
    body += `<g opacity=".42"><rect x="606" y="314" width="220" height="118" rx="10" fill="var(--cp-surface-soft)" stroke="var(--cp-border-strong)" stroke-width="1.5" stroke-dasharray="6 4"/>` +
      `<text class="svg-label svg-temp" x="716" y="338" font-size="10.5" text-anchor="middle">NON IN SCOPE TERMICO</text>` +
      `<circle class="machine-sub" cx="716" cy="374" r="18"/>` +
      `<text class="svg-label svg-sub" x="716" y="378" font-size="9.5" text-anchor="middle">m³ Potab.</text>` +
      `<text class="svg-label svg-sub" x="716" y="416" font-size="10.5" text-anchor="middle">Acqua sanitaria ai rubinetti</text></g>`;

    focus += organBox(0, 270, 34, 574, 52) + organBox(1, 72, 48, 88, 392) + organBox(2, 204, 80, 96, 268) +
      organBox(3, 74, 370, 442, 72) + organBox(4, 608, 314, 238, 126);
    pins += pin(0, 412, 56) + pin(1, 78, 152) + pin(2, 198, 212) + pin(3, 528, 392) + pin(4, 650, 344);
  }

  // 2. VALVOLA MISCELATRICE 3 VIE + ATTUATORE SAUTER
  else if (machineId === 'valvola_sauter') {
    const isSummer = modeIdx === 1;
    const isPWM = modeIdx === 2;
    const priT = isSummer ? 'link' : 'danger';
    const recT = isSummer ? 'warning' : 'link';
    const outT = isSummer ? 'link' : 'danger';
    const stemShift = isSummer ? 14 : 7;

    // Cilindro SAUTER superiore in spaccato
    body += `<rect class="machine-card" x="288" y="24" width="224" height="196" rx="28"/>`;
    body += `<text class="svg-label svg-title" x="400" y="50" font-size="15" text-anchor="middle">Attuatore Termico SAUTER AXT</text>`;
    // Pastiglia PTC + Capsula a cera
    body += `<rect x="358" y="68" width="84" height="24" rx="6" fill="var(--cp-danger)" fill-opacity=".25" stroke="var(--cp-danger)" stroke-width="1.8"/>`;
    body += `<text class="svg-label svg-temp" x="400" y="84" font-size="11.5" text-anchor="middle">PTC 2,5–3 W</text>`;
    body += `<g data-recip="1" data-dx="0" data-dy="${isPWM ? 6 : 2}">` +
      `<rect x="366" y="96" width="68" height="54" rx="10" fill="var(--cp-warning)" fill-opacity=".34" stroke="var(--cp-warning)" stroke-width="2"/>` +
      `<text class="svg-label svg-title" x="400" y="127" font-size="12" text-anchor="middle">Cera espansiva</text>` +
      `<rect x="393" y="150" width="14" height="${112 + stemShift}" rx="4" fill="var(--cp-accent)"/>` +
      `<polygon points="374,${262 + stemShift} 426,${262 + stemShift} 414,${286 + stemShift} 386,${286 + stemShift}" fill="var(--cp-accent)"/></g>`;
    // Molla antagonista
    body += `<path d="M342 158l16 8l-16 8l16 8l-16 8l16 8M458 158l-16 8l16 8l-16 8l16 8l-16 8" fill="none" stroke="var(--cp-border-strong)" stroke-width="2.4"/>`;
    body += `<rect class="machine-sub" x="342" y="216" width="116" height="22" rx="5"/>`;
    body += `<text class="svg-label svg-temp" x="400" y="231" font-size="11" text-anchor="middle">Ghiera M30×1,5 · 4,5 mm</text>`;

    // Corpo valvola miscelatrice a 3 vie (A + B -> AB)
    body += `<rect class="machine-card" x="284" y="238" width="232" height="122" rx="18"/>`;
    // Porta A sinistra: Primaria dal condominio
    body += pipe([[52, 272], [368, 272]], priT, priT, { marker: true, speed: isSummer ? 36 : 58 });
    body += `<text class="svg-label svg-title" x="148" y="248" font-size="13" text-anchor="middle">Via A · Primaria Rete</text>`;
    body += `<text class="svg-label svg-temp" x="148" y="302" font-size="13" text-anchor="middle">${isSummer ? '~14,0 °C (Fredda)' : '~43,0 °C (Calda)'}</text>`;

    // Porta B destra: Ricircolo dal ritorno pannelli
    body += pipe([[828, 304], [432, 304]], recT, recT, { marker: true, speed: isSummer ? 54 : 34 });
    body += `<text class="svg-label svg-title" x="724" y="280" font-size="13" text-anchor="middle">Via B · Ricircolo Ritorno</text>`;
    body += `<text class="svg-label svg-temp" x="724" y="332" font-size="13" text-anchor="middle">${isSummer ? '~23,0 °C (Tiepida)' : '~33,0 °C (Ritorno)'}</text>`;

    // Porta AB in basso: Mandata miscelata + Sonda NTC -> PI loop
    body += pipe([[400, 322], [400, 444]], outT, outT, { marker: true });
    body += `<rect x="388" y="392" width="38" height="14" rx="4" fill="var(--cp-warning)"/>`;
    body += `<text class="svg-label svg-title" x="246" y="428" font-size="13.5" text-anchor="middle">Via AB · Mandata Miscelata</text>`;
    body += `<text class="svg-label svg-temp" x="598" y="428" font-size="13.5" text-anchor="middle">${isSummer ? 'Setpoint 19,0 °C (> 11,7 °C rugiada)' : 'Climatica 38,6 °C (a 5,6 °C est.)'}</text>`;

    // Anello retroazione PI a destra
    body += `<rect class="machine-card" x="596" y="54" width="242" height="142" rx="14"/>`;
    body += `<text class="svg-label svg-title" x="717" y="82" font-size="13.5" text-anchor="middle">Regolatore PI Domo (PLC P13)</text>`;
    body += `<text class="svg-label svg-temp" x="717" y="108" font-size="12" text-anchor="middle">Banda P = 50 · Ti = 300 s</text>`;
    body += `<text class="svg-label svg-sub" x="717" y="132" font-size="11.5" text-anchor="middle">${isSummer ? 'T_set = max(19 °C, T_rugiada)' : 'T_set = 42 − 0,6 × T_esterna'}</text>`;
    body += badge(717, 166, isPWM ? 'Impulsi PWM su PTC' : 'Correzione continua errore ΔT', 'accent', 206);
    body += pipe([[426, 399], [566, 399], [566, 152], [596, 152]], 'accent', 'accent', { kind: 'bus', thin: true, marker: true });
    body += pipe([[596, 82], [512, 82]], 'accent', 'accent', { kind: 'power', thin: true, marker: true });

    focus += organBox(0, 348, 60, 104, 98) + organBox(1, 326, 150, 148, 88) +
      organBox(2, 276, 236, 248, 130) + organBox(3, 588, 46, 258, 158);
    pins += pin(0, 322, 88) + pin(1, 482, 184) + pin(2, 268, 336) + pin(3, 616, 42);
  }

  // 3. CIRCOLATORE ELETTRONICO TACO ES2
  else if (machineId === 'pompa_taco') {
    const waiting = modeIdx === 1;
    const rpm = waiting ? 0 : 2.2;

    // Tubazione verticale mandata pannelli + chiocciola
    body += pipe([[238, 28], [238, 232], [238, 442]], 'danger', 'danger', { animated: !waiting, speed: 62, marker: !waiting, dim: waiting });
    body += `<rect x="190" y="148" width="96" height="168" rx="24" fill="var(--cp-warning)" fill-opacity=".16" stroke="var(--cp-border-strong)" stroke-width="2.2"/>`;
    body += impeller(238, 232, 32, rpm);

    // Corpo motore ECM + camicia rotore bagnato
    body += `<rect class="machine-card" x="286" y="122" width="276" height="220" rx="18"/>`;
    body += `<rect class="machine-sub" x="316" y="140" width="214" height="38" rx="7"/>`;
    body += `<rect class="machine-sub" x="316" y="286" width="214" height="38" rx="7"/>`;
    body += `<text class="svg-label svg-sub" x="423" y="164" font-size="12" text-anchor="middle">Statore ECM avvolto a secco (4,3–40 W)</text>`;
    // Camicia di separazione inox/composito con rotore PM bagnato
    body += `<rect x="286" y="190" width="252" height="84" rx="12" fill="var(--cp-link)" fill-opacity=".16" stroke="var(--cp-accent)" stroke-width="2.6" stroke-dasharray="7 3"/>`;
    body += `<line x1="238" y1="232" x2="526" y2="232" stroke="var(--cp-border-strong)" stroke-width="5"/>`;
    body += `<rect class="plate-pack" x="308" y="218" width="14" height="28" rx="3"/><rect class="plate-pack" x="506" y="218" width="14" height="28" rx="3"/>`;
    body += `<g data-pulse="1" data-cx="414" data-cy="232" data-amp="${waiting ? 0 : 0.03}"><rect class="tag-pill-bg" x="342" y="206" width="144" height="52" rx="9"/>` +
      `<text class="svg-label svg-title" x="414" y="236" font-size="12.5" text-anchor="middle">Rotore PM bagnato</text></g>`;
    body += `<text class="svg-label svg-sub" x="423" y="310" font-size="11.5" text-anchor="middle">Albero e cuscinetti in ceramica lubrificati ad acqua</text>`;

    // Scatola inverter frontale con manopola e foglia verde
    body += `<rect class="machine-card" x="562" y="106" width="184" height="252" rx="18"/>`;
    body += `<circle cx="654" cy="186" r="32" class="machine-sub"/><line x1="654" y1="186" x2="674" y2="168" stroke="var(--cp-accent)" stroke-width="3.5" stroke-linecap="round"/>`;
    body += `<circle cx="716" cy="140" r="8" fill="var(--cp-${waiting ? 'warning' : 'success'})"/>`;
    body += `<text class="svg-label svg-title" x="654" y="242" font-size="14" text-anchor="middle">Taco ES2 Inverter</text>`;
    body += `<text class="svg-label svg-temp" x="654" y="266" font-size="12" text-anchor="middle">${waiting ? 'ATTESA RITARDO 60 s' : 'Δp-c / Δp-v ATTIVO'}</text>`;
    body += relaySwitch(615, 294, 'P13 · OUT1', !waiting, 'success');

    // Pozzetto sonda NTC mandata subito sotto la pompa
    body += `<rect x="228" y="366" width="36" height="14" rx="4" fill="var(--cp-warning)"/>`;
    body += `<text class="svg-label svg-temp" x="122" y="378" font-size="12" text-anchor="middle">Pozzetto NTC Mandata</text>`;
    body += `<text class="svg-label svg-title" x="120" y="76" font-size="13" text-anchor="middle">Da valvola SAUTER</text>`;
    body += `<text class="svg-label svg-title" x="120" y="424" font-size="13" text-anchor="middle">Verso Collettori P13/P14</text>`;

    focus += organBox(0, 556, 100, 196, 264) + organBox(1, 308, 134, 230, 198) +
      organBox(2, 282, 184, 262, 96) + organBox(3, 182, 142, 112, 248);
    pins += pin(0, 760, 186) + pin(1, 423, 106) + pin(2, 414, 272) + pin(3, 168, 232);
  }

  // 4. VALVOLA ON/OFF ACQUA REFRIGERATA TECH 230V NC
  else if (machineId === 'valvola_tech') {
    const open = modeIdx === 1;
    const lift = open ? -16 : 0;

    // Tubo sinistro mandata deumidificatori (14-15 °C)
    body += pipe([[140, 250], [412, 250]], 'link', 'link', { animated: open, dim: !open });
    body += pipe([[468, 250], [780, 250]], 'link', 'link', { animated: open, marker: open, dim: !open });
    body += `<rect class="machine-card" x="372" y="212" width="136" height="76" rx="14"/>`;
    body += `<path d="M412 250h20M448 250h20" stroke="var(--cp-border-strong)" stroke-width="4"/>`;

    // Testina squadrata bianca TECH sopra la sede
    body += `<rect class="machine-card" x="348" y="42" width="184" height="154" rx="14"/>`;
    body += `<text class="svg-label svg-title" x="440" y="68" font-size="15" text-anchor="middle">TECH · 230 V · 2,5 W · NC</text>`;
    body += `<rect x="398" y="84" width="84" height="22" rx="5" fill="var(--cp-${open ? 'danger' : 'border'})" fill-opacity=".28" stroke="var(--cp-${open ? 'danger' : 'border-strong'})" stroke-width="1.6"/>`;
    body += `<text class="svg-label svg-temp" x="440" y="99" font-size="11" text-anchor="middle">${open ? 'PTC 230V CALDO' : 'PTC 0V FREDDO'}</text>`;

    // Capsula cera + molla + otturatore
    body += `<g transform="translate(0 ${lift})">` +
      `<rect x="408" y="112" width="64" height="42" rx="8" fill="var(--cp-warning)" fill-opacity=".35" stroke="var(--cp-warning)" stroke-width="2"/>` +
      `<rect x="433" y="154" width="14" height="86" rx="4" fill="var(--cp-accent)"/>` +
      `<rect x="418" y="236" width="44" height="16" rx="5" fill="var(--cp-${open ? 'success' : 'danger'})"/></g>`;
    body += `<path d="M382 126l14 7l-14 7l14 7l-14 7M498 126l-14 7l14 7l-14 7l14 7" fill="none" stroke="var(--cp-border-strong)" stroke-width="2.2"/>`;
    body += `<rect class="machine-sub" x="392" y="196" width="96" height="18" rx="4"/>`;

    // Box comando PLC P13·OUT2 vs P14
    body += `<rect class="machine-card" x="590" y="52" width="250" height="142" rx="14"/>`;
    body += `<text class="svg-label svg-title" x="715" y="78" font-size="13" text-anchor="middle">Comando Valvola Cool</text>`;
    body += relaySwitch(676, 102, 'P13 · OUT2', open, 'success');
    body += `<text class="svg-label svg-sub" x="715" y="162" font-size="11.5" text-anchor="middle">P14 RNW1/RNW2: Valv. Cool = 0</text>`;
    body += `<text class="svg-label svg-temp" x="715" y="180" font-size="11" text-anchor="middle">Verifica consenso da solo P14</text>`;
    body += pipe([[676, 122], [532, 122]], open ? 'accent' : 'border-strong', open ? 'accent' : 'border-strong', { kind: 'power', thin: true, animated: open, dim: !open });

    body += `<text class="svg-label svg-title" x="210" y="220" font-size="13" text-anchor="middle">Da T superiore (~14 °C)</text>`;
    body += `<text class="svg-label svg-title" x="676" y="220" font-size="13" text-anchor="middle">Verso i 3 RNW 411 (P13+P14)</text>`;
    body += badge(440, 326, open ? 'Passaggio libero (~240 l/h cad.)' : 'Sede sbarrata dalla molla NC', open ? 'success' : 'muted', 236);

    focus += organBox(0, 390, 78, 100, 34) + organBox(1, 374, 110, 132, 86) +
      organBox(2, 366, 206, 148, 88) + organBox(3, 584, 46, 262, 154);
    pins += pin(0, 330, 95) + pin(1, 330, 152) + pin(2, 346, 250) + pin(3, 608, 42);
  }

  // 5. CONTATORE ENERGIA TERMICA APATOR ELF 2
  else if (machineId === 'contatore_elf2') {
    const isCool = modeIdx === 1;
    const supT = isCool ? 'link' : 'danger';
    const retT = isCool ? 'warning' : 'link';

    // Tubo superiore mandata con pozzetto sonda Pt500
    body += pipe([[70, 92], [810, 92]], supT, supT, { marker: true });
    body += `<rect x="266" y="82" width="24" height="34" rx="5" fill="var(--cp-danger)"/>`;
    body += `<text class="svg-label svg-title" x="136" y="68" font-size="13" text-anchor="middle">Mandata Condominio</text>`;
    body += `<text class="svg-label svg-temp" x="386" y="68" font-size="12.5" text-anchor="middle">Pt500 T_mand = ${isCool ? '14,20 °C' : '42,80 °C'}</text>`;

    // Tubo inferiore ritorno comune con camera turbina ELF 2
    body += pipe([[810, 356], [496, 356]], retT, retT);
    body += pipe([[344, 356], [70, 356]], retT, retT, { marker: true });
    body += `<rect class="machine-card" x="344" y="314" width="152" height="84" rx="18"/>`;
    body += impeller(420, 356, 28, 2.0);
    body += `<rect x="468" y="324" width="16" height="28" rx="4" fill="var(--cp-link)"/>`;
    body += `<text class="svg-label svg-temp" x="646" y="330" font-size="12.5" text-anchor="middle">Pt500 T_rit = ${isCool ? '19,40 °C' : '35,10 °C'}</text>`;
    body += `<text class="svg-label svg-title" x="176" y="330" font-size="13" text-anchor="middle">Ritorno al Centralizzato</text>`;

    // Bobine ad induzione sopra il disco amagnetico
    body += `<rect class="machine-sub" x="386" y="278" width="68" height="32" rx="7"/>`;
    body += `<text class="svg-label svg-temp" x="420" y="299" font-size="10.5" text-anchor="middle">Bobine Induttive</text>`;

    // Calcolatore ovale Apator ELF 2 al centro
    body += `<rect class="machine-card" x="264" y="138" width="312" height="126" rx="46"/>`;
    body += `<rect class="machine-sub" x="302" y="160" width="194" height="58" rx="8"/>`;
    body += `<text class="svg-label svg-temp" x="399" y="184" font-size="14" text-anchor="middle">${isCool ? '❄ 0418,6 kWh FREDDO' : '🔥 1842,4 kWh CALDO'}</text>`;
    body += `<text class="svg-label svg-sub" x="399" y="205" font-size="11.5" text-anchor="middle">ΔT = ${isCool ? '−5,20 K' : '+7,70 K'} · Q = 0,48 m³/h</text>`;
    body += `<circle cx="532" cy="189" r="14" fill="var(--cp-accent)"/><text class="svg-label" x="532" y="194" font-size="11" font-weight="700" style="fill:var(--cp-accent-fg)" text-anchor="middle">SET</text>`;
    body += `<text class="svg-label svg-title" x="420" y="248" font-size="12.5" text-anchor="middle">Apator ELF 2 · Campionamento 6 s · Risol. 0,001 °C</text>`;

    // Cavi sonde Pt500 saldati e uscita telelettura
    body += pipe([[278, 116], [278, 174], [302, 174]], 'danger', 'danger', { kind: 'bus', thin: true });
    body += pipe([[476, 324], [516, 324], [516, 256]], 'link', 'link', { kind: 'bus', thin: true });
    body += pipe([[576, 200], [776, 200]], 'accent', 'accent', { kind: 'bus', thin: true, marker: true });
    body += badge(712, 174, 'Telelettura condominiale', 'accent', 182);

    focus += organBox(0, 338, 274, 164, 130) + organBox(1, 256, 74, 274, 286) +
      organBox(2, 258, 132, 324, 138, 46) + organBox(3, 576, 156, 224, 62);
    pins += pin(0, 324, 356) + pin(1, 244, 92) + pin(2, 244, 200) + pin(3, 804, 200);
  }

  // 6. COLLETTORI RBM E TESTINE SERIE 306 (DISPOSIZIONE REALE: RITORNO SOPRA, MANDATA SOTTO)
  else if (machineId === 'collettore_rbm') {
    const isSummer = modeIdx === 1;
    const isZoom = modeIdx === 2;

    if (!isZoom) {
      // Cassetta metallica reale Piano 13 a 7 vie
      body += `<rect class="machine-card" x="44" y="22" width="792" height="422" rx="16"/>`;
      body += `<text class="svg-label svg-title" x="440" y="48" font-size="14" text-anchor="middle">Cassetta Reale Collettore RBM (P13: 7 vie mostrate · P14: 5 vie analoghe)</text>`;

      // BARRA SUPERIORE = RITORNO (Valvola BLU a sinistra + 7 testine bianche RBM sopra!)
      body += `<rect x="148" y="138" width="576" height="32" rx="6" fill="var(--cp-text)" fill-opacity=".86"/>`;
      body += `<rect x="102" y="134" width="44" height="40" rx="6" fill="var(--cp-surface-soft)" stroke="var(--cp-border-strong)" stroke-width="2"/>`;
      body += `<rect x="108" y="114" width="32" height="14" rx="4" fill="var(--cp-link)"/>`;
      body += `<text class="svg-label svg-temp" x="80" y="158" font-size="11.5" text-anchor="middle">RITORNO</text>`;
      body += pipe([[102, 154], [22, 154]], isSummer ? 'warning' : 'link', isSummer ? 'warning' : 'link', { thin: true, marker: true });

      // BARRA INFERIORE = MANDATA (Valvola ROSSA a sinistra + 7 flussometri trasparenti sopra!)
      body += `<rect x="148" y="328" width="576" height="32" rx="6" fill="var(--cp-text)" fill-opacity=".86"/>`;
      body += `<rect x="102" y="324" width="44" height="40" rx="6" fill="var(--cp-surface-soft)" stroke="var(--cp-border-strong)" stroke-width="2"/>`;
      body += `<rect x="108" y="304" width="32" height="14" rx="4" fill="var(--cp-danger)"/>`;
      body += `<text class="svg-label svg-temp" x="80" y="348" font-size="11.5" text-anchor="middle">MANDATA</text>`;
      body += pipe([[22, 344], [102, 344]], isSummer ? 'link' : 'danger', isSummer ? 'link' : 'danger', { thin: true, marker: true });

      // Gruppi sfiato aria + scarico a destra
      body += `<rect class="machine-sub" x="728" y="118" width="28" height="68" rx="6"/><circle cx="742" cy="114" r="6" fill="var(--cp-danger)"/>`;
      body += `<rect class="machine-sub" x="728" y="308" width="28" height="68" rx="6"/><circle cx="742" cy="304" r="6" fill="var(--cp-surface-soft)" stroke="var(--cp-border-strong)"/>`;
      body += `<text class="svg-label svg-sub" x="786" y="246" font-size="11.5" text-anchor="middle">Sfiati aria +</text>`;
      body += `<text class="svg-label svg-sub" x="786" y="262" font-size="11.5" text-anchor="middle">scarichi</text>`;

      // 7 circuiti reali: S, S, S, S, B.1, C.1, C.1
      const loops = [
        ['S', 'OUT8', true], ['S', 'OUT8', true], ['S', 'OUT8', true], ['S', 'OUT8', true],
        ['B.1', 'OUT9', !isSummer && false], // in mode 0 solo Sala attiva per mostrare differenza; in mode 1 Bagno1 bloccato!
        ['C.1', 'OUT11', isSummer], ['C.1', 'OUT11', isSummer]
      ];
      loops.forEach(([code, outLbl, open], idx) => {
        const cx = 192 + idx * 78;
        const active = modeIdx === 0 ? code === 'S' : (code !== 'B.1');
        const flowT = isSummer ? 'link' : 'danger';
        // Tubi blu verso pavimento
        body += `<line x1="${cx - 10}" y1="170" x2="${cx - 10}" y2="438" stroke="var(--cp-link)" stroke-width="6" opacity="${active ? '.85' : '.32'}"/>`;
        body += `<line x1="${cx + 10}" y1="360" x2="${cx + 10}" y2="438" stroke="var(--cp-link)" stroke-width="6" opacity="${active ? '.85' : '.32'}"/>`;
        if (active) {
          body += pipe([[cx + 10, 360], [cx + 10, 434], [cx - 10, 434], [cx - 10, 170]], flowT, isSummer ? 'warning' : 'link', { thin: true, speed: 46, exchangeIdx: [1, 2] });
        }
        // Testina bianca RBM in alto
        body += `<rect class="machine-card" x="${cx - 24}" y="74" width="48" height="54" rx="7"/>`;
        body += `<rect x="${cx - 16}" y="128" width="32" height="10" rx="2" fill="var(--cp-warning)"/>`;
        body += `<text class="svg-label svg-title" x="${cx}" y="95" font-size="11" text-anchor="middle">△rbm</text>`;
        // Finestrella indicatore rosso (alto se aperta, basso se chiusa)
        body += `<rect x="${cx - 9}" y="106" width="18" height="12" rx="2" fill="var(--cp-surface-soft)" stroke="var(--cp-border-strong)"/>`;
        body += `<rect x="${cx - 7}" y="${active ? 107 : 113}" width="14" height="4.5" fill="var(--cp-${active ? 'danger' : 'border-strong'})"/>`;
        body += `<text class="svg-label svg-temp" x="${cx}" y="67" font-size="11" text-anchor="middle">${code}·${outLbl}</text>`;

        // Flussometro trasparente + ghiera bianca in basso sulla mandata
        body += `<rect class="machine-card" x="${cx - 14}" y="296" width="28" height="32" rx="4"/>`;
        body += `<rect x="${cx - 8}" y="266" width="16" height="30" rx="3" fill="var(--cp-surface)" stroke="var(--cp-border-strong)" stroke-width="1.5"/>`;
        body += `<rect x="${cx - 6}" y="${active ? 284 : 270}" width="12" height="4" fill="var(--cp-danger)"/>`;
      });

      focus += organBox(0, 96, 260, 634, 108) + organBox(1, 96, 128, 634, 52) +
        organBox(2, 162, 56, 540, 76) + organBox(3, 722, 104, 42, 278) + organBox(4, 158, 366, 548, 74);
      pins += pin(0, 124, 382) + pin(1, 124, 192) + pin(2, 152, 88) + pin(3, 742, 240) + pin(4, 440, 418);
    } else {
      // Modo 3: Spaccato ingrandito singola Testina RBM 306.00.02 + Flussometro
      body += `<rect class="machine-card" x="96" y="34" width="310" height="398" rx="18"/>`;
      body += `<text class="svg-label svg-title" x="251" y="62" font-size="15" text-anchor="middle">Testina RBM 306.00.02 (Ritorno)</text>`;
      body += `<rect x="196" y="84" width="110" height="24" rx="6" fill="var(--cp-danger)" fill-opacity=".26" stroke="var(--cp-danger)"/>`;
      body += `<text class="svg-label svg-temp" x="251" y="100" font-size="11.5" text-anchor="middle">PTC 230 Vac · 2,5 W</text>`;
      body += `<g data-recip="1" data-dx="0" data-dy="-8">` +
        `<rect x="208" y="116" width="86" height="58" rx="10" fill="var(--cp-warning)" fill-opacity=".35" stroke="var(--cp-warning)" stroke-width="2"/>` +
        `<text class="svg-label svg-title" x="251" y="149" font-size="12" text-anchor="middle">Cera termostatica</text>` +
        `<rect x="152" y="142" width="26" height="14" rx="3" fill="var(--cp-danger)"/>` +
        `<rect x="244" y="174" width="14" height="128" rx="4" fill="var(--cp-accent)"/>` +
        `<rect x="226" y="302" width="50" height="16" rx="5" fill="var(--cp-accent)"/></g>`;
      body += `<text class="svg-label svg-sub" x="156" y="132" font-size="11" text-anchor="middle">Finestra rossa</text>`;
      body += `<text class="svg-label svg-sub" x="251" y="232" font-size="11.5" text-anchor="middle">Corsa 4 mm · Molla 110 N · ~3 min</text>`;
      body += pipe([[251, 420], [251, 332], [386, 332]], 'link', 'link', { marker: true });

      body += `<rect class="machine-card" x="474" y="34" width="310" height="398" rx="18"/>`;
      body += `<text class="svg-label svg-title" x="629" y="62" font-size="15" text-anchor="middle">Flussometro 0–4 L/min (Mandata)</text>`;
      body += `<rect x="594" y="96" width="70" height="156" rx="10" fill="var(--cp-surface)" stroke="var(--cp-border-strong)" stroke-width="2"/>`;
      for (let i = 0; i <= 4; i++) {
        const gy = 118 + i * 28;
        body += `<line x1="604" y1="${gy}" x2="622" y2="${gy}" stroke="var(--cp-text-muted)" stroke-width="1.5"/>` +
          `<text class="svg-label svg-temp" x="642" y="${gy + 4}" font-size="11" text-anchor="middle">${i} L</text>`;
      }
      body += `<g data-recip="1" data-dx="0" data-dy="6"><rect x="602" y="168" width="54" height="10" rx="3" fill="var(--cp-danger)"/></g>`;
      body += `<rect class="machine-sub" x="580" y="252" width="98" height="34" rx="6"/>`;
      body += `<text class="svg-label svg-temp" x="629" y="274" font-size="11.5" text-anchor="middle">Ghiera taratura</text>`;
      body += pipe([[494, 332], [629, 332], [629, 420]], 'danger', 'danger', { marker: true });

      focus += organBox(0, 566, 86, 126, 212) + organBox(1, 190, 286, 126, 72) + organBox(2, 138, 78, 178, 126);
      pins += pin(0, 718, 174) + pin(1, 174, 318) + pin(2, 332, 126);
    }
  }

  // 7. PAVIMENTO RADIANTE (KILMA SUPER STRONG + MASSETTO)
  else if (machineId === 'pavimento_radiante') {
    const isSummer = modeIdx === 1;
    const inT = isSummer ? 'link' : 'danger';
    const outT = isSummer ? 'warning' : 'link';

    // Ambiente sopra il pavimento + soglia rugiada
    body += `<rect class="machine-card" x="64" y="28" width="752" height="168" rx="16"/>`;
    body += `<text class="svg-label svg-title" x="440" y="60" font-size="16" text-anchor="middle">${isSummer ? 'Ambiente Estivo: 24,5 °C · Umidità controllata dagli RNW 411' : 'Ambiente Invernale: 21,5 °C · Calore radiante uniforme'}</text>`;
    if (isSummer) {
      body += `<line x1="94" y1="154" x2="786" y2="154" stroke="var(--cp-link)" stroke-width="2" stroke-dasharray="6 4"/>`;
      body += badge(440, 118, 'Superficie pavimento ~20,5 °C  >  Punto di rugiada 11,7 °C ⇒ ZERO CONDENSA', 'success', 490);
    } else {
      body += badge(440, 118, 'Superficie pavimento ~26 °C · Volano termico ad alta inerzia nel massetto', 'accent', 460);
    }

    // Frecce scambio termico verticali
    for (const hx of [180, 310, 440, 570, 700]) {
      body += isSummer ? heatWave(hx, 146, hx, 218) : heatWave(hx, 218, hx, 146);
    }

    // Strato rivestimento + Massetto cementizio + Tubi Hi-Performance Plus + Isolante bugnato Kilma
    body += `<rect x="64" y="212" width="752" height="22" rx="4" fill="var(--cp-warning)" fill-opacity=".32" stroke="var(--cp-border-strong)"/>`;
    body += `<text class="svg-label svg-temp" x="730" y="227" font-size="11" text-anchor="middle">Parquet / Gres</text>`;

    body += `<rect class="machine-sub" x="64" y="234" width="752" height="118" rx="6"/>`;
    body += `<text class="svg-label svg-sub" x="440" y="256" font-size="12" text-anchor="middle">Massetto termoconduttivo (accumula energia e smorza il comando On/Off delle testine)</text>`;

    // Serpentina a chiocciola vista in sezione/prospettiva con transizione progressiva lungo l'intero percorso
    const coil = [[44, 286], [156, 286], [732, 286], [732, 322], [156, 322], [44, 322]];
    body += pipe(coil, inT, outT, { speed: 48, marker: true, exchangeIdx: [1, 4] });
    [200, 320, 440, 560, 680].forEach((tx, idx) => {
      body += `<circle cx="${tx}" cy="286" r="10" style="fill:${mixToneCss(inT, outT, 0.06 + idx * 0.09)}" stroke="var(--cp-surface)" stroke-width="2.2"/>`;
      body += `<circle cx="${tx + 56}" cy="322" r="10" style="fill:${mixToneCss(inT, outT, 0.94 - idx * 0.09)}" stroke="var(--cp-surface)" stroke-width="2.2"/>`;
    });

    // Pannello isolante bugnato Kilma Super Strong + Solaio
    body += `<rect class="plate-pack" x="64" y="352" width="752" height="52" rx="8"/>`;
    for (let bx = 96; bx <= 784; bx += 48) {
      body += `<rect x="${bx}" y="344" width="22" height="14" rx="4" fill="var(--cp-accent-soft)" stroke="var(--cp-accent)"/>`;
    }
    body += `<text class="svg-label svg-title" x="440" y="384" font-size="13" text-anchor="middle">Pannello isolante bugnato RBM Kilma Super Strong (blocca dispersioni verso il basso)</text>`;
    body += `<rect x="64" y="408" width="752" height="32" rx="4" fill="var(--cp-surface-soft)" stroke="var(--cp-border)"/>`;
    body += `<text class="svg-label svg-sub" x="440" y="429" font-size="12" text-anchor="middle">Solaio strutturale interpiano (P13 / P14)</text>`;

    focus += organBox(0, 58, 340, 764, 68) + organBox(1, 58, 272, 764, 66) +
      organBox(2, 58, 232, 764, 120) + organBox(3, 58, 24, 764, 210);
    pins += pin(0, 108, 378) + pin(1, 108, 304) + pin(2, 788, 280) + pin(3, 108, 118);
  }

  // 8. DEUMIDIFICATORE CANALIZZATO RDZ RNW 411 (4 CIRCUITI FISICI ACCOPPIATI)
  else if (machineId === 'deumidificatore_rnw') {
    const isIso = modeIdx === 0;
    const isInt = modeIdx === 1;
    const isWarmWater = modeIdx === 2;
    const isDefrost = modeIdx === 3;
    const compOn = isIso || isInt;
    const fanRpm = isInt ? 2.8 : 1.7;

    // Cassa orizzontale da controsoffitto RNW 411
    body += `<rect class="machine-card" x="78" y="48" width="724" height="310" rx="18"/>`;
    body += `<text class="svg-label svg-title" x="440" y="74" font-size="14.5" text-anchor="middle">RDZ RNW 411 · Unità Orizzontale Controsoffitto (${isInt ? '300 m³/h · Integrazione' : '200 m³/h · Ricircolo'})</text>`;

    // Flusso ARIA da sinistra (ripresa 26 °C 65% UR) a destra (mandata bocchette)
    const airOutTone = isInt ? 'link' : (isIso ? 'success' : 'warning');
    body += pipe([[16, 188], [864, 188]], 'warning', airOutTone, { kind: 'air', speed: isInt ? 78 : 50, marker: true });
    body += `<text class="svg-label svg-temp" x="52" y="152" font-size="12" text-anchor="middle">Ripresa</text>`;
    body += `<text class="svg-label svg-temp" x="52" y="168" font-size="11.5" text-anchor="middle">26° · 65%</text>`;
    body += `<text class="svg-label svg-temp" x="832" y="152" font-size="12" text-anchor="middle">${isInt ? 'Aria ~19 °C' : (isIso ? 'Aria ~26 °C' : 'Solo vent.')}</text>`;
    body += `<text class="svg-label svg-temp" x="832" y="168" font-size="11.5" text-anchor="middle">${compOn ? '~38% UR' : '65% UR'}</text>`;

    // 1) Filtro aria + Batteria acqua Pre-trattamento (2 ranghi)
    body += `<rect class="plate-pack" x="104" y="108" width="24" height="160" rx="5"/>`;
    body += `<text class="svg-label svg-sub" x="116" y="98" font-size="10.5" text-anchor="middle">Filtro</text>`;
    body += `<rect class="plate-pack" x="158" y="108" width="48" height="160" rx="7"/>`;
    body += `<text class="svg-label svg-temp" x="182" y="98" font-size="11" text-anchor="middle">Pre H₂O</text>`;

    // 2) Evaporatore frigorifero + Vaschetta gocce condensa
    body += `<rect x="256" y="108" width="56" height="160" rx="7" fill="var(--cp-${isDefrost ? 'warning' : 'link'})" fill-opacity=".22" stroke="var(--cp-${compOn ? 'link' : 'border-strong'})" stroke-width="2"/>`;
    body += `<text class="svg-label svg-temp" x="284" y="98" font-size="11" text-anchor="middle">${isDefrost ? 'Sbrinam.' : 'Evaporat.'}</text>`;
    body += `<path d="M244 274h84l-12 22h-60Z" fill="var(--cp-link)" fill-opacity=".28" stroke="var(--cp-link)" stroke-width="1.6"/>`;

    // 3) Compressore ermetico alternativo (in alto/vano frigo) + Condensatore
    body += `<rect class="machine-sub" x="356" y="294" width="168" height="54" rx="12"/>`;
    body += `<circle class="machine-card" cx="396" cy="321" r="20"/>`;
    body += `<g data-orbit="1" data-orbit-r="${compOn ? 3.5 : 0}" data-rpm="${compOn ? 2.0 : 0}"><circle cx="396" cy="321" r="9" fill="var(--cp-${compOn ? 'accent' : 'border-strong'})"/></g>`;
    body += `<path class="machine-card" d="M466 309L498 333V309L466 333Z"/>`;
    body += `<text class="svg-label svg-temp" x="440" y="344" font-size="10.5" text-anchor="middle">${compOn ? 'Comp. ON · EEV' : 'Comp. OFF'}</text>`;

    // Condensatore frigorifero
    body += `<rect x="386" y="108" width="56" height="160" rx="7" fill="var(--cp-danger)" fill-opacity="${compOn ? '.22' : '.06'}" stroke="var(--cp-${compOn ? 'danger' : 'border-strong'})" stroke-width="2"/>`;
    body += `<text class="svg-label svg-temp" x="414" y="98" font-size="11" text-anchor="middle">Condens.</text>`;
    // Anello refrigerante sigillato R134a/R290
    body += pipe([[284, 268], [284, 321], [376, 321]], 'link', 'link', { kind: 'ref', phase: 'vapour', thin: true, animated: compOn, dim: !compOn });
    body += pipe([[416, 321], [416, 268]], 'danger', 'danger', { kind: 'ref', phase: 'vapour', thin: true, animated: compOn, dim: !compOn });
    body += pipe([[430, 268], [430, 321], [498, 321]], 'danger', 'danger', { kind: 'ref', phase: 'liquid', thin: true, animated: compOn, dim: !compOn });
    body += pipe([[466, 321], [300, 321], [300, 268]], 'link', 'link', { kind: 'ref', phase: 'mixture', thin: true, animated: compOn, dim: !compOn });

    // 4) Batteria acqua Post-trattamento / Integrazione + Ventilatore centrifugo
    body += `<rect class="plate-pack" x="498" y="108" width="52" height="160" rx="7"/>`;
    body += `<text class="svg-label svg-temp" x="524" y="98" font-size="11" text-anchor="middle">Post H₂O</text>`;
    body += `<circle class="machine-card" cx="654" cy="188" r="48"/>`;
    body += impeller(654, 188, 34, fanRpm);
    body += `<text class="svg-label svg-temp" x="654" y="254" font-size="11.5" text-anchor="middle">${isInt ? 'Tap 2 · 300 m³/h' : 'Tap 5 · 200 m³/h'}</text>`;

    // Circuito Acqua dal Cavedio con serpentine visibili a cambio di colore progressivo dentro Pre H₂O e Post H₂O
    const wTone = isWarmWater ? 'danger' : 'link';
    const wOutTone = isWarmWater ? 'danger' : 'warning';
    body += pipe([[182, 16], [182, 120], [198, 120], [198, 164], [166, 164], [166, 208], [198, 208], [198, 252], [182, 252], [182, 396], [64, 396]],
      wTone, wOutTone, { thin: true, animated: true, marker: true, exchangeIdx: [1, 8] });
    body += pipe([[182, 54], [524, 54], [524, 120], [540, 120], [540, 164], [508, 164], [508, 208], [540, 208], [540, 252], [524, 252], [524, 396], [182, 396]],
      wTone, 'warning', { thin: true, animated: isInt, dim: !isInt, exchangeIdx: [2, 9] });
    body += `<text class="svg-label svg-temp" x="276" y="34" font-size="12" text-anchor="middle">${isWarmWater ? '⚠ Acqua 25,5 °C (>24 °C: blocco comp.!)' : (isInt ? 'Acqua ~15 °C · 2650 W tot.' : 'Acqua ~15 °C · ~240 l/h (1350 W)')}</text>`;

    // 5) Scarico condensa Ø14 con Sifone ad U verso PP32
    body += pipe([[284, 296], [284, 418], [326, 418], [326, 386], [368, 386], [368, 426], [568, 426]], 'link', 'link', { kind: 'condensate', animated: compOn || isDefrost, dim: !compOn && !isDefrost });
    body += `<text class="svg-label svg-title" x="676" y="430" font-size="12.5" text-anchor="middle">Sifone → Scarico Bagno PP32</text>`;

    focus += organBox(0, 98, 84, 116, 192) + organBox(1, 238, 84, 96, 218) +
      organBox(2, 350, 84, 180, 270) + organBox(3, 492, 84, 220, 192) + organBox(4, 268, 294, 316, 146);
    pins += pin(0, 142, 296) + pin(1, 326, 136) + pin(2, 350, 321) + pin(3, 722, 126) + pin(4, 346, 434);
  }

  // 9. SCHEDA ELETTRONICA RDZ 0701448 + AUTOTRASFORMATORE
  else if (machineId === 'scheda_rdz') {
    const isInt = modeIdx === 1;
    const isFault = modeIdx === 2;
    const compClosed = !isFault;

    // Scheda verde RDZ 0701448
    body += `<rect class="machine-card" x="158" y="24" width="564" height="278" rx="16"/>`;
    body += `<rect x="170" y="36" width="540" height="254" rx="12" fill="var(--cp-success)" fill-opacity=".08" stroke="var(--cp-success)" stroke-width="1.6"/>`;
    body += `<text class="svg-label svg-title" x="440" y="58" font-size="14.5" text-anchor="middle">Scheda a Bordo Macchina RDZ 0701448 (V1.0.28)</text>`;

    // 1) Alimentazione 230V da Q4 + Fusibile 500mA + Trasformatore marrone TR 230/12V
    body += pipe([[34, 96], [196, 96]], 'danger', 'danger', { kind: 'power', marker: true });
    body += `<text class="svg-label svg-temp" x="92" y="80" font-size="11.5" text-anchor="middle">Da Q4 · 230 VAC</text>`;
    body += `<rect class="machine-sub" x="196" y="76" width="44" height="42" rx="5"/><text class="svg-label svg-temp" x="218" y="101" font-size="10.5" text-anchor="middle">500mA</text>`;
    body += `<rect x="254" y="70" width="96" height="58" rx="8" fill="var(--cp-warning)" fill-opacity=".3" stroke="var(--cp-border-strong)" stroke-width="2"/>`;
    body += `<text class="svg-label svg-title" x="302" y="96" font-size="12.5" text-anchor="middle">TR 2,1 VA</text>`;
    body += `<text class="svg-label svg-temp" x="302" y="114" font-size="10.5" text-anchor="middle">230V → 12V</text>`;

    // 2) Morsettiera verde consensi ID1, ID2, ID3, ID4 (HP)
    body += `<rect x="196" y="218" width="236" height="56" rx="7" fill="var(--cp-success)" fill-opacity=".22" stroke="var(--cp-success)" stroke-width="1.8"/>`;
    const ids = [['ID1', 'Vent.', false], ['ID2', 'Deum.', true], ['ID3', 'Integ.', isInt], ['ID4', 'Press. HP', !isFault]];
    ids.forEach(([lbl, sub, on], idx) => {
      const ix = 226 + idx * 56;
      body += `<circle cx="${ix}" cy="240" r="7" fill="var(--cp-${on ? 'success' : 'surface'})" stroke="var(--cp-text)" stroke-width="1.5"/>`;
      body += `<text class="svg-label svg-temp" x="${ix}" y="230" font-size="10.5" text-anchor="middle">${lbl}</text>`;
      body += `<text class="svg-label svg-sub" x="${ix}" y="264" font-size="10" text-anchor="middle">${sub}</text>`;
    });
    body += pipe([[82, 344], [282, 344], [282, 274]], 'accent', 'accent', { kind: 'bus', thin: true, marker: true });
    if (isInt) body += pipe([[82, 376], [338, 376], [338, 274]], 'accent', 'accent', { kind: 'bus', thin: true, marker: true });
    body += `<text class="svg-label svg-sub" x="158" y="334" font-size="11" text-anchor="middle">Contatti puliti da PLC</text>`;

    // 3) Sonde NTC S1-S4 in alto a destra (Giallo acqua, Verde evaporatore)
    body += `<rect x="524" y="68" width="166" height="54" rx="7" fill="var(--cp-success)" fill-opacity=".22" stroke="var(--cp-success)" stroke-width="1.8"/>`;
    body += `<text class="svg-label svg-temp" x="607" y="90" font-size="11" text-anchor="middle">NTC Acqua (Giallo): ${isFault ? '25,5 °C!' : '15,0 °C'}</text>`;
    body += `<text class="svg-label svg-temp" x="607" y="109" font-size="11" text-anchor="middle">NTC Evap. (Verde): ${isFault ? 'Allarme' : '6,5 °C OK'}</text>`;

    // 4) Relè Finder blu 16A Compressore + Relè Takamisawa velocità + Autotrasformatore sotto
    body += `<rect x="536" y="146" width="76" height="58" rx="8" fill="var(--cp-link)" fill-opacity=".28" stroke="var(--cp-link)" stroke-width="2"/>`;
    body += `<text class="svg-label svg-title" x="574" y="172" font-size="11.5" text-anchor="middle">Finder 16A</text>`;
    body += `<text class="svg-label svg-temp" x="574" y="190" font-size="11" text-anchor="middle">${compClosed ? 'COMP ON' : 'COMP OFF'}</text>`;
    body += `<rect class="machine-card" x="624" y="146" width="68" height="58" rx="8"/>`;
    body += `<text class="svg-label svg-temp" x="658" y="172" font-size="11" text-anchor="middle">Relè Fan</text>`;
    body += `<text class="svg-label svg-sub" x="658" y="190" font-size="10.5" text-anchor="middle">${isInt ? 'Tap 2' : 'Tap 5'}</text>`;

    // Autotrasformatore a 6 prese sotto la scheda
    body += `<rect class="machine-card" x="454" y="334" width="268" height="96" rx="14"/>`;
    body += `<text class="svg-label svg-title" x="588" y="358" font-size="13" text-anchor="middle">Autotrasformatore Ventilatore (Prese 1–6)</text>`;
    for (let t = 1; t <= 6; t++) {
      const tx = 482 + (t - 1) * 42;
      const sel = (isInt && t === 2) || (!isInt && t === 5);
      body += `<rect x="${tx - 13}" y="374" width="26" height="24" rx="4" fill="var(--cp-${sel ? 'accent' : 'surface-soft'})" stroke="var(--cp-border-strong)"/>`;
      body += `<text class="svg-label" x="${tx}" y="390" font-size="11" font-weight="700" style="fill:var(--cp-${sel ? 'accent-fg' : 'text'})" text-anchor="middle">${t}</text>`;
    }
    body += `<text class="svg-label svg-temp" x="588" y="418" font-size="11" text-anchor="middle">Tap 5 (rosso) = 200 m³/h · Tap 2 (nero) = 300 m³/h · C = 3,5 µF</text>`;
    body += pipe([[658, 204], [658, 334]], 'danger', 'danger', { kind: 'power', thin: true });
    body += pipe([[722, 382], [818, 382]], 'success', 'success', { kind: 'power', thin: true, marker: true });
    body += impeller(834, 382, 22, isInt ? 2.8 : 1.7);

    // 5) 4 LED diagnostici + tasto S2 Reset
    body += `<rect class="machine-sub" x="378" y="138" width="134" height="68" rx="9"/>`;
    const leds = [['L.P', 'danger', true], ['L.G', 'success', true], ['L.O', 'warning', isFault], ['L.R', 'danger', isFault]];
    leds.forEach(([l, col, lit], i) => {
      const lx = 398 + i * 24;
      body += `<circle cx="${lx}" cy="162" r="6.5" fill="var(--cp-${lit ? col : 'surface'})" stroke="var(--cp-border-strong)"/>` +
        `<text class="svg-label svg-temp" x="${lx}" y="182" font-size="9.5" text-anchor="middle">${l}</text>`;
    });
    body += `<rect x="488" y="152" width="16" height="16" rx="4" fill="var(--cp-danger)"/><text class="svg-label svg-temp" x="496" y="182" font-size="9.5" text-anchor="middle">S2</text>`;
    body += `<text class="svg-label svg-sub" x="445" y="198" font-size="10" text-anchor="middle">${isFault ? 'L.G rapido / Allarme M' : 'L.G fisso: Comp. ON'}</text>`;

    focus += organBox(0, 188, 64, 168, 72) + organBox(1, 188, 212, 252, 70) +
      organBox(2, 518, 62, 178, 66) + organBox(3, 448, 140, 280, 296) + organBox(4, 372, 132, 146, 80);
    pins += pin(0, 180, 134) + pin(1, 180, 246) + pin(2, 706, 95) + pin(3, 738, 344) + pin(4, 445, 118);
  }

  // 10. CONTROLLORI PLC EVCO c-pro 3 giga (P13 PLUS AO 43pt vs P14 BASIC 28pt)
  else if (machineId === 'plc_evco') {
    const isP14 = modeIdx === 1;
    const isAlgo = modeIdx === 2;

    // Scatola bianca 10 moduli DIN con fascia nera centrale EVCO c-pro 3
    body += `<rect class="machine-card" x="118" y="38" width="644" height="388" rx="16"/>`;
    body += `<rect class="machine-sub" x="148" y="96" width="584" height="62" rx="8"/>`;
    body += `<rect x="132" y="162" width="616" height="122" rx="8" fill="var(--cp-text)"/>`;
    body += `<text x="458" y="226" font-family="Segoe UI, sans-serif" font-size="30" font-weight="800" fill="var(--cp-bg)" text-anchor="middle">EVCO  c-pro 3</text>`;
    body += `<text x="458" y="254" font-family="Consolas, monospace" font-size="13" font-weight="700" fill="var(--cp-accent)" text-anchor="middle">${isP14 ? 'PIANO 14 · EPG9B BASIC (28 I/O · 9 Relè)' : 'PIANO 13 · EPG9BXP PLUS AO (43 I/O «DOMO 43» · 14 Relè)'}</text>`;

    // Colonna 5 LED a sinistra sulla fascia nera
    for (const [ly, lbl, col] of [[178, 'ON', 'success'], [200, 'RUN', 'success'], [222, '!', 'warning'], [244, 'CAN', 'accent'], [266, 'L1', 'muted']]) {
      body += `<rect x="152" y="${ly - 5}" width="16" height="8" rx="2" fill="var(--cp-${col === 'muted' ? 'border-strong' : col})"/>` +
        `<text x="176" y="${ly + 3}" font-family="Consolas, monospace" font-size="10.5" font-weight="700" fill="var(--cp-bg)">${lbl}</text>`;
    }

    // Morsettiera superiore POWER 230V + DIGITAL OUTPUTS (fedele alle foto!)
    body += `<rect x="158" y="54" width="68" height="36" rx="5" fill="var(--cp-text)"/><text class="svg-label svg-temp" x="192" y="76" font-size="10.5" style="fill:var(--cp-bg)" text-anchor="middle">230 VAC</text>`;
    const outs = isP14
      ? [[1, 'RNW1 D', true], [2, '-', false], [3, 'RNW1 I', true], [4, 'Studio', true], [5, 'Bagno2', true], [6, 'Cam.3', true], [7, 'ponte', false], [8, 'RNW2 D', true], [9, 'RNW2 I', true]]
      : [[1, 'Pompa', true], [2, 'V.Cool', true], [3, 'RNW1 D', true], [4, '-', false], [8, 'Sala×4', true], [9, 'Bagno1', true], [10, 'RNW1 I', true], [11, 'Cam1×2', true], [14, '-', false]];
    outs.forEach(([num, role, wired], idx) => {
      const ox = 252 + idx * 54;
      body += `<rect x="${ox - 23}" y="52" width="46" height="40" rx="5" fill="var(--cp-${wired ? 'accent-soft' : 'surface-soft'})" stroke="var(--cp-${wired ? 'accent' : 'border'})" stroke-width="${wired ? 2 : 1.2}"/>`;
      body += `<text class="svg-label svg-temp" x="${ox}" y="68" font-size="10.5" text-anchor="middle">OUT${num}</text>`;
      body += `<text class="svg-label svg-sub" x="${ox}" y="84" font-size="9.5" text-anchor="middle">${esc(role)}</text>`;
      if (wired) body += `<line x1="${ox}" y1="16" x2="${ox}" y2="52" stroke="var(--cp-accent)" stroke-width="2.6"/>`;
    });

    // Connettore verde inferiore CAN / RS485 + Ingressi NTC AI + AO
    body += `<rect x="158" y="346" width="224" height="58" rx="6" fill="var(--cp-success)" fill-opacity=".24" stroke="var(--cp-success)" stroke-width="2"/>`;
    body += `<text class="svg-label svg-temp" x="270" y="366" font-size="11" text-anchor="middle">CAN+/-  |  A1/B1  |  A2/B2</text>`;
    body += `<text class="svg-label svg-sub" x="270" y="386" font-size="10" text-anchor="middle">EPJ+PLC | ${isP14 ? 'Vuota' : 'Slave 62'} | Sonde 19200</text>`;
    // Fili reali dal connettore verde
    body += pipe([[190, 404], [190, 452]], 'accent', 'accent', { kind: 'bus', thin: true });
    if (!isP14) body += pipe([[270, 404], [270, 452]], 'warning', 'warning', { kind: 'bus', thin: true });
    body += pipe([[346, 404], [346, 452]], 'link', 'link', { kind: 'bus', thin: true });

    // AI NTC + AO modulanti in basso a destra
    body += `<rect class="machine-sub" x="412" y="346" width="188" height="58" rx="6"/>`;
    body += `<text class="svg-label svg-temp" x="506" y="368" font-size="11" text-anchor="middle">${isP14 ? 'AI1..AI10 (Ingressi NTC)' : 'AI1..AI16 (NTC Mandata 30,7°)'}</text>`;
    body += `<text class="svg-label svg-sub" x="506" y="388" font-size="10.5" text-anchor="middle">${isAlgo ? 'Curva 42→30° · Rugiada · Isteresi' : 'Lettura sonde analogiche'}</text>`;

    body += `<rect class="machine-sub" x="616" y="346" width="122" height="58" rx="6"/>`;
    body += `<text class="svg-label svg-temp" x="677" y="368" font-size="11" text-anchor="middle">${isP14 ? 'AO1..AO4' : 'AO1..AO8'}</text>`;
    body += `<text class="svg-label svg-sub" x="677" y="388" font-size="10" text-anchor="middle">0–10V / PWM PI</text>`;

    focus += organBox(0, 146, 46, 92, 240) + organBox(1, 150, 340, 240, 74) +
      organBox(2, 406, 340, 338, 74) + organBox(3, 226, 44, 516, 56) + organBox(4, 144, 94, 594, 194);
    pins += pin(0, 96, 72) + pin(1, 96, 374) + pin(2, 788, 374) + pin(3, 788, 72) + pin(4, 96, 222);
  }

  // 11. PANNELLO GRAFICO EVCO EPJgraph + SONDE 503 NEWTOHM SND-mTH
  else if (machineId === 'pannello_epj_sonde') {
    const isModbus = modeIdx === 1;
    const isDew = modeIdx === 2;

    // Sinistra: Display reale blu EVCO EPJgraph in Sala
    body += `<rect class="machine-card" x="38" y="38" width="386" height="296" rx="18"/>`;
    body += `<rect x="64" y="64" width="334" height="218" rx="8" fill="var(--cp-link)" fill-opacity=".18" stroke="var(--cp-link)" stroke-width="2.2"/>`;
    body += `<text class="svg-label svg-temp" x="122" y="86" font-size="11.5" text-anchor="middle">🏠 5.6 °C</text>`;
    body += `<text class="svg-label svg-title" x="230" y="108" font-size="14" text-anchor="middle">Primo Inferiore  ↔  P14</text>`;
    // I 4 riquadri reali del display EPJgraph
    const tiles = [
      [112, 122, '30.7 °C', 'T Mandata Pann.'],
      [234, 122, '22.4 °C', 'T Media Amb.'],
      [112, 194, '46.8 %', 'Umidità Media'],
      [234, 194, '11.7 °C', 'T Media Anticond.']
    ];
    for (const [tx, ty, val, sub] of tiles) {
      body += `<rect class="machine-card" x="${tx}" y="${ty}" width="112" height="62" rx="6"/>` +
        `<text class="svg-label svg-temp" x="${tx + 56}" y="${ty + 28}" font-size="15" text-anchor="middle">${val}</text>` +
        `<text class="svg-label svg-sub" x="${tx + 56}" y="${ty + 48}" font-size="10" text-anchor="middle">${sub}</text>`;
    }
    // 4 icone laterali destre (Orologio, Libro, Chiave, i) + LED ambra
    for (const [iy, ic] of [[134, '🕒'], [172, '📖'], [210, '🔧'], [248, 'ℹ']]) {
      body += `<text x="372" y="${iy}" font-size="16" text-anchor="middle">${ic}</text>`;
    }
    body += `<rect x="74" y="256" width="14" height="7" rx="2" fill="var(--cp-warning)"/>`;
    body += `<text class="svg-label svg-temp" x="231" y="312" font-size="11.5" text-anchor="middle">Nodo CAN 99 + Sonda Sala AI3/AI5 integrata</text>`;

    // Destra: Sonda da incasso scatola 503 NewtOhm SMART SND-mTH (fronte + retro DIP/morsetti)
    body += `<rect class="machine-card" x="466" y="38" width="376" height="296" rx="18"/>`;
    body += `<text class="svg-label svg-title" x="654" y="66" font-size="14.5" text-anchor="middle">Sonda 503 NewtOhm SMART SND-mTH</text>`;
    // Placca 3 moduli Living Now con frutto centrale nero fessurato
    body += `<rect class="machine-sub" x="492" y="88" width="146" height="102" rx="10"/>`;
    body += `<rect x="544" y="98" width="42" height="82" rx="5" fill="var(--cp-text)"/>`;
    for (let fy = 112; fy <= 136; fy += 6) body += `<line x1="552" y1="${fy}" x2="578" y2="${fy}" stroke="var(--cp-bg)" stroke-width="1.8"/>`;
    body += `<text class="svg-label svg-sub" x="565" y="208" font-size="11" text-anchor="middle">Fronte in placca 503</text>`;

    // Retro: Morsetti P- P+ B A + 4 DIP switch
    body += `<rect class="machine-sub" x="660" y="88" width="156" height="102" rx="10"/>`;
    body += `<rect x="676" y="100" width="124" height="30" rx="4" fill="var(--cp-success)" fill-opacity=".25" stroke="var(--cp-success)"/>`;
    body += `<text class="svg-label svg-temp" x="738" y="120" font-size="11.5" text-anchor="middle">P-  |  P+  |  B  |  A</text>`;
    for (let d = 0; d < 4; d++) {
      const dx = 694 + d * 28;
      const up = d === 3;
      body += `<rect x="${dx - 8}" y="144" width="16" height="28" rx="3" fill="var(--cp-surface)" stroke="var(--cp-border-strong)"/>` +
        `<rect x="${dx - 5}" y="${up ? 147 : 158}" width="10" height="11" rx="2" fill="var(--cp-accent)"/>`;
    }
    body += `<text class="svg-label svg-sub" x="738" y="208" font-size="11" text-anchor="middle">4 DIP-switch Indirizzo</text>`;

    // Trama registri / formula rugiada in basso a destra
    body += `<rect class="machine-sub" x="492" y="224" width="324" height="92" rx="10"/>`;
    body += `<text class="svg-label svg-temp" x="654" y="248" font-size="12" text-anchor="middle">${isDew ? 'Magnus: 22,4 °C + 46,8% UR ⇒ T_rug ≈ 10,5 °C' : 'Modbus FC 03 · 19200 8N1 · 24 V SELV'}</text>`;
    body += `<text class="svg-label svg-sub" x="654" y="272" font-size="11.5" text-anchor="middle">Reg. 1007 = Temp×10 · Reg. 1008 = UR×10</text>`;
    body += `<text class="svg-label svg-temp" x="654" y="296" font-size="11.5" text-anchor="middle">Reg. 1023 = Punto di Rugiada calcolato</text>`;

    // Dorsali CAN e RS-485 in basso verso i due PLC
    body += pipe([[231, 334], [231, 418], [440, 418]], 'accent', 'accent', { kind: 'bus', animated: !isModbus, marker: true });
    body += pipe([[654, 334], [654, 418], [468, 418]], 'link', 'link', { kind: 'bus', animated: true, marker: true });
    body += badge(454, 418, 'PLC P13 + PLC P14', 'accent', 156);

    focus += organBox(0, 56, 56, 350, 232) + organBox(1, 56, 288, 350, 52) +
      organBox(2, 486, 82, 160, 134) + organBox(3, 654, 82, 168, 134) + organBox(4, 486, 218, 336, 106);
    pins += pin(0, 52, 86) + pin(1, 52, 312) + pin(2, 480, 140) + pin(3, 830, 140) + pin(4, 830, 270);
  }

  // 12. QUADRO ELETTRICO APPARTAMENTO QE-A (Q3 · F3.1-F3.3 · TR3 · Q4)
  else if (machineId === 'quadro_qea') {
    const focusQ4 = modeIdx === 1;

    // Sbarra generale 230 V 50 Hz in alto
    body += pipe([[56, 52], [824, 52]], 'danger', 'danger', { kind: 'power' });
    body += `<text class="svg-label svg-title" x="440" y="32" font-size="14" text-anchor="middle">Sbarra Alimentazione Quadro Appartamento QE-A (230 V ~ 50 Hz)</text>`;

    // Interruttore Q3 (sinistra: Termoregolazione)
    body += pipe([[246, 52], [246, 102]], 'danger', 'danger', { kind: 'power' });
    body += `<rect class="machine-card" x="166" y="102" width="160" height="96" rx="12"/>`;
    body += `<text class="svg-label svg-title" x="246" y="128" font-size="14" text-anchor="middle">Q3 · Termoreg.</text>`;
    body += `<text class="svg-label svg-temp" x="246" y="149" font-size="11" text-anchor="middle">RCBO 10A C · 30mA Tipo A</text>`;
    body += `<rect x="192" y="162" width="24" height="20" rx="4" fill="var(--cp-accent)"/><text class="svg-label" x="204" y="176" font-size="10.5" font-weight="700" style="fill:var(--cp-accent-fg)" text-anchor="middle">T</text>`;
    body += `<rect x="230" y="162" width="66" height="20" rx="4" fill="var(--cp-success)"/><text class="svg-label" x="263" y="176" font-size="10.5" font-weight="700" style="fill:var(--cp-accent-fg)" text-anchor="middle">I · ON</text>`;

    // Due rami sotto Q3: F3.3 (230V DOMO 43 + testine) e F3.1 -> TR3 -> F3.2 (24V SELV sonde)
    body += pipe([[246, 198], [246, 226], [134, 226], [134, 260]], 'danger', 'danger', { kind: 'power', dim: focusQ4 });
    body += pipe([[246, 226], [372, 226], [372, 260]], 'danger', 'danger', { kind: 'power', dim: focusQ4 });

    // F3.3 -> 230V PLC + Testine
    body += `<rect class="machine-sub" x="92" y="260" width="84" height="44" rx="7"/>`;
    body += `<text class="svg-label svg-temp" x="134" y="280" font-size="11.5" text-anchor="middle">F3.3 · 2A gG</text>`;
    body += `<text class="svg-label svg-sub" x="134" y="296" font-size="10" text-anchor="middle">F321N 10×38</text>`;
    body += pipe([[134, 304], [134, 412]], 'danger', 'danger', { kind: 'power', marker: true, dim: focusQ4 });
    body += badge(134, 432, '230 V → PLC P13/P14 + Testine 230V', 'danger', 236);

    // F3.1 -> Trasformatore TR3 100VA -> F3.2 -> 24V SELV Sonde 503
    body += `<rect class="machine-sub" x="330" y="260" width="84" height="40" rx="7"/>`;
    body += `<text class="svg-label svg-temp" x="372" y="285" font-size="11.5" text-anchor="middle">F3.1 · 4A gG</text>`;
    body += `<rect class="machine-card" x="304" y="314" width="136" height="62" rx="10"/>`;
    body += `<circle cx="354" cy="345" r="16" fill="none" stroke="var(--cp-danger)" stroke-width="2.2"/>`;
    body += `<circle cx="388" cy="345" r="16" fill="none" stroke="var(--cp-link)" stroke-width="2.2"/>`;
    body += `<text class="svg-label svg-temp" x="372" y="328" font-size="10.5" text-anchor="middle">TR3 · 100 VA (SELV)</text>`;
    body += `<rect class="machine-sub" x="330" y="384" width="84" height="26" rx="5"/>`;
    body += `<text class="svg-label svg-temp" x="372" y="401" font-size="11" text-anchor="middle">F3.2 · 24 V</text>`;
    body += badge(372, 432, '24 V SELV → 5 Sonde 503', 'link', 194);

    // Interruttore Q4 (destra: Forza Deumidificatori vs Consensi PLC)
    body += pipe([[654, 52], [654, 102]], 'danger', 'danger', { kind: 'power' });
    body += `<rect class="machine-card" x="574" y="102" width="160" height="96" rx="12"/>`;
    body += `<text class="svg-label svg-title" x="654" y="128" font-size="14" text-anchor="middle">Q4 · Deumidif.</text>`;
    body += `<text class="svg-label svg-temp" x="654" y="149" font-size="11" text-anchor="middle">RCBO 10A C · 30mA Tipo A</text>`;
    body += `<rect x="600" y="162" width="24" height="20" rx="4" fill="var(--cp-accent)"/><text class="svg-label" x="612" y="176" font-size="10.5" font-weight="700" style="fill:var(--cp-accent-fg)" text-anchor="middle">T</text>`;
    body += `<rect x="638" y="162" width="66" height="20" rx="4" fill="var(--cp-success)"/><text class="svg-label" x="671" y="176" font-size="10.5" font-weight="700" style="fill:var(--cp-accent-fg)" text-anchor="middle">I · ON</text>`;

    body += pipe([[654, 198], [654, 344]], 'danger', 'danger', { kind: 'power', marker: true });
    body += `<rect class="machine-card" x="542" y="344" width="278" height="92" rx="14"/>`;
    body += `<text class="svg-label svg-title" x="681" y="370" font-size="13" text-anchor="middle">3 × Macchine RDZ RNW 411</text>`;
    body += `<text class="svg-label svg-temp" x="681" y="392" font-size="11.5" text-anchor="middle">⚡ Potenza F-N-PE da Q4 (2,5 mm²)</text>`;
    body += `<text class="svg-label svg-sub" x="681" y="414" font-size="11" text-anchor="middle">⇄ Consensi puliti ID da relè PLC (ramo Q3!)</text>`;
    body += pipe([[212, 376], [542, 376]], 'accent', 'accent', { kind: 'bus', thin: true, marker: true });

    focus += organBox(0, 158, 96, 584, 108) + organBox(1, 86, 254, 336, 160) +
      organBox(2, 298, 308, 148, 108) + organBox(3, 534, 338, 294, 104);
    pins += pin(0, 148, 148) + pin(1, 78, 282) + pin(2, 456, 345) + pin(3, 838, 390);
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" class="vector-map machine-cutaway" data-machine="${esc(machineId)}" viewBox="0 0 880 460" role="group">` +
    `<defs>${defs.join('')}</defs>` +
    `<g class="cutaway-focus">${focus}</g>` +
    `<g class="cutaway-body">${body}</g>` +
    `<g class="flow-layer" aria-hidden="true"></g>` +
    `<g class="cutaway-pins">${pins}</g>` +
    `</svg>`;
}
