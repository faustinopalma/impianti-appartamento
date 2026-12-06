// Viste dell'atlante "singolo piano": appartamento tipo con 1 collettore, 1 PLC e 2 deumidificatori RNW 411.
// La funzione è autosufficiente perché build.mjs la inietta nel sito con Function.prototype.toString().
export function renderSingleView(stepKey, ctx) {
  const {
    season, isWinter, isSummer, isPeak, priT, supT, retT, withPower,
    esc, line, jDot, pill, ctaBtn, wrapNode, wrapDrill, rotor, finalizeSvg, renderConceptualFloor, base
  } = ctx;

  const BASE = { cavedio: 'cavedio', loc_sala: 'loc_sala', loc_camera: 'loc_camera1', loc_bagno: 'loc_bagno1', loc_apparati: 'loc_disimpegno_p13' };
  const STEP_MAP = {
    piano13: 'piano', piano14: 'piano', loc_disimpegno_p13: 'loc_apparati', loc_vano_p14: 'loc_apparati',
    loc_camera1: 'loc_camera', loc_camera3: 'loc_camera', loc_bagno1: 'loc_bagno', loc_bagno2: 'loc_bagno', loc_studio: 'loc_sala'
  };
  const TAG_MAP = { COL13: 'COL', COL14: 'COL', Z13: 'Z', Z14: 'Z', PLC13: 'PLC', PLC14: 'PLC', RNW13: 'RNW1', 'RNW14-1': 'RNW1', 'RNW14-2': 'RNW2' };
  const PHRASES = new Map([
    ["Morsetti da PLC P13", "Morsetti dal PLC"],
    ["Cavi provenienti da PLC Piano 13", "Cavi provenienti dal PLC"],
    ["▲ Da PLC Piano 13", "▲ Dal PLC"],
    ["P13·OUT1 (ritardo 60 s)", "PLC·OUT1 (ritardo 60 s)"],
    ["P13·OUT2 → APERTA (~14 °C)", "PLC·OUT2 → APERTA (~14 °C)"],
    ["Mandata ai pannelli P13+P14", "Mandata ai pannelli"],
    ["① MANDATA DEUMIDIF. — 🔍 Nicchia RNW P13 ▸", "① MANDATA DEUMIDIF. — 🔍 2×RNW ▸"],
    ["🔍 Nicchia RNW P13 ▸", "🔍 2×RNW ▸"],
    ["② MANDATA PANNELLI — 🔍 Collettore P13 ▸", "② MANDATA PANNELLI — 🔍 Collettore ▸"],
    ["🔍 Collettore P13 ▸", "🔍 Collettore ▸"],
    ["🔍 Collettore P14 ▸", "🔍 Collettore ▸"],
    ["③ RITORNO PANNELLI — 🔍 Collettore P14 ▸", "③ RITORNO PANNELLI — 🔍 Collettore ▸"],
    ["④ RITORNO DEUMIDIF. — 🔍 2×RNW P14 ▸", "④ RITORNO DEUMIDIF. — 🔍 2×RNW ▸"],
    ["🔍 2×RNW P14 ▸", "🔍 2×RNW ▸"],
    ["Circuito chiuso dei 12 anelli a pavimento di Piano 13 e Piano 14", "Circuito chiuso dei 7 anelli a pavimento dell'appartamento"],
    ["12 Anelli Pavimento P13+P14", "7 Anelli Pavimento"],
    ["Circuito chiuso delle 3 batterie ad acqua dei deumidificatori P13 e P14", "Circuito chiuso delle 2 batterie ad acqua dei deumidificatori"],
    ["3 Batterie Deumidificatori P13+P14", "2 Batterie Deumidificatori"],
    ["PIANO 13 · Dettaglio Locale: SALA / SOGGIORNO e ANGOLO COTTURA (29,1 m²)", "APPARTAMENTO · Dettaglio Locale: SALA / SOGGIORNO e ANGOLO COTTURA (29,1 m²)"],
    ["PLC P13 e display EPJgraph", "PLC e display EPJgraph"],
    ["e imposti sia il Piano 13", "e imposti tutte le stanze"],
    ["sia il Piano 14 via CANbus.", "tramite il PLC (CANbus)."],
    ["3×RNW", "2×RNW"],
    ["PLC EVCO c-pro 3 P13 (43 I/O · Scatola incasso arancione) · Entra nello spaccato interno", "PLC EVCO c-pro 3 (43 I/O · Scatola incasso arancione) · Entra nello spaccato interno"],
    ["Scatola incasso P13 · Slave BMS #62", "Scatola incasso · Slave BMS #62"],
    ["Regolatore Master P13", "Regolatore Master"],
    ["Pannello Touch EVCO EPJgraph in Sala (comando P13 + P14 e sonda Sala) · Entra nello spaccato interno", "Pannello Touch EVCO EPJgraph in Sala (comando impianto e sonda Sala) · Entra nello spaccato interno"],
    ["DOMO · P13 SALA [CAN]", "DOMO · SALA [CAN]"],
    ["[ Selettore Piano 13 ⇄ Piano 14 ]", "[ Stanze: Sala · Camera · Bagno ]"],
    ["⇄ RNW 411 P13 · Mandata + Ripresa R300", "⇄ RNW 411 #1 · Mandata + Ripresa R300"],
    ["⇄ Collettore P13 · 4 vie «S» (OUT 8)", "⇄ Collettore · 4 vie «S» (OUT 8)"],
    ["⇄ Collettore P13", "⇄ Collettore"],
    ["◀ Torna alla Pianta Piano 13", "◀ Torna alla Pianta dell'Appartamento"],
    ["PIANO 13 · Vista Reale Locale: CAMERA 1 (12,1 m² · h. 2,70 m · Doppia Porta-Finestra su Balcone)", "APPARTAMENTO · Vista Reale Locale: CAMERA (12,1 m² · h. 2,70 m · Doppia Porta-Finestra su Balcone)"],
    ["Zona Notte Camera 1 · Gruppo \"Notte\" su DOMO", "Zona Notte Camera · Gruppo \"Notte\" su DOMO"],
    ["Pavimento Radiante Camera 1 (2 circuiti C1 + C1 su OUT 11) · Entra nello spaccato interno", "Pavimento Radiante Camera (2 circuiti C1 + C1 su OUT 11) · Entra nello spaccato interno"],
    ["⇄ RNW 411 P13 · Mandata M160 + Ripresa", "⇄ RNW 411 #2 · Mandata M160 + Ripresa"],
    ["Bocchetta M160 (300×150 mm, 160 m³/h) sopra porta Camera 1 · Entra nello spaccato interno", "Bocchetta M160 (300×150 mm, 160 m³/h) sopra porta Camera · Entra nello spaccato interno"],
    ["Sonda Camera 1 (Modbus #1 · P13) · Clicca per spaccato interno sonda · Entra nello spaccato interno", "Sonda Camera (Modbus #1) · Clicca per spaccato interno sonda · Entra nello spaccato interno"],
    ["Sonda Camera 1", "Sonda Camera"],
    ["Modbus #1 · P13", "Modbus #1 · RS-485"],
    ["⇄ Bus RS-485 PLC P13 · Porta Master A2/B2 (19200)", "⇄ Bus RS-485 PLC · Porta Master A2/B2 (19200)"],
    ["⇄ Bus RS-485 PLC P13", "⇄ Bus RS-485 PLC"],
    ["⇄ Collettore P13 · 2 vie «C1» (OUT 11)", "⇄ Collettore · 2 vie «C1» (OUT 11)"],
    ["🚪 Torna al Disimpegno P13 (Collettore + RNW)", "🚪 Torna al Disimpegno (Collettore + 2 RNW)"],
    ["🚿 Vai a Bagno 1 (P13)", "🚿 Vai al Bagno"],
    ["PIANO 13 · Vista Reale Locale: BAGNO 1 (2,6 m² · Doccia 80×160 · h. 2,70 / 2,40 m)", "APPARTAMENTO · Vista Reale Locale: BAGNO (2,6 m² · Doccia 80×160 · h. 2,70 / 2,40 m)"],
    ["Pavimento Radiante Bagno 1 (Anello B1 · OUT 9) · Entra nello spaccato interno", "Pavimento Radiante Bagno (Anello B1 · OUT 9) · Entra nello spaccato interno"],
    ["Spaccato Pavimento Gres · Singolo Anello \"B1\" (P13-A.2-4 · 262 W · OUT 9 ATTIVO: Mandata 38,6 °C)", "Spaccato Pavimento Gres · Singolo Anello \"B1\" (262 W · OUT 9 ATTIVO: Mandata 38,6 °C)"],
    ["← Da RNW P13 · Condensa PP32", "← Da 2×RNW · Condensa PP32"],
    ["← Da RNW P13", "← Da 2×RNW"],
    ["⇄ PLC P13 · RS-485", "⇄ PLC · RS-485"],
    ["⇄ PLC P13", "⇄ PLC"],
    ["Sonda Bagno 1 (Modbus #2 · P13) · Clicca per spaccato interno sonda · Entra nello spaccato interno", "Sonda Bagno (Modbus #2) · Clicca per spaccato interno sonda · Entra nello spaccato interno"],
    ["Sonda Bagno 1", "Sonda Bagno"],
    ["Modbus #2 · P13", "Modbus #2 · RS-485"],
    ["⇄ Collettore P13 · Via #5 «B1» (OUT 9)", "⇄ Collettore · Via #5 «B1» (OUT 9)"],
    ["🚪 Esci nel Disimpegno P13 (Collettore + RNW)", "🚪 Esci nel Disimpegno (Collettore + 2 RNW)"],
    ["🛏 Vai a Camera 1 (P13) ▸", "🛏 Vai alla Camera ▸"],
    ["PIANO 13 · Dettaglio Apparati di Piano: Deumidificatore RNW 411 e Collettore RBM 7 Vie", "APPARTAMENTO · Dettaglio Apparati: 2 Deumidificatori RNW 411 e Collettore RBM 7 Vie"],
    ["A Soffitto (h. 2,40 m) · Botola d'Ispezione Aperta su Deumidificatore RDZ RNW 411 (#1 P13)", "A Soffitto (h. 2,40 m) · Botole d'Ispezione Aperte sui 2 Deumidificatori RDZ RNW 411"],
    ["⇄ Aria Camera 1 · M160 + Ripresa porta", "⇄ Aria Camera · M160 + Ripresa porta"],
    ["⇄ Aria Camera 1", "⇄ Aria Camera"],
    ["💧 Scarico Bagno 1 · Innesto sifone PP32", "💧 Scarico Bagno · Innesto sifone PP32"],
    ["💧 Scarico Bagno 1", "💧 Scarico Bagno"],
    ["Collettore RBM 7 Vie Piano 13 (C P13.2) · Clicca per spaccato meccanico testina e flussimetro · Entra nello spaccato interno", "Collettore RBM 7 Vie · Clicca per spaccato meccanico testina e flussimetro · Entra nello spaccato interno"],
    ["A Parete · Cassetta Zincata C P13.2 Aperta: Collettore RBM 7 Vie (Ingressi da SINISTRA, come in foto)", "A Parete · Cassetta Zincata Aperta: Collettore RBM 7 Vie (Ingressi da SINISTRA, come in foto)"],
    ["« Bagno 1 »", "« Bagno »"],
    ["« Camera 1 (OUT 11) »", "« Camera (OUT 11) »"],
    ["Bagno 1", "Bagno"],
    ["Cam.1 5a", "Cam. 5a"],
    ["Cam.1 5b", "Cam. 5b"],
    ["🚿 Porta Fronte → Bagno 1", "🚿 Porta Fronte → Bagno"],
    ["🛏 Porta DX → Camera 1", "🛏 Porta DX → Camera"],
  ]);
  const VIEW_PHRASES = {
    loc_sala: new Map([["⇄ RNW 411 P13", "⇄ RNW 411 #1"]]),
    loc_camera: new Map([["⇄ RNW 411 P13", "⇄ RNW 411 #2"]])
  };
  const decode = s => s.replace(/&(amp|lt|gt|quot|#39);/g, (_, e) => ({ amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'" })[e]);
  const encode = s => s.replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]);
  const swap = (raw, id) => {
    const key = decode(raw);
    const hit = VIEW_PHRASES[id]?.get(key) ?? PHRASES.get(key);
    return hit === undefined ? raw : encode(hit);
  };
  const remap = (svg, id) => svg
    .replace(/data-drill-step="([^"]*)"/g, (_, s) => `data-drill-step="${STEP_MAP[s] || s}"`)
    .replace(/data-tags="([^"]*)"/g, (_, t) => `data-tags="${[...new Set(t.split(/\s+/).filter(Boolean).map(x => TAG_MAP[x] || x))].join(' ')}"`)
    .replace(/data-diagram="[^"]*"/, `data-diagram="${id}"`)
    .replace(/aria-label="Vista tecnica interattiva [^"]*"/, `aria-label="Vista tecnica interattiva ${id}"`)
    .replace(/(<(?:text|title|desc)\b[^>]*>)([^<]*)(<\/(?:text|title|desc)>)|(\baria-label=")([^"]*)(")/g,
      (_, open, text, close, attr, label, quote) => open ? open + swap(text, id) + close : attr + swap(label, id) + quote);

  if (BASE[stepKey]) return remap(base(BASE[stepKey]), stepKey);

  const t = (x, y, cls, fs, txt, anchor = 'middle', style = '') =>
    `<text class="svg-label ${cls}" x="${x}" y="${y}" font-size="${fs}"${anchor ? ` text-anchor="${anchor}"` : ''}${style ? ` style="${style}"` : ''}>${esc(txt)}</text>`;

  // Vista d'insieme: rete condominiale, cavedio, appartamento e controllo.
  if (stepKey === 'insieme') {
    const W = 1520, H = 860;
    let zones = '', pipes = '', nodes = '', dots = '';

    zones += `<rect class="zone-box" x="28" y="108" width="212" height="464" rx="18"/>`;
    zones += `<text class="zone-caption" x="134" y="136" text-anchor="middle">Rete Condominiale</text>`;
    nodes += `<g><rect class="machine-sub" x="44" y="176" width="180" height="92" rx="12"/>` +
      t(134, 204, 'svg-title', 13.5, 'Mandata Primaria') +
      t(134, 228, 'svg-temp', 12, isWinter ? 'Calda ~43,0 °C' : 'Fredda ~14,0 °C') +
      t(134, 250, 'svg-sub', 10.8, 'Dalla centrale termica') + `</g>`;
    nodes += `<g><rect class="machine-sub" x="52" y="302" width="164" height="76" rx="10"/>` +
      t(134, 332, 'svg-title', 12, 'Centrale Condominiale') +
      t(134, 354, 'svg-sub', 10.2, isWinter ? 'Rigenerazione calore' : 'Gruppo frigo centrale') + `</g>`;
    nodes += `<g><rect class="machine-sub" x="44" y="412" width="180" height="92" rx="12"/>` +
      t(134, 440, 'svg-title', 13.5, 'Ritorno Unico') +
      t(134, 464, 'svg-temp', 12, isWinter ? 'Tiepido ~31 °C' : 'Tiepido ~20 °C') +
      t(134, 486, 'svg-sub', 10.8, 'Contabilizzato da ELF 2') + `</g>`;
    pipes += line('ov-cond-up1', [[134, 412], [134, 378]], retT, retT, { thin: true, marker: true });
    pipes += line('ov-cond-up2', [[134, 302], [134, 268]], priT, priT, { thin: true, marker: true });
    pipes += line('ov-pri-in', [[224, 224], [304, 224]], priT, priT, { marker: true });
    pipes += line('ov-pri-out', [[304, 456], [224, 456]], retT, retT, { marker: true });

    pipes += line('ov-deum', [[668, 146], [716, 146], [716, 28], [1498, 28], [1498, 330], [1474, 330]], 'link', 'link', { dim: isWinter, marker: isSummer });
    zones += t(1108, 20, 'svg-temp', 11.2, isWinter ? 'Linea Acqua Diretta Deumidificatori (CHIUSA in inverno)' : 'Linea Acqua Fredda Diretta ~14 °C ai 2 Deumidificatori (aperta da TECH)');
    pipes += line('ov-rad', [[668, 300], [790, 300]], supT, supT, { marker: true });
    pipes += line('ov-ret', [[790, 420], [668, 420]], retT, retT, { marker: true });
    pipes += line('ov-ctrl-cav', [[486, 668], [486, 604]], 'accent', 'accent', { kind: 'bus', marker: true });
    pipes += line('ov-ctrl-app', [[1132, 668], [1132, 604]], 'accent', 'accent', { kind: 'bus', marker: true });

    nodes += wrapDrill('cavedio', 'MOD SAUTER TACO TECH ELF2', 'Apri vista dedicata Cavedio Tecnico e Rimescolamento',
      `<rect class="drill-frame" x="304" y="84" width="364" height="520" rx="18"/>` +
      t(486, 116, 'svg-title', 16, "① CAVEDIO TECNICO (Modulo d'utenza)") +
      t(486, 137, 'svg-sub', 11.8, "Consegna condominiale all'appartamento") +
      `<rect class="machine-sub" x="326" y="156" width="320" height="72" rx="11"/>` +
      t(486, 181, 'svg-title', 13, '1. Ramo Diretto · Valvola TECH 230V NC') +
      t(486, 203, 'svg-temp', 11.2, isWinter ? 'CHIUSA in inverno (0 L/h)' : 'APERTA → Acqua pura ~14 °C ai 2 RNW') +
      `<rect class="machine-sub" x="326" y="246" width="320" height="142" rx="11"/>` +
      t(486, 272, 'svg-title', 13, '2. La SAUTER a due vie dosa la primaria') +
      t(486, 294, 'svg-sub', 11.2, 'Il ritorno pannelli raggiunge la primaria in M') +
      t(486, 318, 'svg-temp', 11.8, isWinter ? '43 °C + ritorno 31 °C → Mandata 38,6 °C' : '14 °C + ritorno 22 °C → Mandata 19,0 °C') +
      rotor(362, 356, 16, 1.8) +
      t(504, 360, 'svg-sub', 11, 'Taco ES2 → mandata miscelata ai pannelli') +
      `<rect class="machine-sub" x="326" y="406" width="320" height="122" rx="11"/>` +
      t(486, 434, 'svg-title', 13, '3. Ritorno Unico · Contatore Apator ELF 2') +
      t(486, 456, 'svg-sub', 11.2, 'Misura il ritorno verso il condominio') +
      t(486, 475, 'svg-sub', 11.2, 'dopo la confluenza dei rami in H4') +
      t(486, 510, 'svg-sub', 10.4, '(Acqua sanitaria potabile separata · fuori scope)') +
      ctaBtn(486, 566, '🔍 Clicca: Apri Cavedio e Rimescolamento ▸', 306, 30, 12.2)
    );

    const rooms = [
      [915, '🛋 Sala e Cucina', 'Inv. 21,5 °C · Est. 23,5 °C', 'Sonda: EPJ CAN'],
      [1136, '🛏 Camera', 'Inv. 21,5 °C · Est. 25,0 °C', 'Sonda 503 · MB#1'],
      [1353, '🚿 Bagno', isWinter ? 'Inv. 21,5 °C' : 'Pavimento escluso in estate', 'Sonda 503 · MB#2']
    ];
    nodes += wrapDrill('piano', 'COL Z PLC RNW1 RNW2 EPJ SND PP32', "Apri pianta dell'appartamento e funzionamento",
      `<rect class="drill-frame" x="790" y="84" width="684" height="520" rx="18"/>` +
      t(816, 118, 'svg-title', 16, '② APPARTAMENTO · Piano Unico (Zona Giorno e Zona Notte)', 'start') +
      ctaBtn(1348, 150, '🔍 Apri Pianta ▸', 196, 28, 12) +
      `<rect class="machine-sub" x="812" y="174" width="206" height="236" rx="12"/>` +
      t(915, 200, 'svg-title', 13.2, 'Pavimento Radiante (7 vie)') +
      t(915, 226, 'svg-sub', 11, '• Sala: 4 anelli S,S,S,S (OUT8)') +
      t(915, 248, 'svg-sub', 11, `• Bagno: 1 anello (${isWinter ? 'OUT9 ON' : 'Est. OFF'})`) +
      t(915, 270, 'svg-sub', 11, '• Camera: 2 anelli C1 (OUT11)') +
      pill(915, 380, isWinter ? 'Mandata 38,6 °C' : 'Sopra rugiada 19 °C', 10.5) +
      `<rect class="machine-sub" x="1034" y="174" width="204" height="236" rx="12"/>` +
      t(1136, 200, 'svg-title', 13.2, 'Controllo Unico') +
      t(1136, 226, 'svg-sub', 11, '• PLC Plus AO (43 I/O «DOMO 43»)') +
      t(1136, 248, 'svg-sub', 11, '• Display EPJgraph in Sala') +
      t(1136, 270, 'svg-sub', 11, '• 2 Sonde 503 + BMS Slave 62') +
      pill(1136, 380, 'Governa anche Cavedio', 10.2) +
      `<rect class="machine-sub" x="1254" y="174" width="198" height="236" rx="12"/>` +
      t(1353, 200, 'svg-title', 13.2, '2 × Deumidificatori RNW') +
      t(1353, 226, 'svg-temp', 11, 'RNW 1 Sala: >59% UR (OUT3)') +
      t(1353, 248, 'svg-temp', 11, 'RNW 2 Camera: >59% UR (OUT4)') +
      t(1353, 270, 'svg-sub', 10.6, 'Integraz. >27 °C: OUT10 · OUT5') +
      t(1353, 292, 'svg-sub', 10.6, 'Scarico sifonato PP32 Bagno') +
      pill(1353, 380, isWinter ? 'Spenti in inverno' : (isPeak ? '300 m³/h · Aria ~19 °C' : '200 m³/h · Aria ~26 °C'), 10.2) +
      t(816, 446, 'svg-sub', 11.4, 'I 3 locali serviti', 'start') +
      rooms.map(([cx, name, setp, probe]) =>
        `<rect class="machine-sub" x="${cx - 101}" y="462" width="202" height="114" rx="12"/>` +
        t(cx, 492, 'svg-title', 13, name) + t(cx, 516, 'svg-temp', 10.8, setp) + t(cx, 540, 'svg-sub', 10.4, probe)
      ).join('')
    );

    nodes += wrapDrill('controllo', 'QE-A TR3 EPJ SND BMS PLC RDZ', 'Apri schema dedicato al Sistema di Controllo',
      `<rect class="drill-frame" x="304" y="668" width="1170" height="164" rx="18"/>` +
      t(330, 700, 'svg-title', 15.5, '③ SISTEMA ELETTRICO E DI CONTROLLO · Quadro QE-A, Bus Digitali e 9 Uscite PLC', 'start') +
      ctaBtn(1324, 694, '🔍 Apri Schema Controllo ▸', 238, 28, 12) +
      `<rect class="machine-sub" x="326" y="718" width="268" height="94" rx="11"/>` +
      t(460, 744, 'svg-title', 12.8, 'Quadro Elettrico QE-A') +
      t(460, 766, 'svg-sub', 10.8, 'Q3 (230V PLC + TR3 24V SELV sonde)') +
      t(460, 786, 'svg-sub', 10.8, 'Q4 (230V potenza compressori RDZ)') +
      `<rect class="machine-sub" x="610" y="718" width="276" height="94" rx="11"/>` +
      t(748, 744, 'svg-title', 12.8, 'Display EPJgraph + CANbus') +
      t(748, 766, 'svg-sub', 10.8, 'Un solo schermo in Sala, collegato') +
      t(748, 786, 'svg-sub', 10.8, 'al PLC tramite CANbus') +
      `<rect class="machine-sub" x="902" y="718" width="276" height="94" rx="11"/>` +
      t(1040, 744, 'svg-title', 12.8, '2 Sonde 503 + BMS Slave 62') +
      t(1040, 766, 'svg-sub', 10.8, 'RS-485 19200 baud: T, UR e Rugiada') +
      t(1040, 786, 'svg-sub', 10.8, 'BMS 9600 baud: T esterna 5,6 °C') +
      `<rect class="machine-sub" x="1194" y="718" width="258" height="94" rx="11"/>` +
      t(1323, 744, 'svg-title', 12.8, 'PLC → 2 Schede RDZ') +
      t(1323, 766, 'svg-sub', 10.8, 'Domo invia consensi puliti; la scheda') +
      t(1323, 786, 'svg-sub', 10.8, 'RDZ verifica acqua ≤23 °C e HP')
    );

    return finalizeSvg(W, H, 'insieme', season, zones, pipes, nodes, dots);
  }

  // Pianta concettuale dell'appartamento: un collettore, un PLC e due RNW 411.
  if (stepKey === 'piano') {
    return renderConceptualFloor({
      id: 'pS',
      leftCaption: '1 · Acqua Radiante e Controllo (a parte)',
      centerCaption: '2 · Flussi Concettuali nei 3 Locali',
      rightCaption: '3 · 2 × Deumidificatori RNW 411 (a parte)',
      radRiserTitle: '⇄ Dorsale Pannelli da/verso Cavedio (20×15)',
      colTag: 'COL',
      colTitle: 'Collettore RBM 7 Vie',
      colSub: '4×Sala (OUT 8) · 1×Bagno (OUT 9) · 2×Camera (OUT 11)',
      headsTxt: 'Etichette testine: S · S · S · S · B1 · C1 · C1',
      plcMode: 0, plcTag: 'PLC QE-A',
      plcTitle: 'PLC (43 I/O «DOMO») + Quadro QE-A',
      plcRelays: 'OUT 8 Sala · OUT 9 Bagno · OUT 11 Camera · OUT 3/10 · 4/5 RNW',
      plcNote: 'Governa anche Pompa Taco (OUT 1) e Valvola TECH (OUT 2)',
      sensorMode: 0,
      sensorTitle: 'Display EPJgraph (Sala) + 2 Sonde 503',
      sensorSub: 'EPJ su CANbus · Camera (MB#1) e Bagno (MB#2) su RS-485',
      rnwTag: 'RNW1 RNW2',
      rooms: [
        { stepId: 'loc_sala', tags: 'Z EPJ', title: '🛋 SALA e CUCINA (4 anelli «S» · OUT 8)', sub: 'Attiva Inv. 21,5 °C / Est. 23,5 °C · Misura da Display EPJgraph', airTitle: 'RNW 1 · M220 + M170', probeBadge: 'Sonda: EPJ CAN', active: true },
        { stepId: 'loc_camera', tags: 'Z SND', title: '🛏 CAMERA (2 anelli «C1» · OUT 11)', sub: 'Attiva Inv. 21,5 °C / Est. 25,0 °C · Gruppo Notte', airTitle: 'RNW 2 · Bocchetta M160', probeBadge: 'Sonda 503 · MB#1', active: true },
        { stepId: 'loc_bagno', tags: 'Z SND PP32', title: '🚿 BAGNO (1 anello «B1» · OUT 9)', sub: isWinter ? 'Inverno ATTIVO (21,5 °C) + IRSAP elettrico' : '⊘ Pavimento ESCLUSO IN ESTATE («Attiva in Estate = No»)', airTitle: '', probeBadge: 'Sonda 503 · MB#2', active: isWinter }
      ],
      buildRightColumn: h => {
        const airCol = isPeak ? 'link' : 'success';
        const busT = isSummer ? 'accent' : 'border-strong';
        h.addNodes(wrapDrill('cavedio', 'MOD TECH', 'Linea acqua fredda diretta dal Cavedio Tecnico',
          `<rect class="drill-frame" x="1196" y="80" width="376" height="96" rx="13"/>` +
          t(1384, 106, 'svg-title', 13, '⇄ Acqua Fredda Cavedio (20×15)') +
          t(1384, 126, 'svg-temp', 10.8, isWinter ? 'Valvola TECH Chiusa (0 L/h)' : 'Mandata ~14,0 °C · Ritorno ~18,5 °C') +
          pill(1384, 152, '◀ Apri Cavedio Tecnico', 9.6)
        ));
        const water = { dim: isWinter, marker: isSummer };
        h.addPipes(line('pS-cw1-s', [[1320, 176], [1320, 212]], 'link', 'link', water));
        h.addPipes(line('pS-cw1-r', [[1448, 212], [1448, 176]], 'warning', 'warning', water));
        h.addPipes(line('pS-cw2-s', [[1572, 118], [1590, 118], [1590, 474], [1572, 474]], 'link', 'link', { ...water, thin: true }));
        h.addPipes(line('pS-cw2-r', [[1572, 534], [1606, 534], [1606, 94], [1572, 94]], 'warning', 'warning', { ...water, thin: true }));

        const rnw = (y, tag, title, sub, note, pillTxt) => wrapNode('deumidificatore_rnw', isPeak ? 1 : 0, tag, `Deumidificatore ${title}`,
          `<rect class="machine-card" x="1196" y="${y}" width="376" height="184" rx="14"/>` +
          t(1384, y + 26, 'svg-title', 13.2, title) +
          t(1384, y + 46, 'svg-sub', 10.2, sub) +
          rotor(1262, y + 102, 21, isSummer ? (isPeak ? 2.6 : 1.8) : 0) +
          t(1414, y + 98, 'svg-temp', 11.2, isWinter ? 'SPENTO (Inverno)' : (isPeak ? 'ATTIVO · 300 m³/h' : 'ATTIVO · 200 m³/h')) +
          t(1414, y + 118, 'svg-sub', 9.8, note) +
          pill(1384, y + 158, pillTxt, 9.6)
        );
        h.addNodes(rnw(212, 'RNW1', 'RNW 411 #1 · Zona Giorno (Sala)', 'UR > 59% (OUT 3) · T > 27 °C (OUT 10)', 'Condensa → sifone PP32 Bagno', '⚙ Spaccato RNW 1'));
        h.addNodes(rnw(424, 'RNW2', 'RNW 411 #2 · Zona Notte (Camera)', 'UR > 59% (OUT 4) · T > 27 °C (OUT 5)', 'Condensa → sifone PP32 Bagno', '⚙ Spaccato RNW 2'));

        const air = { kind: 'air', thin: true, dim: isWinter, marker: isSummer };
        h.addPipes(line('pS-air-s-sup', [[1196, 244], [1158, 244], [1158, 202], [1068, 202]], airCol, airCol, air));
        h.addPipes(line('pS-air-s-ret', [[1068, 254], [1130, 254], [1130, 274], [1196, 274]], 'warning', 'warning', air));
        h.addPipes(line('pS-air-c-sup', [[1196, 458], [1068, 458]], airCol, airCol, air));
        h.addPipes(line('pS-air-c-ret', [[1068, 496], [1196, 496]], 'warning', 'warning', air));
        h.addPipes(line('pS-pp32', [[1196, 582], [1142, 582], [1142, 748], [1068, 748]], 'link', 'link', { kind: 'condensate', dim: isWinter, marker: isSummer }));

        h.addNodes(wrapNode('scheda_rdz', isPeak ? 1 : 0, 'RDZ', '2 Schede elettroniche RDZ a bordo dei RNW 411',
          `<rect class="machine-card" x="1196" y="636" width="376" height="84" rx="12"/>` +
          t(1384, 662, 'svg-title', 12.6, '2 × Schede Bordo RDZ 0701448') +
          t(1384, 682, 'svg-sub', 10, '#1: OUT 3 · OUT 10 — #2: OUT 4 · OUT 5') +
          pill(1384, 704, '⚙ Spaccato RDZ', 9.4)
        ));
        h.addPipes(line('pS-rdz-pwr', [[1384, 636], [1384, 608]], isSummer ? 'danger' : 'border-strong', isSummer ? 'danger' : 'border-strong', { kind: 'power', thin: true, animated: isSummer, dim: !isSummer }));
        h.addPipes(line('pS-plc-rdz', [[424, 668], [442, 668], [442, 878], [1586, 878], [1586, 678], [1572, 678]], busT, busT, { kind: 'bus', thin: true, animated: isSummer, dim: !isSummer, marker: isSummer }));

        h.addNodes(wrapDrill('loc_apparati', 'COL RNW1 RNW2', 'Apri vista dettagliata apparati (Collettore 7 vie + 2 RNW)',
          `<rect class="drill-frame" x="1196" y="738" width="376" height="100" rx="13"/>` +
          t(1384, 764, 'svg-title', 12.6, '🔍 Vista Dettagliata Apparati') +
          t(1384, 784, 'svg-sub', 10, 'Cassetta RBM 7 vie + 2 botole RNW 411 viste da vicino') +
          pill(1384, 812, 'Apri Dettaglio Apparati ▸', 9.6)
        ));
      }
    });
  }

  // Schema del controllo: QE-A opzionale, sensori, un PLC e gli attuatori.
  if (stepKey === 'controllo') {
    const W = 1660, H = 900;
    let zones = '', pipes = '', nodes = '', dots = '';

    if (withPower) zones += `<rect class="zone-box" x="26" y="34" width="302" height="824" rx="18"/><text class="zone-caption" x="48" y="60">1 · Quadro Elettrico QE-A</text>`;
    zones += `<rect class="zone-box" x="356" y="34" width="356" height="824" rx="18"/><text class="zone-caption" x="378" y="60">2 · Sensori, BMS e Display EPJ</text>`;
    zones += `<rect class="zone-box" x="740" y="34" width="380" height="824" rx="18"/><text class="zone-caption" x="762" y="60">3 · Il Controllore PLC EVCO</text>`;
    zones += `<rect class="zone-box" x="1148" y="34" width="478" height="824" rx="18"/><text class="zone-caption" x="1170" y="60">4 · 9 Uscite OUT e Schede RDZ</text>`;

    if (withPower) {
      nodes += wrapNode('quadro_qea', 0, 'QE-A TR3', 'Partenza Q3 Termoregolazione e Trasformatore TR3 24V SELV',
        `<rect class="machine-card" x="46" y="88" width="262" height="236" rx="14"/>` +
        t(177, 116, 'svg-title', 14, 'Interruttore Q3 (Termoreg.)') +
        t(177, 135, 'svg-sub', 10.5, 'RCBO BTicino 10 A · 30 mA Tipo A') +
        `<rect class="machine-sub" x="62" y="150" width="230" height="68" rx="9"/>` +
        t(177, 174, 'svg-temp', 11.2, 'Fusibile F3.3 (2A gG) → 230 VAC') +
        t(177, 196, 'svg-sub', 10.2, 'Alimenta il PLC e le testine') +
        `<rect class="machine-sub" x="62" y="230" width="230" height="78" rx="9"/>` +
        t(177, 254, 'svg-temp', 11.2, 'F3.1 → Trasf. TR3 (100 VA) → F3.2') +
        t(177, 274, 'svg-sub', 10.2, 'Genera 24 V SELV isolati per Sonde 503') +
        pill(177, 296, '⚙ Spaccato QE-A / TR3', 9.8)
      );
      zones += `<rect class="callout-box" x="46" y="362" width="262" height="176" rx="13"/>` +
        t(177, 392, 'svg-title', 13, '⚠ DOPPIA ALIMENTAZIONE', 'middle', 'fill:var(--cp-accent)') +
        t(177, 416, 'svg-sub', 10.8, 'Sulle 2 schede RDZ coesistono:') +
        t(177, 438, 'svg-sub', 10.8, '• 230 V di potenza da Q4 (dx)') +
        t(177, 458, 'svg-sub', 10.8, '• Contatti di consenso da Q3/PLC (sx)') +
        t(177, 492, 'svg-temp', 10.8, 'Prima di aprire una macchina', 'middle', 'fill:var(--cp-accent)') +
        t(177, 510, 'svg-temp', 10.8, 'staccare SEMPRE sia Q3 sia Q4!', 'middle', 'fill:var(--cp-accent)');
      nodes += wrapNode('quadro_qea', 1, 'QE-A', 'Partenza Q4 Forza Motrice Deumidificatori',
        `<rect class="machine-card" x="46" y="576" width="262" height="196" rx="14"/>` +
        t(177, 608, 'svg-title', 14, 'Interruttore Q4 (Deumidif.)') +
        t(177, 629, 'svg-sub', 10.5, 'RCBO BTicino 10 A · 30 mA Tipo A') +
        `<rect class="machine-sub" x="62" y="648" width="230" height="76" rx="9"/>` +
        t(177, 674, 'svg-temp', 11.2, 'Linea 2,5 mm² → 230 VAC Forza') +
        t(177, 696, 'svg-sub', 10.2, 'Compressori e ventilatori 2 × RNW 411') +
        pill(177, 748, '⚙ Spaccato Linea Q4', 9.8)
      );
    }

    nodes += wrapNode('pannello_epj_sonde', 0, 'EPJ', 'Display EVCO EPJgraph in Sala (CANbus verso il PLC)',
      `<rect class="machine-card" x="376" y="88" width="316" height="148" rx="13"/>` +
      `<rect x="392" y="112" width="84" height="62" rx="6" fill="var(--cp-link)" fill-opacity=".2" stroke="var(--cp-link)"/>` +
      t(434, 138, 'svg-temp', 10.2, 'Nodo 99') +
      t(434, 158, 'svg-temp', 10.8, 'CANbus') +
      t(586, 122, 'svg-title', 13.4, 'Display EPJgraph in Sala') +
      t(586, 144, 'svg-sub', 10.4, 'Misura T+UR della Sala') +
      t(586, 162, 'svg-sub', 10.4, 'e imposta tutte le stanze') +
      pill(534, 210, '⚙ Spaccato EPJgraph + CANbus', 9.8)
    );
    nodes += wrapNode('pannello_epj_sonde', 1, 'SND', '2 Sonde 503 Modbus',
      `<rect class="machine-card" x="376" y="270" width="316" height="130" rx="13"/>` +
      t(534, 298, 'svg-title', 13.5, '2 × Sonde 503 NewtOhm') +
      t(534, 320, 'svg-temp', 10.8, 'RS-485 Master A2/B2 · 19200 8N1') +
      t(534, 340, 'svg-sub', 10.4, 'Ind. 1 Camera · Ind. 2 Bagno') +
      pill(534, 376, '⚙ Sonde + Punto di Rugiada', 9.6)
    );
    nodes += wrapNode('plc_evco', 0, 'BMS PLC', 'Supervisione Condominiale su Modbus Slave 62',
      `<rect class="machine-card" x="376" y="434" width="316" height="130" rx="13"/>` +
      t(534, 462, 'svg-title', 13.4, 'Supervisione Condominiale (BMS)') +
      t(534, 484, 'svg-temp', 10.8, 'RS-485 A1/B1 · Slave 62 · 9600 8N2') +
      t(534, 504, 'svg-sub', 10.4, 'Invia T_esterna (5,6 °C) e Stagione al PLC') +
      pill(534, 540, '⚙ Dettaglio Porta A1/B1', 9.6)
    );
    nodes += wrapNode('modulo_utenza', isWinter ? 0 : 1, 'MOD SAUTER', 'Sonda NTC mandata pannelli (ingresso AI1); posizione esatta non documentata',
      `<rect class="machine-card" x="376" y="598" width="316" height="130" rx="13"/>` +
      t(534, 626, 'svg-title', 13.4, 'Sonda NTC Mandata (Cavedio)') +
      t(534, 648, 'svg-temp', 10.8, 'Ingresso analogico AI1 sul PLC') +
      t(534, 668, 'svg-sub', 10.4, 'PI: dosa la primaria in base alla mandata miscelata') +
      pill(534, 704, 'Posizione NTC non documentata', 9.6)
    );

    const plcLines = [
      [208, 'svg-sub', '• Porta CAN+/CAN-: Display EPJgraph in Sala'],
      [230, 'svg-sub', '• Porta A2/B2: Master 2 sonde 503 (19200)'],
      [252, 'svg-sub', '• Porta A1/B1: Slave 62 BMS (9600 8N2)'],
      [274, 'svg-sub', '• Ingresso AI1: Sonda NTC mandata cavedio'],
      [340, 'svg-temp', 'Regia Generale + 9 Relè OUT cablati:'],
      [372, 'svg-sub', '• Curva climatica: 42 − 0,6×T_est = 38,6 °C'],
      [398, 'svg-sub', '• Limite rugiada: 11,7 °C → Est. 19,0 °C'],
      [436, 'svg-sub', '• OUT8 (4×Sala) · OUT9 (Bagno) · OUT11 (Camera)'],
      [470, 'svg-sub', '• OUT3 (Deum 59%) · OUT10 (Int 27 °C) → RNW 1'],
      [504, 'svg-sub', '• OUT4 (Deum 59%) · OUT5 (Int 27 °C) → RNW 2'],
      [538, 'svg-sub', '• OUT1 (Pompa Taco 60s) · OUT2 (TECH Cool)']
    ];
    nodes += wrapNode('plc_evco', 0, 'PLC', 'Controllore PLC EVCO c-pro 3 giga PLUS AO (43 I/O «DOMO 43»)',
      `<rect class="machine-card" x="760" y="88" width="340" height="738" rx="15"/>` +
      `<rect x="776" y="106" width="308" height="44" rx="6" fill="var(--cp-text)"/>` +
      `<text x="930" y="133" font-family="Segoe UI, sans-serif" font-size="13.5" font-weight="800" fill="var(--cp-bg)" text-anchor="middle">${esc('PLC EVCO · PLUS AO (43 I/O «DOMO 43»)')}</text>` +
      `<rect class="machine-sub" x="778" y="310" width="304" height="252" rx="9"/>` +
      plcLines.map(([y, cls, txt]) => t(930, y, cls, cls === 'svg-temp' ? 10.8 : 10.4, txt)).join('') +
      t(930, 606, 'svg-temp', 10.2, 'PI Valvola SAUTER: Banda 50 · Ti 300 s', 'middle', 'fill:var(--cp-accent)') +
      pill(930, 800, '⚙ Morsettiera PLC', 10)
    );

    const actCards = [
      { y: 88, m: 'collettore_rbm', mode: isWinter ? 0 : 1, tag: 'COL', title: 'Testine RBM Collettore (OUT8, OUT9, OUT11)', l1: `OUT8 4×Sala: ON · OUT9 Bagno: ${isWinter ? 'ON' : 'OFF (blocco estivo)'}`, l2: 'OUT11 2×Camera: ON · Testine 230 V NC', active: true },
      { y: 284, m: 'scheda_rdz', mode: isPeak ? 1 : 0, tag: 'RDZ RNW1', title: 'Scheda RDZ #1 · RNW 1 Zona Giorno', l1: `OUT3 Deum (>59%): ${isSummer ? 'CHIUSO' : 'APERTO'} · OUT10 Int (>27°): ${isPeak ? 'CHIUSO' : 'APERTO'}`, l2: 'Avvia compressore (Q4) solo se NTC H₂O ≤ 23 °C', active: isSummer, rdz: true },
      { y: 480, m: 'scheda_rdz', mode: isPeak ? 1 : 0, tag: 'RDZ RNW2', title: 'Scheda RDZ #2 · RNW 2 Zona Notte', l1: `OUT4 Deum (>59%): ${isSummer ? 'CHIUSO' : 'APERTO'} · OUT5 Int (>27°): ${isPeak ? 'CHIUSO' : 'APERTO'}`, l2: 'Autotrasformatore 200/300 m³/h + NTC H₂O ≤ 23 °C', active: isSummer, rdz: true },
      { y: 676, m: 'valvola_sauter', mode: isWinter ? 0 : 1, tag: 'SAUTER TACO TECH', title: 'Attuatori Cavedio Tecnico', l1: `PI → SAUTER (${isWinter ? '38,6 °C' : '19,0 °C'}) · OUT1 → Pompa Taco ES2 (ON, rit. 60s)`, l2: `OUT2 → Valvola Cool TECH: ${isSummer ? 'APERTA (~14 °C ai 2 RNW)' : 'CHIUSA (Inverno)'}`, active: true }
    ];
    for (const ac of actCards) {
      const tone = ac.active ? 'accent' : 'border-strong';
      nodes += wrapNode(ac.m, ac.mode, ac.tag, ac.title,
        `<rect class="machine-card" x="1168" y="${ac.y}" width="436" height="150" rx="13"/>` +
        t(1386, ac.y + 34, 'svg-title', 13.2, ac.title) +
        t(1386, ac.y + 62, 'svg-temp', 10.5, ac.l1) +
        t(1386, ac.y + 86, 'svg-sub', 10.2, ac.l2) +
        pill(1386, ac.y + 126, '⚙ Spaccato interno', 9.6)
      );
      pipes += line(`ctrl-out-${ac.y}`, [[1100, ac.y + 75], [1168, ac.y + 75]], tone, tone, { kind: 'bus', thin: true, animated: ac.active, dim: !ac.active });
    }

    pipes += line('ctrl-can', [[692, 162], [760, 162]], 'accent', 'accent', { kind: 'bus', thin: true });
    pipes += line('ctrl-mb', [[692, 335], [760, 335]], 'link', 'link', { kind: 'bus', thin: true });
    pipes += line('ctrl-bms', [[692, 499], [760, 499]], 'warning', 'warning', { kind: 'bus', thin: true });
    pipes += line('ctrl-ntc', [[692, 663], [760, 663]], 'warning', 'warning', { kind: 'bus', thin: true });

    if (withPower) {
      pipes += line('ctrl-24v', [[308, 268], [342, 268], [342, 335], [376, 335]], 'link', 'link', { kind: 'power', thin: true });
      pipes += line('ctrl-q3', [[248, 88], [248, 22], [930, 22], [930, 88]], 'danger', 'danger', { kind: 'power', thin: true });
      pipes += line('ctrl-q4-rdz1', [[46, 674], [12, 674], [12, 8], [1644, 8], [1644, 359], [1604, 359]], 'danger', 'danger', { groupId: 'ctrl-q4', kind: 'power', thin: true });
      pipes += line('ctrl-q4-rdz2', [[1644, 359], [1644, 555], [1604, 555]], 'danger', 'danger', { groupId: 'ctrl-q4', kind: 'power', thin: true });
      dots += jDot(1644, 359, 'danger', true);
    }

    return finalizeSvg(W, H, 'controllo', season, zones, pipes, nodes, dots);
  }

  return '';
}