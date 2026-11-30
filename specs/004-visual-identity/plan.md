# Implementation Plan: Une identité visuelle affirmée

**Branch**: `004-visual-identity` | **Date**: 2026-11-30 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/004-visual-identity/spec.md`

## Summary

Le site passe de « propre mais trop sobre » à une identité reconnaissable : palette « calque viridian » et police Instrument Sans dans les deux thèmes, un pavage de Truchet généralisé animé à l'accueil, la tuile reprise comme signature (glyphes de titre, frises et vignettes en registre « Spaghetti », plaques, bandeau teinté, rythme des sections). Le contenu ne change pas.

Approche technique, détaillée dans [research.md](./research.md) :

- **Génération au build** : le banc d'essai (conservé dans [banc/](./banc/README.md)) est porté en TypeScript dans `src/lib/truchet/` ; dix variantes (carré, hexagone, triangle) sont émises en fichiers `dist/motif/<id>.html`, l'accueil n'embarquant que la variante par défaut (hexagone 2 sections).
- **Mouvement en CSS** : arrivée de moins de 5 s (cascade puis vingt pièces qui pivotent), indice de survol par changement de ton, cran cumulatif par transition, effets liés au défilement sur tactile en amélioration progressive ; tout est coupé avec « réduire les animations ».
- **Un script en ligne de 1 Ko au plus** (exception encadrée du principe I, constitution v1.4.0) : clic cumulatif, indice joué jusqu'au bout, tirage de la forme à chaque affichage avec chargement d'un seul fichier.
- **Qualité** : paires de contraste ajoutées sans assouplir un seuil, contrôle de budget qui compte la variante tirée, tests unitaires du générateur et E2E sur dix formes × deux thèmes, mesure du coût par variante, documents mis à jour.

## Technical Context

**Language/Version**: TypeScript 6.0.3 en mode strict, Astro 7.4.13 (Vite 8.4, rolldown), Node ≥ 22 ; le script du navigateur est du JavaScript classique minifié (≤ 1 024 octets).

**Primary Dependencies**: Astro et `@astrojs/sitemap` (existants) ; ajout de `@fontsource-variable/instrument-sans` 5.3.0 (remplace `@fontsource-variable/geist`, retiré) ; ajout de `rolldown` en devDependency épinglée à la version déjà installée par Vite (1.3.4) pour minifier le script. Aucune bibliothèque d'exécution ajoutée.

**Storage**: N/A (fichiers statiques ; aucun cookie, aucun stockage navigateur).

**Testing**: Vitest 5.1.2 (générateur, script, jetons, budget) ; Playwright 1.65.1 avec axe (E2E, projets mobile et ordinateur ; Firefox et WebKit derrière `E2E_FIREFOX` et `E2E_WEBKIT`) ; Lighthouse CI ; mesure de coût par protocole DevTools.

**Target Platform**: GitHub Pages (statique) ; navigateurs récents Chromium, Firefox, WebKit ; dégradation propre sur navigateur ancien (forme par défaut, sans mouvement).

**Project Type**: site web statique, projet unique (déjà en place).

**Performance Goals**: LCP < 1,5 s, CLS = 0, TBT ≤ 200 ms, INP < 100 ms au clic, aucune tâche longue après l'arrivée ; Lighthouse ≥ 95 sur les quatre catégories.

**Constraints**: accueil ≤ 150 Ko transférés et ≤ 10 requêtes (départ : 83 221 o, 7 requêtes ; cible du plan : environ 105 Ko et 8 requêtes, pire cas c2 compris) ; une seule police ; aucune ressource tierce ; script ≤ 1 Ko ; contenu complet sans JavaScript ; animations limitées à `transform` et `opacity` ; aucune couleur en dur hors `tokens.css`.

**Scale/Scope**: 1 page d'accueil et 3 pages secondaires (deux déclarations, une page d'erreur) ; 10 variantes de 76 à 384 pièces ; 6 composants de contenu restylés ; aucun texte modifié.

## Constitution Check

*GATE: doit passer avant la recherche (phase 0) ; revérifié après la conception (phase 1).* Version appliquée : **1.4.0** (amendement du principe I du 2026-11-30).

| Principe | Statut | Justification |
|---|---|---|
| I. Simplicité d'abord | **PASS (exception encadrée)** | Le seul JavaScript de présentation est le script du motif : propre au site, en ligne, ≤ 1 Ko (855 octets mesurés), contenu complet sans lui, inerte en mouvement réduit, un seul fichier chargé (la variante), budget respecté, coût consigné. Chaque condition a une vérification ([contracts/script-motif.md](./contracts/script-motif.md)). Tout le reste (animation, indice, défilement, glyphes, plaques) est du CSS. |
| II. Performance et Core Web Vitals | **PASS sous mesure** | Conteneur à rapport fixe (CLS = 0) ; substitution avant la première image avec délai de 1 s ; variante isolée ≤ 8 Ko compressés ; mesure de coût par variante, `c2` d'abord (D18) ; Lighthouse CI inchangé. |
| III. Accessibilité (RGAA AA) | **PASS** | Pavage, frises, vignettes et glyphes décoratifs : `aria-hidden`, `data-motif`, masqués en contraste forcé ; focus visible sur tous les fonds, avec `focus-sur-accent` ; nouvelles paires dans `check-contrast.mjs` sans assouplir un seuil ; mouvement : l'arrivée dure moins de 5 s (2.2.2) et le reste n'a lieu que sur geste du visiteur. À consigner dans la déclaration : les pièces cliquables sont décoratives et n'ont pas d'équivalent clavier (WCAG 2.1.1, RGAA critères 7.1 et 7.3 : aucune fonction n'en dépend). |
| IV. Typage fort | **PASS** | Générateur en TypeScript strict, sans `any` ; aucune donnée externe à valider (tout est calculé au build). |
| V. SEO technique | **PASS** | Aucune page ajoutée ; les variantes sont des fragments, interdits dans `robots.txt` et hors plan du site ; image de partage, icône et `theme-color` mis à jour. |
| VI. Sécurité et RGPD | **PASS** | Aucune donnée collectée, aucun cookie ni stockage ; le script ne lit rien du visiteur ; aucun formulaire. |
| VII. Design system et responsive | **PASS** | Mobile d'abord ; `prefers-color-scheme` et `prefers-reduced-motion` respectés ; tous les styles par jetons ; mouvement entièrement désactivé en mouvement réduit. |
| VIII. Documentation à jour | **PASS** (livrable) | README, note datée de `design-direction.md`, déclarations d'accessibilité et d'écoconception mis à jour dans la même série de changements. |
| IX. Écoconception (RGESN) | **PASS sous mesure** | Poids et requêtes sous le budget, pire cas compté par `check-budget` ; un seul fichier de plus ; aucun tiers ; contenu accessible sans JavaScript ; EcoIndex relevé après le changement. |
| Quality Gates | **PASS** (livrable) | Build sans avertissement ; tests unitaires et E2E ; seuils II et III ; budget IX contrôlé automatiquement ; documentation. |

**Réévaluation après conception (phase 1)** : aucun écart nouveau. Deux points demandent une vigilance à l'implémentation, sans violation : (a) le délai avant l'arrivée quand une autre variante est tirée (borné à 1 s) ; (b) le poids du DOM de `c2` (384 pièces), à mesurer avant de le garder dans le tirage.

## Project Structure

### Documentation (this feature)

```text
specs/004-visual-identity/
├── plan.md                  # Ce fichier (/speckit-plan)
├── research.md              # Décisions D1 à D21
├── data-model.md            # Formes, pièces, variantes, cran, Spaghetti, jetons
├── quickstart.md            # Guide de validation
├── contracts/
│   ├── motif-dom.md              # Balisage et styles du pavage
│   ├── variantes-endpoint.md     # /motif/<id>.html
│   ├── script-motif.md           # Script ≤ 1 Ko et ses vérifications
│   └── tokens-et-contrastes.md   # Jetons et paires contrôlées
├── banc/                    # Sources du banc d'essai (référence, non exécutées)
├── checklists/requirements.md
├── revue/                   # Note de départ et relecture finale (créé pendant l'implémentation)
└── tasks.md                 # Phase 2 (/speckit-tasks), non créé ici
```

### Source Code (repository root)

```text
src/
├── lib/
│   ├── motif.ts                   # façade : variante par défaut, vignettes, frises (remplace renderMotif)
│   ├── motif-script.ts            # script livré (minifié par rolldown, ≤ 1 024 o)
│   └── truchet/                   # NOUVEAU : générateur (port du banc)
│       ├── prng.ts                # mulberry32, FNV-1a (graine d'un titre)
│       ├── forms.ts               # les dix FormeDef
│       ├── geometry.ts            # pièces, accords, faces, polygones de découpe
│       ├── matching.ts            # Catalan, appariements, rotations valides, pièces vivantes
│       ├── build.ts               # build(forme, graine) → Variante
│       └── spaghetti.ts           # second registre
├── scripts/motif.js               # NOUVEAU : source lisible du script
├── pages/
│   ├── motif/[forme].html.ts      # NOUVEAU : variantes (dix fichiers statiques)
│   ├── robots.txt.ts              # + Disallow: /motif/
│   └── index.astro, 404.astro, accessibilite.astro, ecoconception.astro   # identité reprise
├── components/
│   ├── HeroMotif.astro            # réécrit : conteneur, variante par défaut, script en ligne, CSS du mouvement
│   ├── Hero.astro                 # hiérarchie titre / accroche / invitation
│   ├── Services.astro, Projects.astro      # plaques
│   ├── Highlights.astro                    # bandeau teinté pleine largeur
│   ├── Achievements.astro                  # vignettes Spaghetti
│   ├── ContactCta.astro                    # bandeau d'appel à l'action décoré
│   └── SiteHeader.astro, SiteFooter.astro, DeclarationDoc.astro   # identité reprise
├── layouts/BaseLayout.astro       # police, theme-color
└── styles/
    ├── tokens.css                 # nouveau jeu de jetons (deux thèmes)
    └── global.css                 # police, rythme des sections, glyphe de titre (`clip-path`), repli de police

