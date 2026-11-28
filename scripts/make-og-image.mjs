// Génère public/og-image.png (1200x630) à partir du contenu du profil.
// Une capture d'écran PNG ne contient aucune métadonnée EXIF ni XMP.
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { chromium } from '@playwright/test';
import { parse } from 'yaml';

const profile = Object.values(parse(readFileSync('src/content/profile.yaml', 'utf8')))[0];
const font = pathToFileURL(
  'node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2',
).href;

const html = `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:'Inter Variable';src:url('${font}') format('woff2-variations');font-weight:100 900}
body{margin:0;width:1200px;height:630px;background:#0f1218;color:#eceef3;font-family:'Inter Variable',sans-serif;
display:flex;flex-direction:column;justify-content:center;padding:0 96px;box-sizing:border-box}
p{margin:0}.t{color:#8f9bff;font-size:28px;font-weight:600;letter-spacing:.08em;text-transform:uppercase}
h1{margin:16px 0;font-size:168px;font-weight:800;letter-spacing:-.04em;line-height:1}
.a{font-size:36px;line-height:1.35;color:#b3b8c6;max-width:900px}
</style><p class="t">${profile.title}</p><h1>${profile.pseudonym}</h1><p class="a">${profile.tagline}</p>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html);
await page.evaluate(() => document.fonts.ready);
writeFileSync('public/og-image.png', await page.screenshot({ type: 'png' }));
await browser.close();
console.log('public/og-image.png généré');
