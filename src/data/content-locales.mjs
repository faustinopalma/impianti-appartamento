import { translations } from './content-locales-strings.mjs';

// Keys, navigation targets, paths, CSS classes and tag references are language-neutral.
function isReference(path) {
  const key = path.at(-1);
  return ['id', 'cls', 'kind', 'target', 'parentStep', 'machine', 'cat', 'step', 'season', 'src', 'manualUrl'].includes(key)
    || path.at(-2) === 'tags'
    || (key === '0' && ['tagCats', 'layerFilters'].includes(path.at(-3)));
}

export function localizedContent(original, lang, extra) {
  if (lang !== 'en' && lang !== 'zh-CN') return original;
  const column = lang === 'en' ? 0 : 1;
  function visit(value, path) {
    if (typeof value === 'string' && !isReference(path)) {
      const entry = translations.get(value) ?? extra?.get(value);
      if (!entry) throw new Error(`Missing ${lang} content at ${path.join('.')}: ${value}`);
      return entry[column];
    }
    if (Array.isArray(value)) return value.map((v, i) => visit(v, [...path, String(i)]));
    if (value !== null && typeof value === 'object')
      return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, visit(v, [...path, k])]));
    return value;
  }
  return visit(original, []);
}