public/favicon.svg                 # tuile du pavage, deux thèmes
scripts/
├── check-contrast.mjs             # + paires (seuils inchangés)
├── check-budget.mjs               # + variante tirée, script ≤ 1 024 o
├── make-og-image.mjs              # police et couleurs de l'identité
└── measure-motif-cost.mjs         # NOUVEAU : coût par variante (D18)

tests/
├── unit/
│   ├── truchet-forms.test.ts      # NOUVEAU : rotations, parité, pas de triangle impair
│   ├── truchet-build.test.ts      # NOUVEAU : déterminisme, FR-026, FR-027, SC-010, poids
│   ├── motif.test.ts              # RÉÉCRIT pour le nouveau générateur (assertions au moins aussi strictes)
│   ├── motif-script.test.ts       # NOUVEAU : ≤ 1 024 o, un seul fetch, aucune URL absolue
│   ├── tokens.test.ts             # NOUVEAU : theme-color = fond, absence de l'ancien accent
│   └── budget.test.ts             # complété
└── e2e/
    ├── motif.spec.ts              # NOUVEAU : dix formes × deux thèmes, survol, clic, réduit, sans script
    ├── accessibility.spec.ts      # `.m1` → `.t` (mêmes assertions, plus strictes)
    └── identity.spec.ts, career.spec.ts, seo.spec.ts   # adaptés à la nouvelle identité

