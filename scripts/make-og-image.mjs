// Génère public/og-image.png (1200x630) à partir du contenu du profil.
// Une capture d'écran PNG ne contient aucune métadonnée EXIF ni XMP.
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from '@playwright/test';
import { parse } from 'yaml';

const profile = Object.values(parse(readFileSync('src/content/profile.yaml', 'utf8')))[0];
const font = pathToFileURL(
  'node_modules/@fontsource-variable/instrument-sans/files/instrument-sans-latin-wght-normal.woff2',
).href;

// Bandeau de tuiles de Truchet (quarts de cercle) : même signature que le site, tirage fixe.
const tuiles = (() => {
  let etat = 20261128;
  const hasard = () => {
    etat = (etat + 0x6d2b79f5) >>> 0;
    let t = etat;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const taille = 90;
  let arcs = '';
  for (let i = 0; i < 14; i++) {
    const x = i * taille;
    const y = 540;
    arcs +=
      hasard() < 0.5
        ? `M${x + taille / 2} ${y}A${taille / 2} ${taille / 2} 0 0 1 ${x} ${y + taille / 2}M${x + taille} ${y + taille / 2}A${taille / 2} ${taille / 2} 0 0 1 ${x + taille / 2} ${y + taille}`
        : `M${x + taille / 2} ${y}A${taille / 2} ${taille / 2} 0 0 0 ${x + taille} ${y + taille / 2}M${x} ${y + taille / 2}A${taille / 2} ${taille / 2} 0 0 0 ${x + taille / 2} ${y + taille}`;
  }
  return `<svg width="1200" height="630" style="position:absolute;left:0;top:0"><path d="${arcs}" fill="none" stroke="#4fd1b0" stroke-width="26" opacity=".9"/></svg>`;
})();

const html = `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:'Instrument Sans Variable';src:url('${font}') format('woff2-variations');font-weight:400 700}
body{margin:0;width:1200px;height:630px;background:#0a1512;color:#e8f0ec;font-family:'Instrument Sans Variable',sans-serif;position:relative;overflow:hidden;
display:flex;flex-direction:column;justify-content:center;padding:0 96px;box-sizing:border-box}
p{margin:0}.t{color:#4fd1b0;font-size:32px;font-weight:500}
h1{margin:16px 0;font-size:168px;font-weight:600;letter-spacing:-.03em;line-height:1}
.a{font-size:36px;line-height:1.35;color:#9fb2aa;max-width:900px}
</style>${tuiles}<p class="t">${profile.title}</p><h1>${profile.name}</h1><p class="a">${profile.tagline}</p>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
// Un fichier local (et non about:blank) pour que la police du dépôt se charge réellement.
const fichier = join(mkdtempSync(join(tmpdir(), 'og-')), 'og.html');
writeFileSync(fichier, html);
await page.goto(pathToFileURL(fichier).href);
await page.evaluate(() => document.fonts.ready);
if (!(await page.evaluate(() => document.fonts.check("600 100px 'Instrument Sans Variable'")))) {
  throw new Error('La police Instrument Sans ne s’est pas chargée.');
}
writeFileSync('public/og-image.png', await page.screenshot({ type: 'png' }));
await browser.close();
console.log('public/og-image.png généré');
