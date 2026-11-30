// Mesure le coût du pavage de l'accueil, forme par forme (spec 004, T032 : constitution principe I,
// « le coût du script est mesuré et consigné »). À lancer après `npm run build` : `npm run measure:motif`.
//
// Pour chaque forme, sur ordinateur puis sur mobile tactile (défilement lié au mouvement), avec un
// processeur ralenti : durée de script, de style, de mise en page, nombre de nœuds et de calques,
// images lentes pendant l'arrivée, tâches longues après l'arrivée, durée des clics (proxy de l'INP).
//
// Options : --ralentissement=4 (par défaut), --forme=c2 (une seule forme), --ecrire (écrit
// specs/004-visual-identity/revue/cout.md).
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { chromium } from '@playwright/test';

const FORMES = ['c2', 'c3', 'c4', 'h1', 'h2', 'h3', 'h4', 't2', 't4', 't6'];
const SEUIL_TACHE_LONGUE = 50; // ms
const SEUIL_CLIC = 100; // ms (INP)

const options = Object.fromEntries(
  process.argv
    .slice(2)
    .filter((argument) => argument.startsWith('--'))
    .map((argument) => {
      const [nom, valeur = 'true'] = argument.slice(2).split('=');
      return [nom, valeur];
    }),
);
const ralentissement = Number(options['ralentissement'] ?? 4);
const formes = options['forme'] ? [options['forme']] : FORMES;

const types = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.txt': 'text/plain',
  '.xml': 'application/xml',
};

if (!existsSync('dist/index.html')) {
  console.error('dist/index.html introuvable : lancer npm run build d’abord.');
  process.exit(1);
}