README.md, specs/002-site-redesign/design-direction.md, src/content/declaration.yaml   # documents à jour
.github/workflows/deploy.yml       # + Firefox et WebKit pour les specs du motif
```

**Structure Decision**: projet unique Astro déjà en place ; le générateur devient un module TypeScript (`src/lib/truchet/`) appelé par les composants et par un point d'accès statique ; aucune application ni dossier de plus. Les anciens tests qui décrivaient l'ancien générateur sont réécrits pour le nouveau avec des assertions au moins aussi strictes (jamais supprimés ni assouplis sans équivalent) ; le dossier `banc/` n'est pas du code exécuté.

## Ordre de réalisation (entrée de `/speckit-tasks`)

| Phase | Contenu | Stories | Dépend de |
|---|---|---|---|
| A. Mesure de départ | Captures, texte visible des quatre pages et note des cinq relecteurs sur le site actuel, protocole consigné (D21) | US4 (SC-001) | rien ; **avant toute modification visuelle** |
| B. Fondations | Jetons, police et repli, `check-contrast` (paires ajoutées), image de partage, icône, `theme-color` ; prise en charge Firefox et WebKit dans la configuration E2E ; `rolldown` en devDependency | US4, US3 | A |
| C. Générateur et accueil | Port du banc en TypeScript et tests unitaires ; point d'accès des variantes ; `HeroMotif`, CSS du mouvement, script ; `check-budget` ; tests E2E du motif | US1, US2 | B |
| D. Signature | Glyphes de titre, registre Spaghetti (frises, vignettes, appel à l'action), plaques, bandeau, rythme, pages secondaires | US3 | B (peut avancer en parallèle de C sur les parties qui ne touchent pas au motif) |
| E. Mesure et clôture | Mesure de coût par variante, Lighthouse, axe sur dix formes, revue manuelle clavier et lecteur d'écran, documents (README, direction, déclarations, EcoIndex), relecture finale | US4, SC-001 à SC-010 | C, D |

## Risques et réponses

| Risque | Réponse |
|---|---|
| La variante tirée tarde : l'arrivée est retardée | Attente plafonnée à 1 s ; au-delà, forme par défaut ; arrivée de 3,9 s au plus démarrée quand `data-etat` disparaît : 4,9 s au plus après le chargement (D4, FR-006) |
| Coût CPU et DOM de `c2` (384 pièces), surtout sur mobile | Mesure en premier avec ralentissement ×4 (D18) ; si le seuil échoue, passer `retenue` à faux pour `c2` (plus émise ni tirée ; décision à consigner dans la spec) |
| `[forme].html.ts` ne produit pas `dist/motif/<id>.html` avec `trailingSlash: 'always'` | Vérifié au premier build (D3) ; repli : dix fichiers générés par une étape de build dédiée |
| Une animation d'arrivée en cours coupe l'indice | Filtre sur le nom d'animation `ton` dans le script (D7) |
| Animations liées au défilement absentes de Firefox ou WebKit | `@supports` : pavage fixe, aucune perte de contenu (FR-008) |
| Repli de police qui décale la page (CLS) | Règle de repli à métriques ajustées, vérifiée par le CLS = 0 de Lighthouse (D12) |
| WebKit non testé jusqu'ici | Projet WebKit dans la configuration E2E, exécuté dans l'intégration continue avec Firefox pour les specs du motif ; sinon le noter comme limite dans la déclaration |
| La bande mobile écraserait les pièces placées en pourcentage | Figure 3:2 pleine largeur recadrée par une bande à `overflow: hidden`, jamais de hauteur imposée au cadre ; test à 375 px et mesure du coût (D22) |
| Spaghetti sans continuité des lignes entre tuiles | Limite connue (clarification du 2026-11-29), consignée dans README et déclaration ; amélioration ultérieure |
| Le contrôle de contraste ne lit que les jetons sans chiffre | Noms sans chiffre pour les jetons contrôlés (D11) |

## Complexity Tracking

Aucune violation de la constitution à justifier. Les trois éléments qui ajoutent de la complexité, pour mémoire :

| Élément | Pourquoi | Plus simple écarté parce que |
|---|---|---|
| Script en ligne de 1 Ko (principe I v1.4.0) | Clic cumulatif, indice joué jusqu'au bout, tirage de la forme | CSS seul : pas de compteur fiable, indice coupé net ; SVG animé : environ 5 fois plus lourd et sans clic |
| Dix variantes chargées à la demande | Demande de l'auteur : une forme différente à chaque affichage | Une forme fixe (écarté par l'auteur) ; toutes dans la page (876 Ko à analyser par visite) |
| Deux registres (Flux à l'accueil, Spaghetti ailleurs) | FR-023 | Un seul registre : l'accueil reste trop simple ou les vignettes trop chargées |
