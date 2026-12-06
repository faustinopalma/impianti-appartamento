import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE_CONTENT } from '../src/data/site-content.mjs';
import { SINGLE_CONTENT, SINGLE_TRANSLATIONS } from '../src/data/single-content.mjs';
import { localizedContent } from '../src/data/content-locales.mjs';
import { localizeDiagram } from '../src/diagram-locales.mjs';
import { renderApartmentMap } from '../src/apartment-maps.mjs';
import { renderComponentCutaway } from '../src/component-cutaways.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const graph = JSON.parse(readFileSync(path.join(root, 'src', 'data', 'apartment-graph.json'), 'utf8'));
const builtHtml = ['index.html', 'interna/index.html'].map(file => readFileSync(path.join(root, 'docs', file), 'utf8')).join('\n');

test('Le edizioni localizzate mantengono gli stessi collegamenti, flussi e foto', () => {
  const targets = svg => [...svg.matchAll(/\b(data-(?:edge-id|open-machine|drill-step|part-idx))="([^"]+)"/g)]
    .map(match => match[0]);
  for (const language of ['en', 'zh-CN']) {
    const edition = localizedContent(SITE_CONTENT, language);
    assert.deepEqual(edition.steps.map(step => step.id), SITE_CONTENT.steps.map(step => step.id));
    for (const step of edition.steps) {
      for (const season of ['winter', 'summer', 'peak']) {
        const svg = renderApartmentMap(step.id, season, 'locale', SITE_CONTENT.p14ValveLabels);
        const translated = localizeDiagram(svg, language);
        assert.notEqual(translated, svg);
        assert.deepEqual(targets(translated), targets(svg));
      }
    }
    for (const [id, machine] of Object.entries(edition.machines)) {
      const original = SITE_CONTENT.machines[id];
      assert.deepEqual(machine.photos.map(p => p.src), original.photos.map(p => p.src));
      assert.deepEqual(machine.tags, original.tags);
      for (let mode = 0; mode < machine.modes.length; mode++) {
        const svg = renderComponentCutaway(id, mode, 0, 'locale');
        assert.deepEqual(targets(localizeDiagram(svg, language)), targets(svg));
      }
    }
  }
});

function buildAdjacency(runs) {
  const adj = new Map();
  for (const run of runs) {
    for (let i = 1; i < run.length; i++) {
      const a = run[i - 1], b = run[i];
      if (!adj.has(a)) adj.set(a, []);
      adj.get(a).push(b);
    }
  }
  return adj;
}

function reaches(adj, start, goal) {
  const q = [start], seen = new Set();
  while (q.length) {
    const cur = q.shift();
    if (cur === goal) return true;
    if (seen.has(cur)) continue;
    seen.add(cur);
    q.push(...(adj.get(cur) || []));
  }
  return false;
}

test('Isolamento idraulico tra circuito termico chiuso, acqua sanitaria e scarico condensa PP32', () => {
  const adj = buildAdjacency([...graph.hydraulicRuns, ...graph.condensateRuns]);
  assert(reaches(adj, 'COND_SUP', 'ELF2') && reaches(adj, 'ELF2', 'COND_RET'), 'Il circuito termico deve chiudersi attraverso ELF 2');
  assert(!reaches(adj, 'COND_SUP', 'AFS_OUT') && !reaches(adj, 'AFS_IN', 'COND_RET'), 'Acqua tecnica e acqua sanitaria non devono mai mescolarsi');
  assert(!reaches(adj, 'DRAIN_PP32', 'COND_RET'), 'La condensa scaricata in PP32 non rientra nel circuito chiuso condominiale');
});

