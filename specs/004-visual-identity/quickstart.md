# Guide de validation : Une identité visuelle affirmée

**Date**: 2026-11-30

**Spec**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md)

Ce guide dit comment prouver, de bout en bout, que la fonctionnalité marche. Les contrats ([contracts/](./contracts/)) et le [modèle de données](./data-model.md) donnent les détails ; ils ne sont pas répétés ici.

## Prérequis

- Node 22 ou plus, `npm ci`.
- Chromium de Playwright installé (`npx playwright install chromium`). Firefox et WebKit sont facultatifs : `npx playwright install firefox webkit`.
- Valeurs fictives pour le build de contrôle (celles de `npm run check`) : `PUBLIC_CONTACT_EMAIL=test@example.invalid`, `SITE_URL=https://example.invalid`.

## 0. Avant tout changement : la note de départ (SC-001)

1. Capturer l'accueil actuel, thèmes clair et sombre, à 375 et 1440 px, et enregistrer le texte visible des quatre pages (`revue/texte-depart.json`).
2. Faire noter la capture par cinq relecteurs indépendants (agents) selon le protocole de `revue/protocole.md` (une note « distinctif et professionnel » sur 5 et un adjectif, après 10 secondes d'observation).
3. Consigner les notes dans `revue/depart.md`.

Résultat attendu : une note de départ moyenne écrite, avant la première modification visuelle.

## 1. Chaîne complète

1. `npm run check` : lint, format, types, tests unitaires, build, contrastes, budget, images, identité, E2E.
2. `npm run lhci` : Lighthouse ≥ 95 sur les quatre catégories, LCP < 1,5 s, CLS = 0, poids ≤ 150 000 octets.

Résultat attendu : tout passe, sans seuil assoupli ni test supprimé.

## 2. Les dix variantes existent et respectent les règles

1. Après `npm run build` : `dist/motif/` contient exactement dix fichiers `c2 … t6` `.html`.
2. Les tests unitaires du générateur vérifient, pour chaque variante : déterminisme, règle de raccord (FR-026), aucune pièce « sans effet » (FR-027, SC-010), poids compressé ≤ 8 000 octets.

Résultat attendu : dix fichiers, poids de 4 à 7 Ko compressés, tests verts.

## 3. Parcours manuel de l'accueil (`npm run preview`)

Dans Firefox (navigateur de l'auteur), puis Chromium :

1. Recharger l'accueil une vingtaine de fois : la forme change (au moins trois formes différentes vues) ; le texte, le bouton de contact et la mise en page autour ne bougent jamais.
2. À la souris : le survol d'une pièce l'éclaircit puis la ramène en une demi-seconde, sans rien déplacer, même si le pointeur part tout de suite ; un clic la fait tourner d'un cran et elle reste ; trois clics donnent trois crans.
3. Avec « réduire les animations » activé dans le système : l'accueil s'affiche directement dans son état final, rien ne bouge au survol, au clic ni au défilement.
4. Sur un appareil tactile (ou l'émulation) : un appui fait un cran ; le défilement fait pivoter de nombreuses pièces par vagues (si le navigateur prend en charge les animations liées au défilement).
5. Avec JavaScript désactivé : l'accueil est complet et affiche l'hexagone 2 sections, sans clic ni indice.
6. En contraste forcé (Windows ou émulation `forced-colors`) : le pavage, les frises, les vignettes et les glyphes sont masqués, tout le contenu reste lisible.
7. À l'impression (aperçu d'impression) : toutes les décorations sont masquées, le texte est lisible sans fond coloré.
8. À 375 px : le pavage est une bande recadrée dont les pièces ne sont pas déformées.

## 4. Tests E2E ciblés

- `npx playwright test tests/e2e/motif.spec.ts` : matrice dix formes × deux thèmes (axe, débordement de 320 à 1920 px), survol sans déplacement, clic exact et cumulatif, mouvement réduit, script bloqué.
- Autres navigateurs : `E2E_FIREFOX=1 npx playwright test tests/e2e/motif.spec.ts --project=firefox` et `E2E_WEBKIT=1 … --project=webkit` (exécutés aussi dans l'intégration continue).

## 5. Budget et coût

1. `node scripts/check-budget.mjs` : affiche le poids (pire cas avec la variante la plus lourde), le nombre de requêtes (8 attendues sur 10) et refuse un script de plus de 1 024 octets.
2. `node scripts/measure-motif-cost.mjs` : durée de script, de style, de mise en page et de peinture, nombre de calques et plus longue tâche, par variante, avec un ralentissement CPU ×4 ; la plus lourde (`c2`) en premier.

Résultat attendu : TBT inchangé, aucune tâche longue après l'arrivée, INP < 100 ms au clic ; résultats consignés dans la déclaration de sobriété.

## 6. Identité et documents

1. Toutes les paires de couleurs passent dans `node scripts/check-contrast.mjs`, dans les deux thèmes ; le focus est visible sur fond d'accent.
2. L'ancien accent cobalt et Geist n'apparaissent plus (recherche dans `src/`, `public/`, `dist/`).
3. L'image de partage, l'icône et la couleur d'interface suivent la nouvelle identité.
4. `README.md`, `specs/002-site-redesign/design-direction.md` (note datée) et les déclarations d'accessibilité et d'écoconception décrivent exactement ce que fait le site.

## 7. Relecture finale (SC-001, SC-002)

Refaire la relecture de l'étape 0 sur le site refondu : note moyenne d'au moins 4 sur 5, et au moins quatre relecteurs sur cinq décrivent un caractère visuel et savent dire comment contacter l'auteur.