const serveur = createServer((requete, reponse) => {
  let chemin = join('dist', decodeURIComponent((requete.url ?? '/').split('?')[0] ?? '/'));
  if (existsSync(chemin) && statSync(chemin).isDirectory()) chemin = join(chemin, 'index.html');
  if (!existsSync(chemin)) {
    reponse.writeHead(404);
    reponse.end('404');
    return;
  }
  reponse.writeHead(200, { 'content-type': types[extname(chemin)] ?? 'application/octet-stream' });
  reponse.end(readFileSync(chemin));
});
await new Promise((resolve) => serveur.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${serveur.address().port}`;

const navigateur = await chromium.launch();

async function mesurer(forme, profil) {
  const contexte = await navigateur.newContext(profil.contexte);
  const page = await contexte.newPage();
  const index = FORMES.indexOf(forme);
  await page.addInitScript(
    ([i, n]) => {
      Math.random = () => (i + 0.5) / n;
      window.__mesure = { taches: [], images: [], evenements: [] };
      new PerformanceObserver((liste) => {
        for (const entree of liste.getEntries()) {
          window.__mesure.taches.push([Math.round(entree.startTime), Math.round(entree.duration)]);
        }
      }).observe({ type: 'longtask', buffered: true });
      new PerformanceObserver((liste) => {
        for (const entree of liste.getEntries()) {
          if (entree.name === 'click') window.__mesure.evenements.push(Math.round(entree.duration));
        }
      }).observe({ type: 'event', durationThreshold: 16, buffered: true });
      let dernier = performance.now();
      const boucle = (maintenant) => {
        window.__mesure.images.push([
          Math.round(maintenant),
          Math.round((maintenant - dernier) * 10) / 10,
        ]);
        dernier = maintenant;
        requestAnimationFrame(boucle);
      };
      requestAnimationFrame(boucle);
    },
    [index, FORMES.length],
  );
  const session = await contexte.newCDPSession(page);
  await session.send('Performance.enable');
  await session.send('Emulation.setCPUThrottlingRate', { rate: ralentissement });
  let calques = null;
  try {
    await session.send('LayerTree.enable');
    session.on('LayerTree.layerTreeDidChange', (evenement) => {
      if (evenement.layers) calques = Math.max(calques ?? 0, evenement.layers.length);
    });
  } catch {
    calques = null;
  }

  await page.goto(`${base}/`, { waitUntil: 'load' });
  await page.waitForSelector(`.motif .fig[data-key="${forme}"]`, { timeout: 10_000 });
  await page.waitForTimeout(6500); // arrivée terminée (4,9 s au plus) et page au repos

  const apresArrivee = await page.evaluate(() => performance.now());
  // Clics : cinq pièces proches du milieu du motif.
  const pieces = await page.evaluate(() => {
    const motif = document.querySelector('.motif')?.getBoundingClientRect();
    if (!motif) return [];
    const cx = motif.x + motif.width / 2;
    const cy = motif.y + motif.height / 2;
    return [...document.querySelectorAll('.motif .t')]
      .map((piece) => {
        const b = piece.getBoundingClientRect();
        return {
          x: b.x + b.width / 2,
          y: b.y + b.height / 2,
          d: Math.hypot(b.x + b.width / 2 - cx, b.y + b.height / 2 - cy),
        };
      })
      .sort((a, b) => a.d - b.d)
      .slice(0, 5);
  });
  for (const piece of pieces) {
    if (profil.tactile) await page.touchscreen.tap(piece.x, piece.y);
    else {
      await page.mouse.move(piece.x, piece.y, { steps: 2 });
      await page.mouse.click(piece.x, piece.y);
    }
    await page.waitForTimeout(250);
  }
  await page.waitForTimeout(1200);

  // Défilement (tactile) : les pièces pivotent par vagues pendant les 600 premiers pixels.
  let defilement = null;
  if (profil.tactile) {
    const avant = await page.evaluate(() => window.__mesure.images.length);
    for (let y = 0; y <= 600; y += 30) {
      await page.evaluate((valeur) => window.scrollTo({ top: valeur, behavior: 'instant' }), y);
      await page.waitForTimeout(16);
    }
    await page.waitForTimeout(300);
    defilement = await page.evaluate((debut) => {
      const durees = window.__mesure.images
        .slice(debut)
        .map(([, d]) => d)
        .sort((a, b) => a - b);
      return {
        p95: durees[Math.floor(durees.length * 0.95)] ?? 0,
        max: durees.at(-1) ?? 0,
        lentes: durees.filter((d) => d > 50).length,
      };
    }, avant);
  }

  const metriques = Object.fromEntries(
    (await session.send('Performance.getMetrics')).metrics.map((m) => [m.name, m.value]),
  );
  const donnees = await page.evaluate((limite) => {
    const m = window.__mesure;
    const arrivee = m.images
      .filter(([t]) => t < 5200)
      .map(([, d]) => d)
      .sort((a, b) => a - b);
    return {
      noeuds: document.querySelectorAll('*').length,
      pieces: document.querySelectorAll('.motif .t').length,
      tachesLongues: m.taches.length,
      tachesLonguesApres: m.taches.filter(([debut]) => debut > limite - 1500).length,
      plusLongueTache: Math.max(0, ...m.taches.map(([, d]) => d)),
      tbt: m.taches.reduce((somme, [, d]) => somme + Math.max(0, d - 50), 0),
      imagesP95: arrivee[Math.floor(arrivee.length * 0.95)] ?? 0,
      imagesLentes: arrivee.filter((d) => d > 50).length,
      clicMax: Math.max(0, ...m.evenements),
    };
  }, apresArrivee);
  await contexte.close();
  const octetsGz = gzipSync(readFileSync(join('dist/motif', `${forme}.html`)), { level: 9 }).length;
  return {
    forme,
    ...donnees,
    calques,
    script: Math.round(metriques['ScriptDuration'] * 1000),
    style: Math.round(metriques['RecalcStyleDuration'] * 1000),
    miseEnPage: Math.round(metriques['LayoutDuration'] * 1000),
    tas: Math.round((metriques['JSHeapUsedSize'] ?? 0) / 1024),
    octetsGz,
    defilement,
    conforme: donnees.tachesLonguesApres === 0 && donnees.clicMax < SEUIL_CLIC,
  };
}

const profils = [
  {
    nom: 'ordinateur (1440 px)',
    contexte: { viewport: { width: 1440, height: 900 } },
    tactile: false,
  },
  {
    nom: 'mobile tactile (390 px)',
    contexte: { hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } },
    tactile: true,
  },
];

const lignes = [];
let tout = true;
for (const profil of profils) {
  lignes.push(`\n### ${profil.nom}, processeur ralenti ×${ralentissement}\n`);
  lignes.push(
    '| Forme | Pièces | Gz (o) | Nœuds | Calques | Script (ms) | Style (ms) | Mise en page (ms) | Tâche la + longue (ms) | TBT (ms) | Images lentes arrivée | Image p95 (ms) | Tâches longues après arrivée | Clic max (ms) | Défilement p95 (ms) | Verdict |',
  );
  lignes.push('|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|');
  for (const forme of formes) {
    const r = await mesurer(forme, profil);
    tout &&= r.conforme;
    lignes.push(
      `| ${r.forme} | ${r.pieces} | ${r.octetsGz} | ${r.noeuds} | ${r.calques ?? 'n/d'} | ${r.script} | ${r.style} | ${r.miseEnPage} | ${r.plusLongueTache} | ${r.tbt} | ${r.imagesLentes} | ${r.imagesP95} | ${r.tachesLonguesApres} | ${r.clicMax} | ${r.defilement ? r.defilement.p95 : '-'} | ${r.conforme ? 'ok' : 'À ÉCARTER'} |`,
    );
    console.log(lignes.at(-1));
  }
}
await navigateur.close();
serveur.close();

const sortie = `# Coût du pavage par forme (T032, T033)

**Date**: ${new Date().toISOString().slice(0, 10)} | **Commande**: \`npm run measure:motif\` (Chromium, ralentissement du processeur ×${ralentissement})

Seuils de la spec (hypothèse « Forme différente à chaque affichage ») : aucune tâche longue (plus de ${SEUIL_TACHE_LONGUE} ms) après l'arrivée et durée du clic inférieure à ${SEUIL_CLIC} ms (INP). Une forme qui dépasse ces seuils est écartée (\`retenue: false\`).
${lignes.join('\n')}

**Verdict global** : ${tout ? 'toutes les formes mesurées respectent les seuils.' : 'au moins une forme dépasse un seuil (voir « À ÉCARTER »).'}
`;
if (options['ecrire']) {
  writeFileSync('specs/004-visual-identity/revue/cout.md', sortie);
  console.log('\nspecs/004-visual-identity/revue/cout.md écrit');
}
console.log(`\nVerdict global : ${tout ? 'ok' : 'au moins une forme à écarter'}`);
process.exit(tout ? 0 : 1);