test('Modulo fotografato: dosaggio a due vie, ricircolo esterno e Taco sulla mandata', () => {
  const adj = buildAdjacency(graph.hydraulicRuns);
  const inputs = node => [...adj.keys()].filter(k => adj.get(k).includes(node)).sort();
  assert.deepEqual(inputs('SAUTER_2W'), ['MOD_TEE']);
  assert.deepEqual(adj.get('SAUTER_2W'), ['MIX_EXT']);
  assert.deepEqual(inputs('MIX_EXT'), ['RAD_RET_SPLIT', 'SAUTER_2W']);
  assert.deepEqual(adj.get('MIX_EXT'), ['TACO_ES2']);
  assert.deepEqual(adj.get('TACO_ES2'), ['RAD_SPLIT']);
  assert(!graph.hydraulicRuns.flat().includes('NTC_MAND'), 'La sonda misura la mandata, ma la sua posizione rispetto a Taco non è documentata');
  assert.deepEqual(inputs('COMMON_RET_JOIN'), ['DEUM_RET_JOIN', 'RAD_RET_SPLIT']);
  assert.deepEqual(adj.get('COMMON_RET_JOIN'), ['ELF2']);
  assert.deepEqual(adj.get('RAD_RET_SPLIT').slice().sort(), ['COMMON_RET_JOIN', 'MIX_EXT']);
  for (const floor of [13, 14]) assert(reaches(adj, 'TACO_ES2', `COL${floor}_SUP`));
  assert(!reaches(adj, 'DEUM_RET_JOIN', 'MIX_EXT'));
});

test('Nel cavedio tubi, frecce e particelle distinguono primaria e mandata miscelata', () => {
  for (const season of ['winter', 'summer', 'peak']) {
    const svg = renderApartmentMap('cavedio', season, 'mix');
    const tone = id => {
      const path = svg.match(new RegExp(`<path\\b[^>]*data-edge-id="${id}"[^>]*>`))?.[0];
      assert(path, id);
      const color = path.match(/style="stroke:var\(--cp-([\w-]+)\)"/)?.[1];
      assert(color && path.includes(`data-temp-start="${color}" data-temp-end="${color}"`) &&
        path.includes(`marker-end="url(#mix-arr-${color})"`), id);
      return color;
    };
    const primary = tone('cav-sauter-mix'), mixed = tone('cav-mix-taco');
    assert.equal(primary, tone('cav-pri-sauter'));
    assert.notEqual(mixed, primary);
    assert.equal(mixed, season === 'winter' ? 'accent' : 'cool-supply');
    assert.notEqual(mixed, tone('cav-remix'));
    assert.equal(mixed, tone('cav-taco-out'));
    assert.equal(mixed, tone('cav-loop-pan-in'));
  }
});

test('Il ponte orizzontale finisce sul tratto verticale tra SAUTER e Taco in ogni stagione', () => {
  for (const season of ['winter', 'summer', 'peak']) {
    const svg = renderApartmentMap('cavedio', season, 'mix');
    const endpoints = id => {
      const path = svg.match(new RegExp(`<path d="([^"]+)"[^>]*data-flow-path="1"[^>]*data-edge-id="${id}"`));
      assert(path, `Manca il flusso attivo ${id}/${season}`);
      return [...path[1].matchAll(/[ML](-?\d+) (-?\d+)/g)].map(m => [+m[1], +m[2]]);
    };
    const [valveOut, mix] = endpoints('cav-sauter-mix');
    const [tee, elbow, bridgeEnd] = endpoints('cav-remix');
    const [pumpFeed, pumpIn] = endpoints('cav-mix-taco');
    const [split, join] = endpoints('cav-rear-branch');
    assert.deepEqual(endpoints('cav-ret-pan-up').at(-1), split);
    if (season !== 'winter') assert.deepEqual(endpoints('cav-ret-deum-up').at(-1), join);
    assert.deepEqual(split, tee);
    assert.deepEqual(endpoints('cav-ret-pan-net')[0], join);
    assert(join[0] > tee[0]);
    assert.deepEqual(bridgeEnd, mix);
    assert.deepEqual(pumpFeed, mix);
    assert(tee[0] > mix[0] && tee[1] > mix[1] && elbow[0] === tee[0]);
    assert(valveOut[0] === mix[0] && mix[0] === pumpIn[0]);
    assert(valveOut[1] < mix[1] && mix[1] < pumpIn[1]);
  }
});

