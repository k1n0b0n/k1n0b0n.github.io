# Tasks : Une identité visuelle affirmée

**Input**: documents de conception de `/specs/004-visual-identity/` : [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/](./contracts/), [quickstart.md](./quickstart.md)

**Prerequisites**: constitution v1.4.0 (amendement du principe I du 2026-11-30) ; la mesure de départ (T001, T002) précède toute modification visuelle.

**Tests**: demandés par la spec (SC-003, SC-005, SC-009, SC-010, FR-020) et par le plan : chaque story commence par ses tests, qui doivent échouer avant l'implémentation. Les tests qui décrivent l'ancien générateur sont réécrits avec des assertions au moins aussi strictes, jamais supprimés ni assouplis.

**Organization**: tâches groupées par user story (US1 et US2 : P1 ; US3 et US4 : P2), chacune testable seule.

## Format : `[ID] [P?] [Story] Description`

- **[P]** : parallélisable (fichiers différents, aucune dépendance en cours)
- **[Story]** : US1 à US4, pour les phases de story seulement
- Les champs contraints du modèle de données sont cités sous la forme « data-model.md : Entité.champ »

## Conventions de chemins

Projet unique Astro (voir plan.md) : `src/`, `tests/`, `scripts/`, `public/` à la racine ; documents sous `specs/004-visual-identity/`.

---

## Phase 1 : Setup (mesure de départ et outillage)

**Purpose**: figer la note de départ avant tout changement visuel, puis préparer les dépendances et les navigateurs de test.

