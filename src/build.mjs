import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { SITE_CONTENT } from './data/site-content.mjs';
import { SINGLE_CONTENT, SINGLE_TRANSLATIONS } from './data/single-content.mjs';
import { localizedContent } from './data/content-locales.mjs';
import { localizeDiagram } from './diagram-locales.mjs';
import { mapStyle, renderApartmentMap, createFlowAnimator } from './apartment-maps.mjs';
import { renderRoomView } from './room-views.mjs';
import { renderComponentCutaway } from './component-cutaways.mjs';
import { renderSingleView } from './single-views.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const graph = JSON.parse(readFileSync(path.join(root, 'src', 'data', 'apartment-graph.json'), 'utf8'));

// Verifica coerenza tra nodi del grafo e componenti interattivi
for (const [nodeId, node] of Object.entries(graph.nodes)) {
  if (!SITE_CONTENT.machines[node.machine]) {
    throw new Error(`Nodo ${nodeId} punta a componente inesistente: ${node.machine}`);
  }
}

const template = readFileSync(path.join(root, 'src', 'templates', 'app.template.html'), 'utf8');
const serialize = value => JSON.stringify(value).replaceAll('<', '\\u003c');
const diagramLocaleSource = readFileSync(path.join(root, 'src', 'diagram-locales.mjs'), 'utf8')
  .replace(/^export (?=(?:function|const) )/gm, '');
const escapeHtml = value => value.replace(/&/g, '&amp;').replace(/</g, '&lt;');

function buildHtml(content, profile, extraTranslations) {
  const editions = Object.fromEntries(['en', 'zh-CN'].map(lang => [lang, localizedContent(content, lang, extraTranslations)]));
  const localeHelpers = `const contentEditions = ${serialize(editions)};
  const localizedContent = (original, language) => language === 'it' ? original : contentEditions[language];
  const localizeDiagram = (() => {
    ${diagramLocaleSource}
    return localizeDiagram;
  })();`;
  const html = template
    .replace('{{PAGE_TITLE}}', () => escapeHtml(content.title))
    .replace('{{MAP_STYLE}}', mapStyle)
    .replace('{{PROFILE}}', () => JSON.stringify(profile))
    .replace('{{CONTENT}}', () => serialize(content))
    .replace('{{LOCALE_HELPERS}}', () => localeHelpers)
    .replace('{{ROOM_RENDERER}}', () => renderRoomView.toString())
    .replace('{{SINGLE_RENDERER}}', () => renderSingleView.toString())
    .replace('{{MAP_RENDERER}}', () => renderApartmentMap.toString())
    .replace('{{CUTAWAY_RENDERER}}', () => renderComponentCutaway.toString())
    .replace('{{FLOW_ANIMATOR}}', () => createFlowAnimator.toString());
  if (/\{\{[A-Z_]+\}\}/.test(html)) {
    throw new Error(`Token template non espanso in app.template.html (${profile})`);
  }
  return html;
}

const docsDir = path.join(root, 'docs');
const diagDir = path.join(docsDir, 'diagrams');
if (existsSync(diagDir)) rmSync(diagDir, { recursive: true, force: true });
mkdirSync(diagDir, { recursive: true });
const internalDir = path.join(docsDir, 'interna');
mkdirSync(internalDir, { recursive: true });
writeFileSync(path.join(docsDir, 'index.html'), buildHtml(SINGLE_CONTENT, 'single', SINGLE_TRANSLATIONS), 'utf8');
// Keep the historical media URLs and leave inline SVG fragment references local.
writeFileSync(path.join(internalDir, 'index.html'), buildHtml(SITE_CONTENT, 'attico').replace(/(["'`])(?:\.\/)?media\//g, '$1../media/'), 'utf8');
writeFileSync(path.join(docsDir, '.nojekyll'), '', 'utf8');

// Le copie italiane mantengono gli URL storici; le traduzioni sono in sottocartelle.
const lightBlock = template.split('html[data-theme="dark"]')[0];
const colours = Object.fromEntries([...lightBlock.matchAll(/--cp-([\w-]+):\s*([^;]+);/g)].map(m => [m[1], m[2].trim()]));

for (const [stepId, fileName] of [
  ['insieme', '01-insieme-a-blocchi.svg'],
  ['cavedio', '02-cavedio-tecnico-reale.svg'],
  ['piano13', '03-pianta-piano-13.svg'],
  ['piano14', '04-pianta-piano-14.svg'],
  ['controllo', '05-sistema-di-controllo.svg'],
  ['loc_sala', '06-p13-sala-cucina-ripostiglio.svg'],
  ['loc_disimpegno_p13', '07-p13-disimpegno-rbm-rnw.svg'],
  ['loc_bagno1', '08-p13-bagno-1.svg'],
  ['loc_camera1', '09-p13-camera-1.svg'],
  ['loc_studio', '10-p14-studio-soppalco.svg'],
  ['loc_vano_p14', '11-p14-vano-tecnico-2xrnw.svg'],
  ['loc_bagno2', '12-p14-bagno-2.svg'],
  ['loc_camera3', '13-p14-camera-3.svg']
]) {
  const rawSvg = renderApartmentMap(stepId, 'summer', stepId, SITE_CONTENT.p14ValveLabels)
    .replace('>', `><style>${mapStyle}</style>`)
    .replace(/var\(--cp-([\w-]+)\)/g, (_, key) => {
      if (!colours[key]) throw new Error(`Variabile colore mancante: --cp-${key}`);
      return colours[key];
    });
  for (const language of ['it', 'en', 'zh-CN']) {
    const dir = language === 'it' ? diagDir : path.join(diagDir, language);
    mkdirSync(dir, { recursive: true });
    writeFileSync(path.join(dir, fileName), localizeDiagram(rawSvg, language), 'utf8');
  }
}

console.log('Build completata: atlante singolo piano in docs/index.html e atlante dell’attico in docs/interna/index.html.');
