---
description: "Task list for the site redesign"
---

# Tasks: Refonte visuelle moderne et sobre

**Input**: Design documents from `/specs/002-site-redesign/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/ui-contract.md, quickstart.md

**Tests**: INCLUS. La constitution (Quality Gates) impose des tests unitaires et E2E, et le RGAA et le
RGESN exigent une vérification automatisée plus une revue manuelle.

**Organization**: tâches groupées par user story ; chaque story est livrable et testable seule, une
fois la direction de design validée (Phase 1) et les fondations posées (Phase 2).

## Format: `[ID] [P?] [Story] Description`

- **[P]** : parallélisable (fichiers différents, aucune dépendance en cours)
- **[Story]** : US1 à US4, correspondant à `spec.md`
- Chemins relatifs à la racine du dépôt
- Les contraintes de champs ne sont pas recopiées : voir `specs/002-site-redesign/data-model.md`
  (nouveaux champs) et `specs/001-homepage-pro/data-model.md` (champs existants)
- Skills de design : `/unslop` (plugin `unslop@heydamir`) et `frontend-design:frontend-design`
  (interprétation de `/design`). Garde-fous : aucune génération d'image, aucune vidéo, aucune
  nouvelle dépendance, aucun changement de texte sans validation (voir `plan.md`)

## Phase 1: Setup et direction de design

**Purpose**: fixer la direction visuelle avec les skills demandés, avant d'écrire du code

- [ ] T001 Vérifier que `/unslop` et `frontend-design:frontend-design` sont disponibles dans la session (`/reload-plugins` si besoin) et faire confirmer par l'utilisateur que `/design` désigne bien `frontend-design` ; noter la réponse en tête de `specs/002-site-redesign/design-direction.md`
- [ ] T002 Lancer `/unslop` en mode audit **sans modifier le code** sur la page actuelle (`src/pages/index.astro`, `src/components/`, `src/styles/`) ; consigner les signes de « slop » et leur emplacement dans `specs/002-site-redesign/design-direction.md` (section « Audit »)
- [ ] T003 À partir de l'audit et du skill de design frontend, définir dans `specs/002-site-redesign/design-direction.md` : caractère, palettes clair et sombre de même soin, typographie (au plus 2 fichiers de police, ≤ 90 Ko), détail signature, parti pris du motif géométrique, texte de l'accroche et du résumé, et ce qui est volontairement écarté ; respecter `contracts/ui-contract.md`, FR-015 (rien n'est copié des références) et le pseudonymat
- [ ] T004 **Point de validation utilisateur** : faire valider `specs/002-site-redesign/design-direction.md`, y compris les nouveaux textes d'accroche et de résumé et le choix des polices ; ne commencer aucune implémentation avant l'accord
- [ ] T005 [P] Resserrer le budget de poids dans `lighthouserc.json` : `total-byte-weight` à `150000` (principe IX, SC-008)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: schémas, jetons, styles de base et garde-fous de budget, requis par toutes les stories

**⚠️ CRITICAL**: aucune user story ne commence avant la fin de cette phase

- [ ] T006 [P] Étendre les tests de schémas en échec dans `tests/unit/content-schema.test.ts` pour les champs de `specs/002-site-redesign/data-model.md` : `Highlight.title`, `Highlight.text`, `Highlight.order` (exactement 3 entrées), `Principle.title`, `Principle.text`, `Principle.order` (exactement 4 entrées), `Profile.remoteNote`, `Project.kind`, `Project.technologies`, `Declaration.rgaaStatus`, `Declaration.rgesnStatus`, `Declaration.evaluatedOn`, `Declaration.method`, `Declaration.limits`, `Declaration.ecoIndex`
- [ ] T007 Étendre `src/lib/schemas.ts` et `src/content.config.ts` : schémas et collections `highlights`, `principles`, `declaration`, champ `Profile.remoteNote`, champs `Project.kind` et `Project.technologies` sur la collection `openSource`, en appliquant les contraintes de `specs/002-site-redesign/data-model.md` (`Highlight.title`, `Highlight.text`, `Highlight.order`, `Principle.title`, `Principle.text`, `Principle.order`, `Profile.remoteNote`, `Project.kind`, `Project.technologies`, `Declaration.rgaaStatus`, `Declaration.rgesnStatus`, `Declaration.evaluatedOn`, `Declaration.method`, `Declaration.limits`, `Declaration.ecoIndex`) ; mettre à jour `src/content/open-source.yaml` : `Project.kind` = `personal` pour balise, maillon, ajat-mairie et les-profondeurs, `contribution` pour macparakeet et FluidAudio, `Project.technologies` tirées des dépôts et du CV (`Project.kind`, `Project.technologies` de `specs/002-site-redesign/data-model.md`) ; créer `src/content/highlights.yaml`, `src/content/principles.yaml` et `src/content/declaration.yaml` avec une entrée valide provisoire (remplacées en T016, T026 et T035) pour que le build reste vert ; faire passer T006
- [ ] T008 Refondre `src/styles/tokens.css` selon `design-direction.md` et `contracts/ui-contract.md` : jetons `--fond`, `--surface`, `--texte`, `--texte-doux`, `--accent`, `--accent-texte`, `--bordure`, `--bordure-forte`, `--focus`, `--motif-1`, `--motif-2`, échelles de typographie et d'espacement, **deux thèmes** réglés séparément (`prefers-color-scheme`), et la variable `--hauteur-entete` (hauteur de l'en-tête fixe) utilisée par T010 et T023
- [ ] T009 [P] Étendre `scripts/check-contrast.mjs` aux jetons de `contracts/ui-contract.md` (texte 4,5:1, composants et focus 3:1, `--surface`), dans les deux thèmes, et à l'interdiction de couleur écrite en dur hors de `tokens.css`
- [ ] T010 Mettre à jour `src/styles/global.css` et `src/layouts/BaseLayout.astro` : polices auto-hébergées selon la direction (≤ 2 fichiers, ≤ 90 Ko, une seule précharge, polices de repli au gabarit proche via `size-adjust` pour qu'un échec de chargement ne décale pas la page), `scroll-padding-top` égal à `var(--hauteur-entete)`, focus visible, lien d'évitement, `@media (forced-colors: active)`, mouvement réduit
- [ ] T011 [P] Écrire le test unitaire en échec `tests/unit/budget.test.ts` pour `scripts/check-budget.mjs` : somme des poids compressés, nombre de requêtes, refus d'une référence externe, refus au-delà de 150 Ko ou de 10 requêtes (limites du principe IX et de `contracts/ui-contract.md`)
- [ ] T012 Créer `scripts/check-budget.mjs` : lit `dist/index.html`, compte les ressources chargées au premier affichage, leur poids compressé et toute référence vers un tiers ; échoue au-delà des budgets ; exporte ses fonctions pour T011 (et `scripts/check-budget.d.mts`) ; faire passer T011
- [ ] T013 Câbler `check-budget` dans `scripts/check.mjs` après le build, puis lancer `npm run check` pour confirmer que l'existant passe encore avec les nouveaux jetons

**Checkpoint**: fondations prêtes, les stories peuvent démarrer

---

## Phase 3: User Story 1 - Une première impression moderne et professionnelle (Priority: P1) 🎯 MVP

**Goal**: grand titre, trois messages clés, motif géométrique statique et contact, visibles sans défilement, sur mobile et ordinateur

**Independent Test**: ouvrir la page à 375 px et 1440 px ; titre, titre professionnel, accroche, trois messages clés, motif et contact sont visibles sans défilement (SC-001, SC-009)

### Tests for User Story 1

- [ ] T014 [P] [US1] Adapter `tests/e2e/identity.spec.ts` en échec : `h1` « K1n0b0n », `hero-title`, `hero-tagline`, trois éléments `[data-testid="highlight"]` visibles sans défilement à 375 px et 1440 px ; la localisation (`hero-location`) est présente avec la mention full remote mais plus petite que l'accroche ; le motif est `aria-hidden="true"`
- [ ] T015 [P] [US1] Écrire le test unitaire en échec `tests/unit/motif.test.ts` pour `src/lib/motif.ts` : même graine, même sortie ; cases comprises dans la grille ; aucune couleur écrite en dur (variables CSS uniquement) ; sortie SVG ≤ 15 Ko

### Implementation for User Story 1

- [ ] T016 [P] [US1] Créer `src/content/highlights.yaml` (trois messages : expérience, rigueur clean code et clean architecture, besoin fonctionnel et sur-mesure) conforme à `Highlight.title`, `Highlight.text`, `Highlight.order` de `specs/002-site-redesign/data-model.md`, et mettre à jour `src/content/profile.yaml` : accroche et résumé validés en T004, plus `Profile.remoteNote` de `specs/002-site-redesign/data-model.md`
- [ ] T017 [P] [US1] Créer `src/lib/motif.ts` : générateur pur de pavage de Truchet seedé, graine fixe en configuration, sortie SVG utilisant les variables `--motif-1` et `--motif-2` ; faire passer T015
- [ ] T018 [P] [US1] Créer `src/components/HeroMotif.astro` : SVG inline issu de `motif.ts`, `aria-hidden="true"`, masqué en contraste forcé, emplacement à dimensions réservées (aucun décalage) et repérable par `data-motif` pour un remplacement futur (spec 003)
- [ ] T019 [P] [US1] Créer `src/components/Highlights.astro` : trois messages clés (`data-testid="highlight"`), sans JavaScript
- [ ] T020 [US1] Refondre `src/components/Hero.astro` selon la direction : grand titre, titre professionnel, accroche, `Highlights`, localisation discrète avec `Profile.remoteNote`, bouton de contact, `HeroMotif` ; conserver les `data-testid` existants ; faire passer T014

**Checkpoint**: US1 livrable seule (MVP visuel)

---

## Phase 4: User Story 2 - Contacter à tout moment (Priority: P1)

**Goal**: action de contact visible dans un en-tête fixe à toute position de défilement, sur mobile et ordinateur

**Independent Test**: à n'importe quelle position de défilement, le bouton de contact est visible ; un e-mail se lance en au plus 2 interactions (SC-002)

### Tests for User Story 2

- [ ] T021 [P] [US2] Écrire le test E2E en échec `tests/e2e/layout.spec.ts` : en-tête fixe avec le bouton de contact visible à 0 %, 50 % et 100 % de défilement (mobile et bureau) ; après un clic sur une ancre, la section arrive sous l'en-tête ; navigation par ancres masquée sous 48 rem ; aucun défilement horizontal de 320 à 1920 px
- [ ] T022 [P] [US2] Adapter `tests/e2e/contact.spec.ts` : bouton de contact dans l'en-tête, dans l'accueil et dans la section de clôture, tous en `mailto:` vers la même adresse, adresse en clair en fin de page, fonctionnement sans JavaScript

### Implementation for User Story 2

- [ ] T023 [US2] Créer `src/components/SiteHeader.astro` : `<header>` fixe de hauteur `var(--hauteur-entete)` avec marque, `<nav aria-label>` d'ancres (Expertise, Méthode, Parcours, Projets, Contact) masquée sous 48 rem, `ContactButton`, lien d'évitement en premier élément focalisable ; sans JavaScript
- [ ] T024 [US2] Brancher `SiteHeader` dans `src/layouts/BaseLayout.astro` et `src/pages/index.astro` (en remplacement de l'en-tête actuel), puis refondre `src/components/ContactSection.astro` en clôture soignée (adresse en clair, bouton, aucun formulaire) ; faire passer T021 et T022

**Checkpoint**: US1 et US2 couvrent l'objectif principal de la refonte

---

## Phase 5: User Story 3 - Parcourir un contenu mieux structuré (Priority: P2)

**Goal**: expertise et polyvalence, manière de travailler, chronologie, projets personnels séparés des contributions

**Independent Test**: un relecteur retrouve en moins de 30 secondes la pile principale, le poste le plus récent et un projet personnel (SC-006)

### Tests for User Story 3

- [ ] T025 [P] [US3] Adapter `tests/e2e/career.spec.ts` en échec : au moins 7 domaines d'expertise dont DevOps et UX, quatre principes (`[data-testid="principle"]`), chronologie triée par `start` décroissant, au moins 4 projets personnels (`[data-testid="project-card"]`) séparés d'au moins 2 contributions (`[data-testid="open-source-item"]`), tous les liens externes en `https` et aucun lien vers un profil révélant l'identité

### Implementation for User Story 3

- [ ] T026 [P] [US3] Créer `src/content/principles.yaml` (quatre principes : besoin fonctionnel et sur-mesure, clean code et clean architecture, reprendre l'existant, IA cadrée) conforme à `Principle.title`, `Principle.text`, `Principle.order` de `specs/002-site-redesign/data-model.md`, sans contenu inventé
- [ ] T027 [P] [US3] Ajouter dans `src/content/expertise.yaml` les domaines « DevOps et administration système » et « Relation utilisateur et UX design », conformes à `ExpertiseDomain.name`, `ExpertiseDomain.skills`, `ExpertiseDomain.order` de `specs/001-homepage-pro/data-model.md`, depuis `~/Documents/career-ops/cv.md`
- [ ] T028 [P] [US3] Créer `src/components/Principles.astro` (section « manière de travailler », `data-testid="principle"`)
- [ ] T029 [P] [US3] Refondre `src/components/Expertise.astro` : cartes ou colonnes plus visuelles qui font ressortir la polyvalence, `data-testid="expertise-domain"` conservé
- [ ] T030 [P] [US3] Refondre `src/components/Experiences.astro` en chronologie (période, rôle, organisation lisibles d'un coup d'œil), `data-testid` et attributs `time[data-start]` conservés, et `src/components/Education.astro` dans le même style
- [ ] T031 [P] [US3] Créer `src/components/Projects.astro` (cartes des projets `Project.kind` = `personal` avec nom, description, `Project.technologies` et lien, `data-testid="project-card"`) et refondre `src/components/OpenSource.astro` pour les seules contributions (`Project.kind` = `contribution`)
- [ ] T032 [US3] Assembler `src/pages/index.astro` dans l'ordre de `contracts/ui-contract.md` (accueil, expertise, méthode, parcours, projets, contributions, formation, contact, déclaration) avec les `id` d'ancre du contrat et les collections `principles` et `openSource` filtrées par `kind` ; faire passer T025

**Checkpoint**: US1 à US3 fonctionnelles

---

## Phase 6: User Story 4 - Une expérience confortable pour tous, RGAA et RGESN (Priority: P2)

**Goal**: conformité RGAA niveau AA et RGESN, déclaration d'accessibilité et de sobriété, mouvement discret

**Independent Test**: parcours clavier complet, deux thèmes, mouvement réduit, JavaScript désactivé, 200 % et 320 px, contraste forcé : tout le contenu reste présent et lisible (SC-004, SC-005, SC-008)

### Tests for User Story 4

- [ ] T033 [P] [US4] Adapter `tests/e2e/accessibility.spec.ts` en échec : axe sans violation en thème clair et sombre ; à chaque pas de tabulation, l'élément focalisé n'est pas masqué par l'en-tête fixe ; absence de débordement à 320 px, à 200 % d'agrandissement et avec un espacement du texte modifié ; `forcedColors: 'active'` (motif masqué, texte et actions distincts) ; mouvement réduit sans animation ; lien d'évitement en premier ; avec `javaScriptEnabled: false`, puis avec `reducedMotion: 'reduce'`, puis avec la règle `@supports` de `motion.css` neutralisée, toutes les sections (`#expertise`, `#methode`, `#parcours`, `#projets`, `#contributions`, `#formation`, `#contact`, `#declaration`) ont une opacité calculée de 1 et sont visibles ; chaque lien a un nom accessible non vide, et deux liens de même intitulé mènent à la même destination (RGAA : intitulés explicites et distincts) ; avec les requêtes de police bloquées, aucun défilement horizontal et un CLS nul ; avec des textes très longs injectés (accroche, rôle, description de projet), aucun débordement à 320 px et à 1440 px
- [ ] T034 [P] [US4] Écrire le test E2E en échec `tests/e2e/declaration.spec.ts` : la section `#declaration` indique l'état RGAA et RGESN, la date, la méthode, les limites, un `mailto:` pour signaler un défaut et un lien `https` vers les voies de recours