- [X] T001 Rédiger le protocole de relecture (SC-001, SC-002 : une note « distinctif et professionnel » sur 5 et un adjectif après 10 secondes d'observation, cinq relecteurs indépendants) dans `specs/004-visual-identity/revue/protocole.md`
- [X] T002 Capturer l'accueil actuel (thèmes clair et sombre, 375 et 1440 px), le faire noter par cinq relecteurs indépendants (agents) selon T001 et consigner les notes dans `specs/004-visual-identity/revue/depart.md`, et enregistrer le texte visible des quatre pages dans `specs/004-visual-identity/revue/texte-depart.json` (base de comparaison de FR-018 et SC-008), le tout **avant** toute modification visuelle (T005 et suivantes)
- [X] T003 Ajouter `@fontsource-variable/instrument-sans` 5.3.0 et `rolldown` 1.3.4 (devDependency épinglée), plus les scripts `test:e2e:firefox`, `test:e2e:webkit` et `measure:motif` dans `package.json`, puis mettre à jour `package-lock.json`
- [X] T004 [P] Ajouter le projet WebKit (derrière `E2E_WEBKIT`) à côté du projet Firefox existant (`E2E_FIREFOX`) dans `playwright.config.ts`

---

## Phase 2 : Foundational (identité et socle partagé)

**Purpose**: nouvelle palette, nouvelle police, contrôles de contraste et générateur aléatoire partagé. Aucune story ne peut commencer avant la fin de cette phase.

**⚠️ CRITICAL**: T002 doit être terminée avant T005.

- [X] T005 Remplacer les jetons de `src/styles/tokens.css` par le jeu « calque viridian » dans les deux thèmes, avec `teinte`, `surface-haute` et `focus-sur-accent` (valeurs de `contracts/tokens-et-contrastes.md` ; data-model.md : Jeu de jetons)
- [X] T006 Passer à Instrument Sans : importer la police et précharger son fichier latin dans `src/layouts/BaseLayout.astro`, remplacer `@font-face` et le repli à métriques ajustées dans `src/styles/global.css`, aligner les deux `<meta name="theme-color">` sur `--fond`, retirer `@fontsource-variable/geist` de `package.json` et `package-lock.json`
- [X] T007 [P] Ajouter les paires `texte/teinte`, `texte-doux/teinte`, `accent/teinte` (4,5), `focus/teinte`, `bordure-forte/teinte`, `focus-sur-accent/accent` (3) dans `scripts/check-contrast.mjs`, sans toucher aux seuils ni aux paires existantes
- [X] T008 [P] Écrire `tests/unit/tokens.test.ts` : `theme-color` de `BaseLayout.astro` égal à `--fond` (deux thèmes), absence de l'ancien accent cobalt et de Geist dans `src/`, `public/` et `package.json`
- [X] T009 [P] Créer `src/lib/truchet/prng.ts` (mulberry32 et graine FNV-1a tirée d'un texte, repris de `banc/01-outils-et-geometrie.mjs.txt`) et `tests/unit/truchet-prng.test.ts` (même graine, même suite ; graines différentes, suites différentes)
- [X] T010 [P] Redessiner `public/favicon.svg` avec une tuile du pavage aux couleurs de l'identité, thèmes clair et sombre
- [X] T011 [P] Mettre à jour `scripts/make-og-image.mjs` (police Instrument Sans, couleurs de l'identité) et régénérer `public/og-image.png`
- [X] T012 Lancer `npm run check` et corriger : le site restylé par les seuls jetons passe tous les contrôles existants

**Checkpoint**: nouvelle identité de base en place, contrôles verts ; l'ancien pavage fonctionne encore.

---

## Phase 3 : User Story 1 — Une première impression forte à l'accueil (Priority: P1) 🎯 MVP

**Goal**: l'accueil présente une composition affirmée et le pavage de Truchet généralisé (dix formes, une tirée à chaque affichage, hexagone 2 sections par défaut), avec la cascade d'arrivée en moins de 5 s.

**Independent Test**: sur l'accueil, la hiérarchie titre, accroche, invitation est lisible ; le pavage se pose en cascade ; les dix formes s'affichent (forme imposée par `Math.random`) sans violation d'accessibilité ni débordement dans les deux thèmes ; sans JavaScript, l'hexagone 2 sections s'affiche (SC-002, SC-005, SC-006, SC-008).

### Tests de la User Story 1 (à écrire d'abord, ils doivent échouer)

- [X] T013 [P] [US1] Écrire `tests/unit/truchet-forms.test.ts` : les dix formes, unicité (data-model.md : FormeDef.id), colonnes ×2 (FormeDef.cols), sections par côté et triangle toujours pair (FormeDef.m), nature de la pièce (FormeDef.kind), une seule forme par défaut `h2` (FormeDef.defaut), forme par défaut toujours retenue (FormeDef.retenue), graine fixe (FormeDef.seed), pas de rotation et nombre de tours dérivés
- [X] T014 [P] [US1] Écrire `tests/unit/truchet-build.test.ts` pour chacune des dix variantes : sortie identique d'un build à l'autre ; suite des tons de la bordure conservée par chaque rotation autorisée (data-model.md : Piece.appariement, FR-026) ; aucune pièce sans effet (Piece.vivante, FR-027, SC-010) ; rang de cascade 0 à 20 (Piece.d) et sens ±1 (Piece.sens) ; exactement vingt pièces pivotantes dont les départs valent `0,8 s + k × 0,115 s` (tous distincts), arrivée terminée en 3,9 s au plus et au plus 8 pivots simultanés (Piece.w), angle final égal à un cran de la forme (Piece.r) ; nombre de pièces de 76 à 384 (Variante.pieces) ; rapport fixe (Variante.ratio) ; ni couleur en dur, ni texte, ni script, ni `href` (Variante.html) ; poids compressé ≤ 8 000 octets (Variante.octetsGz)
- [X] T015 [P] [US1] Écrire `tests/unit/motif-script.test.ts` : script livré ≤ 1 024 octets, exactement un appel `fetch`, aucune URL absolue, aucune instruction `import`, syntaxe valide (`contracts/script-motif.md`)
- [X] T016 [P] [US1] Écrire `tests/e2e/motif.spec.ts` : forme imposée par `page.addInitScript` (remplacement de `Math.random`) pour chacune des dix formes × deux thèmes avec axe, débordement horizontal de 320 à 1920 px, contenu et mise en page autour inchangés ; forme par défaut sans JavaScript ; à 375 px, bande recadrée sans déformation (rapport largeur sur hauteur d'une pièce égal à celui de 1440 px à 3 % près) ; contraste forcé : pavage masqué ; chargement de variante en échec : forme par défaut sans erreur visible ni décalage

### Implémentation de la User Story 1

- [X] T017 [US1] Créer `src/lib/truchet/forms.ts` : les dix `FormeDef` (data-model.md : FormeDef.id, FormeDef.kind, FormeDef.m, FormeDef.cols, FormeDef.seed, FormeDef.defaut, FormeDef.retenue) et les règles dérivées de rotation (carré 90° ou 180°, hexagone 60° ou 120°, triangle 120° avec nombre de sections pair)
- [X] T018 [P] [US1] Créer `src/lib/truchet/geometry.ts` : géométrie des pièces, accords de Bézier, faces à deux tons (data-model.md : Piece.faces, seule la face du ton 1 est dessinée), polygones de découpe, positions (data-model.md : Piece.cx, Piece.cy, Piece.up), d'après `banc/01-outils-et-geometrie.mjs.txt` et `banc/02-polygones-de-decoupe.mjs.txt`
- [X] T019 [P] [US1] Créer `src/lib/truchet/matching.ts` : nombres de Catalan, tirage d'appariement sans croisement (data-model.md : Piece.appariement), rotation d'une pièce, test de pièce « vivante » (Piece.vivante), remplacement des pièces mortes (1 000 tirages au plus, sinon erreur de build)
- [X] T020 [US1] Créer `src/lib/truchet/build.ts` : `build(forme)` renvoie la variante (data-model.md : Variante.ratio, Variante.pieces, Variante.html, Variante.remplacees, Variante.octetsGz) avec les paramètres de chaque pièce (Piece.d, Piece.s, Piece.len, Piece.sens, Piece.w, Piece.r) ; vingt pièces pivotantes aux départs `0,8 s + k × 0,115 s` ; balisage de `contracts/motif-dom.md` ; erreur de build si le plafond de poids est dépassé
- [X] T021 [US1] Exposer dans `src/lib/motif.ts` la variante par défaut et la liste des identifiants, sans toucher aux anciens exports encore utilisés par `src/components/Achievements.astro`
- [X] T022 [US1] Créer le point d'accès `src/pages/motif/[forme].html.ts` (dix fichiers statiques) et vérifier après `npm run build` que `dist/motif/` contient exactement `c2 … t6`.html ; si le nom produit une autre adresse avec `trailingSlash: 'always'`, appliquer le repli du plan (dix fichiers générés par une étape de build dédiée)
- [X] T023 [US1] Créer `src/scripts/motif.js` (garde de mouvement réduit, tirage, `data-etat`, chargement avec délai de 1 s, substitution, retrait de `data-etat` dans tous les cas) et `src/lib/motif-script.ts` (minification par rolldown, 1 024 octets au plus)
- [X] T024 [US1] Réécrire `src/components/HeroMotif.astro` : conteneur `data-motif`, `aria-hidden`, `data-formes`, `data-defaut`, `data-source`, variante par défaut, `<script is:inline>` juste après, styles de mise en page à rapport fixe (sous 48 rem : bande de 11 rem qui recadre au centre la figure 3:2 agrandie à 165 % de la largeur, avec `overflow: hidden`, jamais de hauteur imposée au cadre), arrivée sous `prefers-reduced-motion: no-preference` et `:not([data-etat='attente'])`, masquage en `forced-colors: active` et sous `@media print` (`contracts/motif-dom.md`)
- [X] T025 [US1] Recomposer `src/components/Hero.astro` : hiérarchie nette entre titre, accroche, ouverture et bouton de contact, mobile et ordinateur, textes inchangés (FR-001, FR-018)
- [X] T026 [P] [US1] Ajouter `Disallow: /motif/` à chaque groupe de `src/pages/robots.txt.ts` et adapter `tests/e2e/seo.spec.ts`
- [X] T027 [P] [US1] Adapter les tests existants à la nouvelle structure (`.m1` devient `.t`, mêmes assertions et au moins aussi strictes, plus `getAnimations()` vide) dans `tests/e2e/accessibility.spec.ts`, `tests/e2e/identity.spec.ts` et `tests/e2e/career.spec.ts`, et faire accepter à `tests/e2e/privacy.spec.ts` le seul script en ligne du motif (aucune requête de script, un seul script exécutable, celui du motif, au plus 1 024 octets), en gardant l'interdiction de tout autre JavaScript
- [X] T028 [US1] Lancer `npm run test` et `npx playwright test tests/e2e/motif.spec.ts` : T013 à T016 passent

**Checkpoint**: l'accueil a sa nouvelle composition et son pavage tiré parmi dix formes, testé de façon autonome.

---

## Phase 4 : User Story 2 — Un mouvement maîtrisé, qui n'abîme rien (Priority: P1)

**Goal**: indice de survol qui ne déplace rien, clic cumulatif, appui et défilement sur tactile, « réduire les animations » qui coupe tout, mouvement qui démarre seul terminé avant 5 s, coût mesuré.

**Independent Test**: avec les préférences du système et des mesures automatisées, le mouvement respecte « réduire les animations », se termine seul, n'anime que `transform` et `opacity`, ne décale rien (SC-003, SC-004, SC-009).

### Tests de la User Story 2 (à écrire d'abord, ils doivent échouer)

- [X] T029 [P] [US2] Écrire `tests/e2e/motif-mouvement.spec.ts` : mouvement réduit (`document.getAnimations()` vide dès le chargement, aucune requête vers `/motif/`, survol et clic sans effet, pièces visibles dans leur état final) ; aucun élément animé 5 secondes après le chargement sans geste ; décalage de mise en page nul ; seules `transform` et `opacity` sont animées ; survol (position et angle inchangés, ton qui revient en 0,6 s au plus, indice joué jusqu'au bout si le pointeur part, pas de cran) ; clic (un cran exact, deux clics rapides = deux crans, tour complet = dessin d'origine ; data-model.md : Cran.n) ; appui tactile = un cran, sans indice ; défilement tactile (Chromium) : au moins un tiers des pièces en mouvement ; script bloqué : forme par défaut complète ; en mouvement autorisé : cascade présente (retards échelonnés), exactement vingt pivots, au plus 8 simultanés, arrivée terminée au plus 4,9 s après le chargement même quand la réponse de `/motif/` est retardée de 900 ms (`page.route`)

### Implémentation de la User Story 2

- [X] T030 [US2] Compléter `src/scripts/motif.js` : clic délégué qui incrémente `--n` (data-model.md : Cran.n), `pointerenter` en capture (souris seulement, cible = une pièce) qui pose la classe d'indice (data-model.md : Cran.indice), `animationend` filtré sur l'animation `ton` qui la retire ; `tests/unit/motif-script.test.ts` reste vert (≤ 1 024 octets)
- [X] T031 [US2] Compléter les styles de `src/components/HeroMotif.astro` : transition de 0,9 s du cran sur le `g` (`rotate(calc(var(--n) * var(--a)))`, data-model.md : Cran.angle = n × a), animation `ton` (opacité seule, 0,5 s), curseur `pointer` avec pointeur précis, arrivée terminée en moins de 5 s, défilement tactile sous `@media (hover: none)` et `@supports (animation-timeline: scroll())`, toute animation et transition sous `prefers-reduced-motion: no-preference` (`contracts/motif-dom.md`)
- [X] T032 [P] [US2] Écrire `scripts/measure-motif-cost.mjs` (Chromium, protocole DevTools, ralentissement CPU ×4) : durée de script, de style, de mise en page et de peinture, nombre de calques, plus longue tâche, par variante ; commande `npm run measure:motif`
- [X] T033 [US2] Mesurer les dix variantes (carré 2 sections en premier ; ordinateur et 375 px), consigner les résultats dans `specs/004-visual-identity/revue/cout.md` ; si une variante dépasse les seuils (tâche longue après l'arrivée, INP ≥ 100 ms), passer son champ `retenue` à faux dans `src/lib/truchet/forms.ts` (data-model.md : FormeDef.retenue ; elle n'est plus émise ni tirée, ses tests suivent la liste des formes retenues) et consigner la décision et le nouveau nombre de formes dans `specs/004-visual-identity/spec.md` (hypothèse « Forme différente à chaque affichage », FR-003, SC-006)
- [X] T034 [US2] Exécuter `tests/e2e/motif.spec.ts` et `tests/e2e/motif-mouvement.spec.ts` dans Firefox (`E2E_FIREFOX=1`, ou le serveur Playwright MCP en Firefox si l'installation locale manque) et dans WebKit (`E2E_WEBKIT=1`) ; corriger les écarts et consigner les limites restantes dans la déclaration (T050), puis ajouter ces deux exécutions (specs du motif dans Firefox et WebKit, installation avec `npx playwright install --with-deps firefox webkit`) à l'étape de vérification de `.github/workflows/deploy.yml`

**Checkpoint**: US1 et US2 ensemble forment le MVP : accueil fort, mouvement maîtrisé, mesuré, testé dans trois navigateurs.

---

## Phase 5 : User Story 3 — Un langage visuel cohérent sur toute la page (Priority: P2)

**Goal**: la tuile sert de signature : glyphe devant les titres de section, frises, vignettes et bandeau d'appel à l'action en registre « Spaghetti », plaques pour les services et les projets, bandeau teinté pour les points forts, rythme plus marqué.

**Independent Test**: parcourir la page de haut en bas et vérifier que chaque section reprend la même signature, sans ajouter une ligne de contenu (SC-002, SC-007).

### Tests de la User Story 3 (à écrire d'abord, ils doivent échouer)

- [X] T035 [P] [US3] Écrire `tests/unit/spaghetti.test.ts` : tuiles de taille 1, 2 ou 3 sans recouvrement et couvrant toute la grille (data-model.md : Spaghetti.x, Spaghetti.y, Spaghetti.n), motif tiré dans la liste prévue (Spaghetti.motif), rotations 0, 90, 180 ou 270 (Spaghetti.rot), déterminisme, aucune couleur en dur, ni texte ni script
- [X] T036 [P] [US3] Écrire `tests/e2e/signature.spec.ts` : glyphe de titre sur chaque section ; plaques pour services et projets ; bandeau pleine largeur de teinte distincte ; survol d'une plaque ou d'un lien = couleur ou bordure seulement (aucun déplacement ni agrandissement) ; même soin dans les deux thèmes ; focus visible sur plaque et sur fond d'accent ; aucun débordement horizontal de 320 à 1920 px, avec zoom du texte à 200 % et titre de section très long ; pages secondaires à la même identité sans animation de fond ; contraste forcé : frises, vignettes, bandeau d'appel à l'action et glyphes masqués (FR-014) ; impression : toutes les décorations masquées et texte lisible sans fond coloré (FR-028) ; textes visibles identiques à `revue/texte-depart.json` (FR-018, SC-008)

### Implémentation de la User Story 3

- [X] T037 [US3] Créer `src/lib/truchet/spaghetti.ts` (port de `banc/04-spaghetti.mjs.txt` : data-model.md : Spaghetti.x, Spaghetti.y, Spaghetti.n, Spaghetti.motif, Spaghetti.rot), sans animation de fond
- [X] T038 [US3] Dans `src/lib/motif.ts`, remplacer `renderVignette` par le registre Spaghetti (vignettes 8×4 à graine tirée du titre, frises 16×2), retirer l'ancien générateur (`generateTiles`, `renderMotif`, types associés) et réécrire `tests/unit/motif.test.ts` pour la façade (déterminisme, aucune couleur, poids borné, ni texte ni script)
- [X] T039 [US3] Mettre à jour `src/components/Achievements.astro` pour des vignettes Spaghetti (`aria-hidden`, `data-motif`)
- [X] T040 [US3] Ajouter dans `src/styles/global.css` le glyphe de titre en `clip-path` (triangle puis quart de disque, `background-color: var(--accent)`, masqué en `forced-colors: active`), plus `@media print { [data-motif] { display: none } }` et le glyphe masqué à l'impression (FR-028), l'alternance de fonds, l'échelle typographique plus marquée et les titres plus affirmés, sans modifier l'ordre ni le contenu des sections (FR-009, FR-012)
- [X] T041 [P] [US3] Passer `src/components/Services.astro` aux plaques : cadre arrondi au rayon des boutons, sans ombre, filet d'accent en tête, en-tête Spaghetti ; survol par couleur ou bordure seulement (FR-007, FR-010)
- [X] T042 [P] [US3] Passer `src/components/Projects.astro` aux plaques, sur le même modèle que T041
- [X] T043 [P] [US3] Passer `src/components/Highlights.astro` au bandeau pleine largeur de teinte distincte, typographie plus grande que le texte courant (FR-011)
- [X] T044 [P] [US3] Décorer le bandeau d'appel à l'action de `src/components/ContactCta.astro` (registre Spaghetti, fond d'accent) avec un focus visible en `focus-sur-accent` (FR-009, FR-015)
- [X] T045 [P] [US3] Reprendre l'identité, sans animation de fond, dans `src/components/SiteHeader.astro`, `src/components/SiteFooter.astro`, `src/components/DeclarationDoc.astro`, `src/pages/404.astro`, `src/pages/accessibilite.astro` et `src/pages/ecoconception.astro` (FR-019, FR-022)
- [X] T046 [US3] Lancer `npm run test` et `npx playwright test tests/e2e/signature.spec.ts` : T035 et T036 passent

**Checkpoint**: la page entière porte une signature cohérente, dans les deux thèmes.

---

## Phase 6 : User Story 4 — Le site reste léger, accessible et honnête (Priority: P2)

**Goal**: les engagements du site tiennent (budget, accessibilité, écoconception, contrastes) et les documents disent la vérité.

**Independent Test**: lancer les contrôles automatisés existants sans en assouplir aucun, puis relire les déclarations (SC-004, SC-005, SC-008).

### Implémentation de la User Story 4

- [X] T047 [P] [US4] Étendre `scripts/check-budget.mjs` : lire `data-source` et `data-formes` dans `dist/index.html`, compter la variante compressée la plus lourde et une requête de plus, échouer si le script en ligne dépasse 1 024 octets ou charge autre chose qu'un fichier du site (`contracts/variantes-endpoint.md`) ; compléter `tests/unit/budget.test.ts`
- [X] T048 [US4] Lancer `npm run check` en entier (lint, format, types, tests unitaires, build, contrastes, budget, images, identité, E2E) et corriger jusqu'au vert, sans assouplir un seuil ni supprimer un test, et comparer le texte visible des quatre pages à `specs/004-visual-identity/revue/texte-depart.json` (0 différence)
- [X] T049 [US4] Lancer `npm run lhci` : Lighthouse ≥ 95 sur les quatre catégories, LCP < 1,5 s, CLS = 0, poids ≤ 150 000 octets ; corriger (repli de police, délai de substitution, poids)
- [X] T050 [P] [US4] Mettre à jour `src/content/declaration.yaml` : poids et requêtes mesurés, mouvement (arrivée de moins de 5 s, mouvement seulement sur geste, coupé en mouvement réduit), script de 1 Ko, coût par variante (T033), limites connues (continuité du Spaghetti, pièces cliquables décoratives sans équivalent clavier : WCAG 2.1.1, RGAA 7.1 et 7.3, WebKit)
- [X] T051 [P] [US4] Mettre à jour `README.md` : identité, dix variantes et point d'accès, script du motif et ses garde-fous, tests Firefox et WebKit (`E2E_FIREFOX`, `E2E_WEBKIT`), commande de mesure du coût (FR-021)
- [X] T052 [P] [US4] Ajouter dans `specs/002-site-redesign/design-direction.md` une note datée du 2026-11-30 : règle « sans cartes ni pilules » levée, nouvelle direction, renvoi vers la spec 004 (FR-021)
- [ ] T053 [US4] Revue manuelle : navigation au clavier de toute la page (anneau de focus visible sur tous les fonds), lecteur d'écran (VoiceOver : le pavage et les glyphes sont ignorés), relevé EcoIndex avec l'outil en ligne (étapes à faire par l'auteur) ; consigner les résultats dans `src/content/declaration.yaml` **État au 2026-11-30 : le volet clavier est automatisé et vert (anneau de focus visible sur tous les fonds, ordre de tabulation, pas de focus masqué par l'en-tête) ; la lecture avec VoiceOver et le relevé EcoIndex en ligne restent à faire par l'auteur (ils demandent un lecteur d'écran réel et un service externe).**
- [X] T054 [US4] Refaire la relecture de T002 sur le site refondu avec les mêmes cinq relecteurs et le même protocole, consigner dans `specs/004-visual-identity/revue/final.md` ; critères : note moyenne ≥ 4 sur 5 (SC-001), au moins 4 relecteurs sur 5 décrivent un caractère visuel et savent dire comment contacter l'auteur (SC-002) ; sinon itérer sur US1 à US3

**Checkpoint**: tous les contrôles passent, les déclarations sont exactes, la note finale est consignée.

---

## Phase 7 : Polish et validation

- [X] T055 [P] Chercher les résidus : aucune référence à Geist, à l'ancien accent, à `renderMotif` ou `generateTiles`, aucun code commenté mort, aucun `console.log` ; relancer `node scripts/check-identity.mjs` sur `dist/`
- [X] T056 Dérouler `specs/004-visual-identity/quickstart.md` (étapes 0 à 7) et noter chaque résultat
- [X] T057 Mettre à jour `specs/004-visual-identity/spec.md` (statut, résultats de WebKit, décision sur le carré 2 sections, mesures finales) et cocher les cases de `specs/004-visual-identity/checklists/requirements.md`

---

## Dépendances et ordre d'exécution

### Phases

- **Phase 1 (Setup)** : T001 puis T002 d'abord ; T003 et T004 indépendantes.
- **Phase 2 (Foundational)** : après T002 ; T005 avant T006, T007, T008, T010, T011 ; T012 en dernier. **Bloque** toutes les stories.
- **US1 (P1)** : après la Phase 2. Aucune dépendance vers les autres stories.
- **US2 (P1)** : après US1 (elle complète le script T023 et les styles T024 du même composant).
- **US3 (P2)** : après la Phase 2 ; T038 attend T021 (même fichier) ; peut avancer en parallèle de US2 sur les composants qui ne touchent pas au motif de l'accueil.
- **US4 (P2)** : T047 peut démarrer dès T022 ; T048 à T054 attendent US1, US2 et US3.
- **Polish** : après toutes les stories.

### Dépendances entre tâches

- T017 avant T018 et T019 ; T018, T019 et T009 avant T020 ; T020 avant T021, T022 et T024.
- T023 avant T024 ; T024 avant T027 et T028 ; T015 échoue tant que T023 n'est pas faite.
- T030 et T031 complètent T023 et T024 (fichiers partagés) : jamais en parallèle avec elles.
- T033 attend T032 et la fin de T031.
- T037 avant T038 ; T038 avant T039, T041 et T042.
- T040 modifie `src/styles/global.css`, déjà touché par T006 : après T006.

### Gate de budget

Le contrôle de budget (T047) doit passer avant toute fusion de US1 : jusque-là, `check-budget` ne voit pas la variante chargée par le script.

## Exemples de travail en parallèle

```text
Phase 2, après T005 :
  T007 (check-contrast.mjs) | T008 (tokens.test.ts) | T009 (prng.ts) | T010 (favicon.svg) | T011 (og-image)

US1, tests d'abord :
  T013 (truchet-forms.test.ts) | T014 (truchet-build.test.ts) | T015 (motif-script.test.ts) | T016 (motif.spec.ts)
US1, après T017 :
  T018 (geometry.ts) | T019 (matching.ts)

US3, après T038 :
  T041 (Services) | T042 (Projects) | T043 (Highlights) | T044 (ContactCta) | T045 (pages secondaires)
```

## Stratégie d'implémentation

1. **MVP** : Phases 1 et 2, puis US1, puis US2 (les deux sont P1 et indissociables : sans les garde-fous de US2, l'animation contredirait l'accessibilité et la sobriété du site). Valider après chaque checkpoint.
2. **Livraison incrémentale** : US3 (signature), puis US4 (contrôles et documents), puis Polish.
3. **Risques à traiter au fil de l'eau** (plan.md) : carré 2 sections (T033), nom du fichier des variantes (T022), WebKit (T034), repli de police (T049).
4. **Rien n'est fusionné tant que** `npm run check` et `npm run lhci` ne passent pas sans seuil assoupli.

## Traçabilité

| Exigence | Tâches |
|---|---|
| FR-001 | T016, T024, T025 |
| FR-002, FR-006 | T024, T031, T029 |
| FR-003 | T017, T020, T022, T014 |
| FR-004 | T031, T029, T032, T033 |
| FR-005 | T023, T024, T031, T029 |
| FR-007 | T041, T042, T036 |
| FR-008 | T031, T029 |
| FR-009 à FR-012 | T040, T041, T042, T043, T044, T036 |
| FR-013 | T005, T007, T036 |
| FR-014 | T024, T039, T040, T016, T036 |
| FR-015 | T005, T044, T036, T053 |
| FR-016 | T016, T036 |
| FR-017 | T047, T049 |
| FR-018 | T025, T036 |
| FR-019 | T045, T036 |
| FR-020 | T012, T048 |
| FR-021 | T051, T052, T050 |
| FR-022 | T005, T006, T010, T011, T045 |
| FR-023 | T018, T019, T020, T037, T038 |
| FR-024, FR-025 | T030, T031, T029 |
| FR-026, FR-027 | T019, T014 |
| FR-028 | T036, T040 |
| SC-001, SC-002 | T001, T002, T054 |
| SC-003 | T029 |
| SC-004 | T047, T049 |
| SC-005 | T016, T036, T053 |
| SC-006 | T014, T016 |
| SC-007 | T036 |
| SC-008 | T002, T016, T036, T048 |
| SC-009 | T029 |
| SC-010 | T014 |
