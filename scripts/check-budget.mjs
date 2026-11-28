// Budget de chargement de la page d'accueil (constitution IX, RGESN) :
// ≤ 150 Ko transférés, ≤ 10 requêtes, aucune requête vers un tiers, ≤ 2 polices et ≤ 90 Ko de polices.
// Le poids est celui d'un transfert compressé : gzip pour le texte, taille brute pour les formats déjà compressés.
import { existsSync, readFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

const MAX_BYTES = 150_000;
const MAX_REQUESTS = 10;
const MAX_FONTS = 2;
const MAX_FONT_BYTES = 90_000;
const LOADED_RELS = ['stylesheet', 'preload', 'modulepreload', 'icon', 'apple-touch-icon'];

const attr = (tag, name) => tag.match(new RegExp(`\\s${name}\\s*=\\s*["']([^"']*)["']`, 'i'))?.[1];

/** URLs des ressources chargées au premier affichage (pas les liens ni les métadonnées). */
export function findResources(html) {
  const urls = [];
  for (const [tag] of html.matchAll(/<(link|script|img|source|video|audio|iframe)\b[^>]*>/gi)) {
    const name = tag.match(/^<(\w+)/)[1].toLowerCase();
    if (name === 'link') {
      const rels = (attr(tag, 'rel') ?? '').toLowerCase().split(/\s+/);
      const href = attr(tag, 'href');
      if (href && rels.some((rel) => LOADED_RELS.includes(rel))) urls.push(href);
    } else {
      const src = attr(tag, 'src');
      if (src) urls.push(src);
    }
  }
  return urls;
}

const isExternal = (url) => /^(?:[a-z][a-z0-9+.-]*:)?\/\//i.test(url) && !url.startsWith('data:');

/** Ressources du HTML et url() du CSS qui pointent hors du site. */
export function externalReferences(html, css) {
  const found = findResources(html).filter(isExternal);
  for (const m of css.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/gi)) {
    if (isExternal(m[1])) found.push(m[1]);
  }
  return found;
}

export function evaluateBudget({ bytes, requests, external, fonts }) {
  const problems = [];
  if (bytes > MAX_BYTES) problems.push(`Poids ${bytes} o > ${MAX_BYTES} o.`);
  if (requests > MAX_REQUESTS) problems.push(`${requests} requêtes > ${MAX_REQUESTS}.`);
  for (const url of external) problems.push(`Référence vers un tiers : ${url}`);
  if (fonts.length > MAX_FONTS) problems.push(`${fonts.length} polices > ${MAX_FONTS}.`);
  const fontBytes = fonts.reduce((sum, font) => sum + font.bytes, 0);
  if (fontBytes > MAX_FONT_BYTES) problems.push(`Polices ${fontBytes} o > ${MAX_FONT_BYTES} o.`);
  return problems;
}

const transferred = (file, buffer) =>
  /\.(html|css|js|mjs|svg|json|txt|xml)$/.test(file)
    ? gzipSync(buffer, { level: 9 }).length
    : buffer.length;

function main() {
  const dist = 'dist';
  if (!existsSync(join(dist, 'index.html'))) {
    console.error('dist/index.html introuvable : lancer npm run build d’abord.');
    process.exit(1);
  }
  const htmlBuffer = readFileSync(join(dist, 'index.html'));
  const html = htmlBuffer.toString('utf8');
  let bytes = transferred('index.html', htmlBuffer);
  const resources = findResources(html);
  const fonts = [];
  let css = '';
  const missing = [];
  for (const url of resources) {
    if (isExternal(url)) continue;
    const file = join(dist, decodeURIComponent(url.split(/[?#]/)[0]));
    if (!existsSync(file)) {
      missing.push(url);
      continue;
    }
    const buffer = readFileSync(file);
    bytes += transferred(file, buffer);
    if (extname(file) === '.css') css += buffer.toString('utf8');
    if (extname(file) === '.woff2') fonts.push({ file, bytes: buffer.length });
  }
  const inlineCss = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)]
    .map((m) => m[1])
    .join('\n');
  const problems = [
    ...missing.map((url) => `Ressource introuvable dans dist : ${url}`),
    ...evaluateBudget({
      bytes,
      requests: 1 + resources.length,
      external: externalReferences(html, css + inlineCss),
      fonts,
    }),
  ];
  for (const problem of problems) console.log(problem);
  console.log(
    `check-budget : ${bytes} o, ${1 + resources.length} requête(s), ${fonts.length} police(s), ${problems.length} problème(s).`,
  );
  process.exit(problems.length > 0 ? 1 : 0);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