### Implementation for User Story 4

- [ ] T035 [P] [US4] Créer `src/content/declaration.yaml` conforme à `Declaration.rgaaStatus`, `Declaration.rgesnStatus`, `Declaration.evaluatedOn`, `Declaration.method`, `Declaration.limits`, `Declaration.ecoIndex` de `specs/002-site-redesign/data-model.md` avec des valeurs **provisoires** : `Declaration.rgaaStatus` et `Declaration.rgesnStatus` à `partial`, `Declaration.method` à « auto-évaluation en cours », `Declaration.evaluatedOn` à la date de création, `Declaration.limits` à « revue manuelle à effectuer », `Declaration.ecoIndex` absent tant que la mesure en ligne n'est pas faite ; aucune conformité n'est affirmée avant la revue de T044
- [ ] T036 [P] [US4] Créer `src/components/AccessibilityStatement.astro` : déclaration d'accessibilité et de sobriété du pied de page (état de conformité, date, méthode, limites, adresse de contact, lien `https` vers le Défenseur des droits, EcoIndex si présent)
- [ ] T037 [P] [US4] Créer `src/styles/motion.css` : révélation au défilement (`animation-timeline: view()`) uniquement sous `@supports` et `prefers-reduced-motion: no-preference`, amplitude faible, contenu visible sans animation ; l'importer depuis `src/styles/global.css`
- [ ] T038 [US4] Intégrer `AccessibilityStatement` dans le pied de page de `src/pages/index.astro` (`id="declaration"`), restyler `src/pages/404.astro` avec les nouveaux jetons et l'en-tête, et adapter `tests/e2e/privacy.spec.ts` (0 JavaScript, 0 tiers, au plus 10 requêtes, aucun bandeau de consentement) ; vérifier aussi que le thème ne dépend d'aucun script : aucun attribut `data-theme` posé, aucune lecture ni écriture de `localStorage`, couleur de fond identique au premier affichage en thème sombre (FR-011)
- [ ] T039 [US4] Corriger les violations relevées par T033, T034, `check-contrast` et `check-budget` dans les composants et styles ; faire passer T033 et T034

