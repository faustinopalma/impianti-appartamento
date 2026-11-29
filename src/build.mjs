import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { SITE_CONTENT } from './data/site-content.mjs';
import { mapStyle, renderApartmentMap, createFlowAnimator } from './apartment-maps.mjs';
import { renderComponentCutaway } from './component-cutaways.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const graph = JSON.parse(readFileSync(path.join(root, 'src', 'data', 'apartment-graph.json'), 'utf8'));

// Verifica coerenza tra nodi del grafo e componenti interattivi
for (const [nodeId, node] of Object.entries(graph.nodes)) {
  if (!SITE_CONTENT.machines[node.machine]) {
    throw new Error(`Nodo ${nodeId} punta a componente inesistente: ${node.machine}`);
  }
}

const template = readFileSync(path.join(root, 'src', 'templates', 'app.template.html'), 'utf8');
const html = template
  .replace('{{MAP_STYLE}}', mapStyle)
  .replace('{{CONTENT}}', JSON.stringify(SITE_CONTENT).replaceAll('<', '\\u003c'))
  .replace('{{MAP_RENDERER}}', renderApartmentMap.toString())
  .replace('{{CUTAWAY_RENDERER}}', renderComponentCutaway.toString())
  .replace('{{FLOW_ANIMATOR}}', createFlowAnimator.toString());

if (/\{\{[A-Z_]+\}\}/.test(html)) {
  throw new Error('Token template non espanso in app.template.html');
}

const docsDir = path.join(root, 'docs');
const diagDir = path.join(docsDir, 'diagrams');
mkdirSync(diagDir, { recursive: true });
writeFileSync(path.join(docsDir, 'index.html'), html, 'utf8');
writeFileSync(path.join(docsDir, '.nojekyll'), '', 'utf8');

// Esporta anche le 3 viste vettoriali SVG standalone con colori risolti per apertura in Inkscape
const lightBlock = template.split('html[data-theme="dark"]')[0];
const colours = Object.fromEntries([...lightBlock.matchAll(/--cp-([\w-]+):\s*([^;]+);/g)].map(m => [m[1], m[2].trim()]));

for (const [stepId, fileName] of [
  ['step1', 'vista1-principio-fisico.svg'],
  ['step2', 'vista2-mappa-completa-p13-p14.svg'],
  ['step3', 'vista3-quadro-bus-plc.svg']
]) {
  const rawSvg = renderApartmentMap(stepId, 'summer', stepId)
    .replace('>', `><style>${mapStyle}</style>`)
    .replace(/var\(--cp-([\w-]+)\)/g, (_, key) => {
      if (!colours[key]) throw new Error(`Variabile colore mancante: --cp-${key}`);
      return colours[key];
    });
  writeFileSync(path.join(diagDir, fileName), rawSvg, 'utf8');
}

console.log(`Build completata: ${Object.keys(graph.nodes).length} nodi grafo, ${Object.keys(SITE_CONTENT.machines).length} spaccati interni, 3 viste dinamiche generate in docs/index.html.`);