test('Coerenza morsettiere PLC P13 (43 I/O) e P14 (28 I/O), bagni estivi e reti CAN / RS-485', () => {
  assert.deepEqual(graph.nodes.PLC13.wiredRelays, [1, 2, 3, 8, 9, 10, 11]);
  assert.deepEqual(graph.nodes.PLC14.wiredRelays, [1, 3, 4, 5, 6, 8, 9]);
  assert.equal(graph.nodes.Z13_BAGNO1.summerActive, false);
  assert.equal(graph.nodes.Z14_BAGNO2.summerActive, false);
  assert.equal(graph.nodes.PLC13.modbusSlave.addr, 62);
  assert.equal(graph.nodes.PLC14.modbusSlave, null);
  assert.equal(graph.nodes.RNW14_1.rhSet, 48);
  assert.equal(graph.nodes.RNW14_2.rhSet, 61);
  const can = graph.busLinks.find(b => b.bus === 'CAN');
  assert.deepEqual(can.nodes, ['EPJGRAPH', 'PLC13', 'PLC14']);
});

test('Atlante singolo piano: tradotto, navigabile e senza riferimenti ai due piani dell’attico', () => {
  const ids = SINGLE_CONTENT.steps.map(step => step.id);
  assert.deepEqual(ids, ['insieme', 'cavedio', 'piano', 'controllo', 'loc_sala', 'loc_camera', 'loc_bagno', 'loc_apparati']);
  const floorRefs = /P1[34]\b|Piano 1[34]|PLC1[34]|Bagno ?[12]\b|Camera ?[13]\b|Studio\b|12 anelli|3 RNW/;
  const targets = svg => [...svg.matchAll(/\b(data-(?:edge-id|open-machine|drill-step|part-idx))="([^"]+)"/g)].map(m => m[0]);
  for (const language of ['en', 'zh-CN']) {
    const edition = localizedContent(SINGLE_CONTENT, language, SINGLE_TRANSLATIONS);
    assert.deepEqual(edition.steps.map(step => step.id), ids);
  }
  for (const step of ids) {
    for (const season of ['winter', 'summer', 'peak']) {
      for (const withPower of [true, false]) {
        const svg = renderApartmentMap(step, season, 'single', null, withPower, 'single');
        assert(!floorRefs.test(svg.replace(/<[^>]+>/g, ' ')), `Riferimento ai piani dell’attico in ${step}/${season}`);
        for (const m of svg.matchAll(/data-open-machine="([^"]+)"/g)) assert(SINGLE_CONTENT.machines[m[1]], `${step}: ${m[1]}`);
        for (const m of svg.matchAll(/data-drill-step="([^"]+)"/g)) assert(ids.includes(m[1]), `${step}: ${m[1]}`);
        for (const language of ['en', 'zh-CN']) assert.deepEqual(targets(localizeDiagram(svg, language)), targets(svg));
      }
    }
  }
  for (const step of SINGLE_CONTENT.steps) {
    for (const dt of step.drillTargets || []) {
      if (dt.kind === 'step') assert(ids.includes(dt.target), `${step.id}: ${dt.target}`);
      else assert(dt.mode < SINGLE_CONTENT.machines[dt.target].modes.length, `${step.id}: ${dt.target}/${dt.mode}`);
    }
  }
  for (const [id, machine] of Object.entries(SINGLE_CONTENT.machines)) {
    for (const tag of machine.tags) assert(SINGLE_CONTENT.tags[tag], `${id}: tag ${tag}`);
    for (let mode = 0; mode < machine.modes.length; mode++) {
      assert(!floorRefs.test(renderComponentCutaway(id, mode, 0, 'single', 'single').replace(/<[^>]+>/g, ' ')), `${id} modo ${mode}`);
    }
  }
  const rootHtml = readFileSync(path.join(root, 'docs', 'index.html'), 'utf8');
  const internalHtml = readFileSync(path.join(root, 'docs', 'interna', 'index.html'), 'utf8');
  assert(rootHtml.includes('const PROFILE = "single"') && internalHtml.includes('const PROFILE = "attico"'));
  assert(rootHtml.includes("attico: 'interna/'") && internalHtml.includes("single: '../'"));
});