**Checkpoint**: les 4 stories sont fonctionnelles

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: contrôles transversaux, revue de design et documentation

- [ ] T040 [P] Adapter `tests/e2e/seo.spec.ts`, `tests/e2e/not-found.spec.ts` et les tests unitaires touchés par la refonte (titres, structure), et vérifier que `npm run check` passe de bout en bout
- [ ] T041 [P] Mettre à jour `README.md` : processus de design (skills `/unslop` et `frontend-design`), `check-budget`, RGAA et RGESN, déclaration d'accessibilité (principe VIII) 
- [ ] T042 Lancer `npm run lhci` (mobile et bureau) : au moins 95 sur les 4 catégories, LCP < 1,5 s, CLS = 0, poids ≤ 150 Ko ; ajuster les styles si besoin (SC-003, SC-008)
- [ ] T043 Relancer `/unslop` sur la page construite : aucun signe de « slop » non justifié (dégradés violets, halos, emoji, copie criarde, espacements irréguliers) ; consigner les écarts assumés dans `specs/002-site-redesign/design-direction.md` ; vérifier qu'aucun texte, image, illustration ni logo des deux sites de référence n'est repris (FR-015)
- [ ] T044 Effectuer la revue manuelle RGAA et RGESN (clavier, VoiceOver, 200 %, 320 px, contraste forcé, mouvement réduit, sans JavaScript) ; remplacer les valeurs provisoires de `src/content/declaration.yaml` par les états réels (`total` seulement si aucune non-conformité), la date de la revue, la méthode et les limites constatées ; contrôler à la main les intitulés de liens et l'absence de reprise des sites de référence
- [ ] T045 Exécuter les scénarios de `specs/002-site-redesign/quickstart.md`, cocher chaque résultat et corriger tout écart
- [ ] T046 Après déploiement : mesurer l'EcoIndex de `https://k1n0b0n.github.io` avec l'outil en ligne et renseigner `Declaration.ecoIndex` dans `src/content/declaration.yaml` ; si la classe visée (A) n'est pas atteinte, noter l'écart dans la déclaration (SC-008)
- [ ] T047 Protocole d'avis (SC-001, SC-006, SC-009) : présenter à au moins 5 relecteurs, dans un ordre aléatoire, des captures à 1440 px et 375 px de la version précédente (le commit avant la refonte) et de la nouvelle ; noter de 1 à 5 « moderne », « attrayant » et « professionnel » (au moins 80 % notent la nouvelle ≥ 4 sur moderne et attrayant, et au moins aussi bien que l'ancienne sur professionnel) ; test chronométré de 30 s : retrouver la pile principale, le poste récent, un projet personnel, les trois messages clés et au moins quatre domaines de polyvalence ; consigner les résultats dans `specs/002-site-redesign/design-direction.md`, section « Avis »

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup et direction (Phase 1)** : T001 → T002 → T003 → T004 ; T005 en parallèle ; **T004 bloque tout le code**
- **Foundational (Phase 2)** : après T004 ; bloque toutes les stories
- **US1 (P1)**, **US2 (P1)**, **US3 (P2)**, **US4 (P2)** : après Foundational
- **Polish (Phase 7)** : après les stories à livrer ; T046 et T047 après déploiement

