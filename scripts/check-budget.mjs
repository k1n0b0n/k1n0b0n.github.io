// Budget de chargement de la page d'accueil (constitution IX, RGESN) :
// ≤ 150 Ko transférés, ≤ 10 requêtes, aucune requête vers un tiers, ≤ 2 polices et ≤ 90 Ko de polices.
// Le poids est celui d'un transfert compressé : gzip pour le texte, taille brute pour les formats déjà compressés.
import { Buffer } from 'node:buffer';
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

/** Taille maximale du script du motif, avant compression (constitution, principe I, v1.4.0). */
export const MAX_SCRIPT_BYTES = 1024;

/** Scripts exécutables écrits dans la page (hors données JSON-LD) : contenu des `<script>` sans `src`. */
export function findInlineScripts(html) {
  return [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
    .filter(
      ([, attributes]) =>
        !/\bsrc\s*=/.test(attributes) && !/application\/ld\+json/i.test(attributes),
    )
    .map(([, , body]) => body);
}

/** Motif tiré au hasard : fichiers de variantes que le script peut charger (`data-source`, `data-formes`). */
export function findMotifVariants(html) {
  const tag = html.match(/<div\b[^>]*\bdata-formes\s*=[^>]*>/i)?.[0];
  if (!tag) return null;
  const source = attr(tag, 'data-source');
  const formes = (attr(tag, 'data-formes') ?? '').split(/\s+/).filter(Boolean);
  return source && formes.length > 0 ? { source, formes } : null;
}

/** Problèmes du script du motif : au plus un script exécutable, 1 Ko, aucun appel hors du site. */
export function evaluateScripts(scripts) {
  const problems = [];
  if (scripts.length > 1) problems.push(`${scripts.length} scripts exécutables > 1 (principe I).`);
  for (const script of scripts) {
    const bytes = Buffer.byteLength(script);
    if (bytes > MAX_SCRIPT_BYTES) problems.push(`Script ${bytes} o > ${MAX_SCRIPT_BYTES} o.`);
    if (/https?:\/\/|\/\/[a-z]/i.test(script)) problems.push('Script : adresse absolue.');
    if ((script.match(/\bfetch\s*\(/g) ?? []).length > 1)
      problems.push('Script : plus d’un appel fetch.');
  }
  return problems;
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
  // Pire cas du motif tiré au hasard : la variante compressée la plus lourde, plus une requête.
  const variantProblems = [];
  let requests = 1 + resources.length;
  let variantBytes = 0;
  const motif = findMotifVariants(html);
  if (motif) {
    for (const forme of motif.formes) {
      const file = join(dist, decodeURIComponent(motif.source), `${forme}.html`);
      if (!existsSync(file)) {
        variantProblems.push(`Variante introuvable dans dist : ${motif.source}${forme}.html`);
        continue;
      }
      variantBytes = Math.max(variantBytes, transferred(file, readFileSync(file)));
    }
    bytes += variantBytes;
    requests += 1;
  }
  const problems = [
    ...missing.map((url) => `Ressource introuvable dans dist : ${url}`),
    ...variantProblems,
    ...evaluateScripts(findInlineScripts(html)),
    ...evaluateBudget({
      bytes,
      requests,
      external: externalReferences(html, css + inlineCss),
      fonts,
    }),
  ];
  for (const problem of problems) console.log(problem);
  console.log(
    `check-budget : ${bytes} o (dont ${variantBytes} o pour la variante tirée la plus lourde), ${requests} requête(s), ${fonts.length} police(s), ${problems.length} problème(s).`,
  );
  process.exit(problems.length > 0 ? 1 : 0);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
