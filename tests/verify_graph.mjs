import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE_CONTENT } from '../src/data/site-content.mjs';
import { renderApartmentMap } from '../src/apartment-maps.mjs';
import { renderComponentCutaway } from '../src/component-cutaways.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const graph = JSON.parse(readFileSync(path.join(root, 'src', 'data', 'apartment-graph.json'), 'utf8'));
const builtHtml = readFileSync(path.join(root, 'docs', 'index.html'), 'utf8');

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
  assert(reaches(adj, 'RAD_RET_JOIN', 'SAUTER_3W'), 'Il ritorno pannelli deve avere il ponte di ricircolo verso la 3 vie SAUTER');
  assert(!reaches(adj, 'COND_SUP', 'AFS_OUT') && !reaches(adj, 'AFS_IN', 'COND_RET'), 'Acqua tecnica e acqua sanitaria non devono mai mescolarsi');
  assert(!reaches(adj, 'DRAIN_PP32', 'COND_RET'), 'La condensa scaricata in PP32 non rientra nel circuito chiuso condominiale');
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

test('Copertura completa dei 12 spaccati interni e vincoli di privacy / tema Clawpilot', () => {
  const machineIds = Object.keys(SITE_CONTENT.machines);
  assert.equal(machineIds.length, 12);
  for (const id of machineIds) {
    const m = SITE_CONTENT.machines[id];
    assert(m.modes.length >= 2, `${id} deve avere almeno 2 modi operativi`);
    assert(m.parts.length >= 4, `${id} deve avere almeno 4 organi interni numerati`);
    for (let mi = 0; mi < m.modes.length; mi++) {
      const svg = renderComponentCutaway(id, mi, 0, 'test');
      assert(svg.includes('data-part-idx="0"'), `Pin organo mancante in ${id} modo ${mi}`);
    }
  }
  for (const step of ['semplificato', 'completo']) {
    for (const season of ['winter', 'summer', 'peak']) {
      const svg = renderApartmentMap(step, season, 't', SITE_CONTENT.p14ValveLabels);
      assert(svg.includes('data-open-machine='), `Nodi interattivi mancanti in ${step}/${season}`);
    }
  }
  // Verifica che tutti i 12 circuiti RBM siano fisicamente collegati in andata e ritorno nella mappa completa
  const fullSvg = renderApartmentMap('completo', 'summer', 'chk', SITE_CONTENT.p14ValveLabels);
  for (let i = 0; i < 5; i++) {
    assert(fullSvg.includes(`data-edge-id="p14-loop-${i}"`) && fullSvg.includes(`data-edge-id="p14-ret-${i}"`), `Circuito P14 #${i} incompleto`);
  }
  for (let i = 0; i < 7; i++) {
    assert(fullSvg.includes(`data-edge-id="p13-loop-${i}"`) && fullSvg.includes(`data-edge-id="p13-ret-${i}"`), `Circuito P13 #${i} incompleto`);
  }
  // Nessun riferimento privato nell'artefatto pubblico
  for (const forbidden of ['Eritrea', 'SAM IMPIANTI', 'BALCONI', 'fonti/foto', 'A.E.132']) {
    assert(!builtHtml.toLowerCase().includes(forbidden.toLowerCase()), `Termine riservato trovato nell'HTML pubblico: ${forbidden}`);
  }
});