test('Copertura completa dei 12 spaccati interni e vincoli di privacy / tema Clawpilot', () => {
  const machineIds = Object.keys(SITE_CONTENT.machines);
  assert.equal(machineIds.length, 12);
  for (const id of machineIds) {
    const m = SITE_CONTENT.machines[id];
    assert(m.modes.length >= 2, `${id} deve avere almeno 2 modi operativi`);
    assert(m.parts.length >= 4, `${id} deve avere almeno 4 organi interni numerati`);
    assert(Array.isArray(m.photos) && m.photos.length >= 2, `${id} deve avere almeno 2 foto/estratti documentali`);
    for (const ph of m.photos) {
      const rel = ph.src.replace(/^\.\//, '');
      const st = statSync(path.join(root, 'docs', rel));
      assert(st.size > 5000, `Immagine troppo piccola o vuota per ${id}: ${ph.src}`);
    }
    for (let mi = 0; mi < m.modes.length; mi++) {
      const svg = renderComponentCutaway(id, mi, 0, 'test');
      assert(svg.includes('data-part-idx="0"'), `Pin organo mancante in ${id} modo ${mi}`);
    }
  }
  const allStepIds = SITE_CONTENT.steps.map(s => s.id);
  assert.equal(allStepIds.length, 13, 'Attese 13 viste (5 macro + 8 locali reali dedicati)');
  for (const step of allStepIds) {
    for (const season of ['winter', 'summer', 'peak']) {
      const svg = renderApartmentMap(step, season, 't', SITE_CONTENT.p14ValveLabels);
      if (step === 'insieme') {
        assert(svg.includes('data-drill-step="cavedio"') && svg.includes('data-drill-step="piano13"') && svg.includes('data-drill-step="piano14"') && svg.includes('data-drill-step="controllo"'), 'Blocchi drill-down mancanti in insieme');
        assert(!svg.toLowerCase().includes('contatore volumetrico'), 'Nessuna distrazione sanitaria nella vista insieme');
      } else {
        assert(svg.includes('data-open-machine='), `Nodi interattivi mancanti in ${step}/${season}`);
      }
      // Ogni target data-open-machine e data-drill-step deve puntare a un ID valido
      for (const m of svg.matchAll(/data-open-machine="([^"]+)"/g)) {
        assert(SITE_CONTENT.machines[m[1]], `Target componente inesistente "${m[1]}" in ${step}`);
      }
      for (const d of svg.matchAll(/data-drill-step="([^"]+)"/g)) {
        assert(allStepIds.includes(d[1]), `Target drill-step inesistente "${d[1]}" in ${step}`);
      }
    }
  }
  // Verifica che le piante P13 e P14 permettano lo zoom semantico su tutti gli 8 locali reali
  const p13Svg = renderApartmentMap('piano13', 'summer', 'chk13');
  for (const r13 of ['loc_sala', 'loc_disimpegno_p13', 'loc_bagno1', 'loc_camera1']) {
    assert(p13Svg.includes(`data-drill-step="${r13}"`), `Zoom locale mancante in Pianta P13: ${r13}`);
  }
  const p14Svg = renderApartmentMap('piano14', 'summer', 'chk14');
  for (const r14 of ['loc_studio', 'loc_vano_p14', 'loc_bagno2', 'loc_camera3']) {
    assert(p14Svg.includes(`data-drill-step="${r14}"`), `Zoom locale mancante in Pianta P14: ${r14}`);
  }
  // L’acqua sanitaria resta visibile ma separata dallo schema termico.
  const cavSvg = renderApartmentMap('cavedio', 'winter', 'chkcav');
  assert(cavSvg.includes('FUORI SCOPE TERMICO'), 'Acqua sanitaria non marcata come fuori scope nel Cavedio');
  // Verifica che l'estrattore usi solo manuali/schede tecniche e mai le foto scattate nell'appartamento
  const extractorSrc = readFileSync(path.join(root, 'src', 'extract-photos.py'), 'utf8');
  assert(!extractorSrc.includes('foto/') && !extractorSrc.includes('_iOS'), 'extract-photos.py deve ritagliare solo dai manuali ufficiali, mai dalle foto amatoriali');
  // Nessun riferimento privato nell'artefatto pubblico
  for (const forbidden of ['Eritrea', 'SAM IMPIANTI', 'BALCONI', 'fonti/foto', 'A.E.132']) {
    assert(!builtHtml.toLowerCase().includes(forbidden.toLowerCase()), `Termine riservato trovato nell'HTML pubblico: ${forbidden}`);
  }
});