### User Story Dependencies

- **US1** : indépendante après Foundational (modifie `Hero.astro`, `index.astro`)
- **US2** : T024 modifie `index.astro` et `BaseLayout.astro` après T020
- **US3** : T032 modifie `index.astro` après T024
- **US4** : T038 modifie `index.astro` après T032 ; T039 corrige des composants des stories précédentes, donc en dernier
- Les tâches qui touchent `src/pages/index.astro` (T020, T024, T032, T038) sont **séquentielles**

### Within Each User Story

- Tests écrits et en échec avant l'implémentation
- Contenu (YAML) et schémas avant composants, composants avant intégration dans `index.astro`

### Parallel Opportunities

- Phase 1 : T005 pendant T001 à T004
- Phase 2 : T006, T009, T011 ensemble
- US1 : T014, T015, T016, T017, T018, T019 ensemble
- US3 : T026 à T031 touchent des fichiers distincts
- US4 : T033 à T037 ensemble
- Polish : T040, T041

---

## Parallel Example: User Story 3

```text
T026 src/content/principles.yaml
T027 src/content/expertise.yaml
T028 src/components/Principles.astro
T029 src/components/Expertise.astro
T030 src/components/Experiences.astro + Education.astro
T031 src/components/Projects.astro + OpenSource.astro
```

---

## Implementation Strategy

### MVP First (US1 + US2)

1. Phase 1 : direction de design **validée** (T001 à T004)
2. Phase 2 : fondations
3. Phase 3 (US1) puis Phase 4 (US2)
4. **STOP et valider** : première impression moderne et contact permanent, sur mobile et ordinateur
5. Puis US3, US4 et Polish

### Incremental Delivery

1. Direction de design → fondations
2. US1 : accueil refondu avec motif statique
3. US2 : en-tête fixe, contact permanent
4. US3 : contenus structurés, polyvalence, projets
5. US4 : RGAA, RGESN, déclaration
6. Polish : mesures, revue `/unslop`, revue manuelle, documentation

### Notes

- Le motif dynamique aléatoire est hors périmètre (spec 003) ; `HeroMotif` garde un emplacement prévu pour lui
- Aucun texte n'est publié sans validation de l'utilisateur ; aucune affirmation hors CV et indications de l'utilisateur
- Ne jamais écrire le nom réel dans le dépôt, y compris dans les tests
- Valider avec `npm run check` avant chaque commit
- Hors périmètre : réessai automatique du déploiement (l'étape `deploy-pages` échoue parfois au premier essai)
