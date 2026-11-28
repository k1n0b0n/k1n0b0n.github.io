// Vérifie les images des pages construites : dimensions explicites, format moderne,
// chargement différé sous la ligne de flottaison (toute image sauf la première).
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const MODERN = /\.(webp|avif|svg)(\?.*)?$/i;

const pages = readdirSync('dist', { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile() && entry.name.endsWith('.html'))
  .map((entry) => join(entry.parentPath, entry.name));

let failures = 0;
let total = 0;
for (const page of pages) {
  const html = readFileSync(page, 'utf8');
  const images = [...html.matchAll(/<img\b[^>]*>/gi)].map((match) => match[0]);
  for (const [index, tag] of images.entries()) {
    total++;
    const attr = (name) => tag.match(new RegExp(`\\s${name}=["']([^"']*)["']`, 'i'))?.[1];
    const src = attr('src') ?? '';
    const problems = [];
    if (!attr('width') || !attr('height')) problems.push('width/height manquants');
    if (!MODERN.test(src)) problems.push('format non moderne (WebP, AVIF ou SVG attendu)');
    if (attr('alt') === undefined) problems.push('attribut alt manquant');
    if (index > 0 && attr('loading') !== 'lazy') problems.push('loading="lazy" manquant');
    for (const problem of problems) {
      console.log(`${page} : <img src="${src}"> ${problem}`);
      failures++;
    }
  }
}
console.log(`check-images : ${pages.length} page(s), ${total} image(s), ${failures} problème(s).`);
process.exit(failures > 0 ? 1 : 0);
