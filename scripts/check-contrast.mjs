// Contrastes de la palette : AA dans les thèmes clair et sombre.
// Échoue aussi si une couleur hexadécimale est écrite en dur hors de src/styles/tokens.css.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const tokens = readFileSync('src/styles/tokens.css', 'utf8');

const readTokens = (block) =>
  Object.fromEntries(
    [...block.matchAll(/--([a-z-]+):\s*(#[0-9a-fA-F]{6})\s*;/g)].map((m) => [m[1], m[2]]),
  );

const darkBlock = tokens.match(
  /@media \(prefers-color-scheme: dark\)\s*\{\s*:root\s*\{([\s\S]*?)\}\s*\}/,
)?.[1];
if (!darkBlock) throw new Error('Bloc sombre introuvable dans src/styles/tokens.css.');
const lightBlock = tokens.match(/:root\s*\{([\s\S]*?)\n\}/)?.[1] ?? '';
const light = readTokens(lightBlock);
const dark = { ...light, ...readTokens(darkBlock) };

const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (high + 0.05) / (low + 0.05);
};

// [premier plan, arrière-plan, seuil]
const pairs = [
  ['texte', 'fond', 4.5],
  ['texte', 'surface', 4.5],
  ['texte', 'surface-haute', 4.5],
  ['texte-doux', 'fond', 4.5],
  ['texte-doux', 'surface', 4.5],
  ['texte-doux', 'surface-haute', 4.5],
  ['accent', 'fond', 4.5],
  ['accent', 'surface', 4.5],
  ['accent-texte', 'accent', 4.5],
  ['focus', 'fond', 3],
  ['focus', 'surface', 3],
  ['bordure-forte', 'fond', 3],
  ['bordure-forte', 'surface', 3],
  // Bandeaux teintés (points forts) et fonds d'accent (appel à l'action).
  ['texte', 'teinte', 4.5],
  ['texte-doux', 'teinte', 4.5],
  ['accent', 'teinte', 4.5],
  ['focus', 'teinte', 3],
  ['bordure-forte', 'teinte', 3],
  ['focus-sur-accent', 'accent', 3],
];

let failures = 0;
for (const [name, theme] of [
  ['clair', light],
  ['sombre', dark],
]) {
  for (const [fg, bg, threshold] of pairs) {
    if (!theme[fg] || !theme[bg]) {
      console.log(`Jeton manquant dans le thème ${name} : ${!theme[fg] ? fg : bg}`);
      failures++;
      continue;
    }
    const value = ratio(theme[fg], theme[bg]);
    if (value < threshold) {
      console.log(`Contraste ${value.toFixed(2)} < ${threshold} (${name}) : ${fg} sur ${bg}`);
      failures++;
    }
  }
}

const filesIn = (dir) =>
  existsSync(dir)
    ? readdirSync(dir, { recursive: true, withFileTypes: true })
        .filter((entry) => entry.isFile())
        .map((entry) => join(entry.parentPath, entry.name))
    : [];
const toCheck = [];
for (const file of filesIn('src/styles')) {
  if (file.endsWith('.css') && !file.endsWith('tokens.css')) {
    toCheck.push([file, readFileSync(file, 'utf8')]);
  }
}
for (const file of [
  ...filesIn('src/components'),
  ...filesIn('src/layouts'),
  ...filesIn('src/pages'),
]) {
  if (!file.endsWith('.astro')) continue;
  const blocks = [...readFileSync(file, 'utf8').matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(
    (m) => m[1],
  );
  if (blocks.length) toCheck.push([file, blocks.join('\n')]);
}
for (const [file, text] of toCheck) {
  for (const m of text.matchAll(/#[0-9a-fA-F]{3,8}\b/g)) {
    console.log(`${file} : couleur en dur ${m[0]}, utiliser un jeton de tokens.css.`);
    failures++;
  }
}

console.log(`check-contrast : ${pairs.length * 2} couples vérifiés, ${failures} erreur(s).`);
process.exit(failures > 0 ? 1 : 0);
