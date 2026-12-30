// Vérifie que ni le nom de famille complet, ni un client sous confidentialité, ni un numéro de téléphone n'apparaissent dans les fichiers publiés (dist/).
// Les termes interdits ne sont jamais versionnés : fichier local .identity-denylist (ignoré par git)
// ou secret IDENTITY_DENYLIST en CI, un terme par ligne.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const normalize = (text) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

export function findTerms(haystack, terms) {
  const text = normalize(haystack);
  return terms.filter((term) => text.includes(normalize(term)));
}

const PHONE = /(?<![\w.+-])(?:(?:\+|00)33[\s.-]?|0)[1-9](?:[\s.-]?\d{2}){4}(?![\w-])/g;

export function findPhones(text) {
  return text.match(PHONE) ?? [];
}

export function parseTerms(raw) {
  return raw
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line !== '' && !line.startsWith('#'));
}

export function resolveTerms({ env, fileContent }) {
  const raw = env.IDENTITY_DENYLIST ?? fileContent ?? '';
  const terms = parseTerms(raw);
  if (terms.length === 0 && env.CI) {
    throw new Error(
      'Liste des termes interdits absente ou vide : définir le secret IDENTITY_DENYLIST.',
    );
  }
  return terms;
}

function listFiles(dir) {
  return readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name));
}

function main() {
  const terms = resolveTerms({
    env: process.env,
    fileContent: existsSync('.identity-denylist')
      ? readFileSync('.identity-denylist', 'utf8')
      : null,
  });
  if (terms.length === 0) {
    console.log(
      'check-identity : aucune liste de termes interdits (.identity-denylist), seul le téléphone est contrôlé.',
    );
  }
  if (!existsSync('dist')) {
    console.log('check-identity : dist/ introuvable, lancer le build avant.');
    process.exit(1);
  }

  let failures = 0;
  for (const file of listFiles('dist')) {
    const buffer = readFileSync(file);
    const utf8 = buffer.toString('utf8');
    const latin1 = buffer.toString('latin1');
    const found = new Set([
      ...findTerms(file, terms),
      ...findTerms(utf8, terms),
      ...findTerms(latin1, terms),
    ]);
    for (const term of found) {
      console.log(`${file} : terme interdit trouvé (${terms.indexOf(term) + 1}ᵉ de la liste).`);
      failures++;
    }
    if (/\.(html|xml|txt|css|js|json|webmanifest|svg)$/.test(file)) {
      for (const phone of findPhones(utf8)) {
        console.log(`${file} : numéro de téléphone détecté (${phone.slice(0, 4)}…).`);
        failures++;
      }
    }
  }
  console.log(`check-identity : ${terms.length} terme(s) contrôlé(s), ${failures} problème(s).`);
  process.exit(failures > 0 ? 1 : 0);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
