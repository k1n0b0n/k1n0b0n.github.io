---

description: "Task list for the K1n0b0n homepage"
---

# Tasks: Page d'accueil professionnelle (K1n0b0n)

**Input**: Design documents from `/specs/001-homepage-pro/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, quickstart.md (pas de `contracts/` : aucune interface externe)

**Tests**: INCLUS. La constitution (Quality Gates) impose des tests unitaires sur la logique métier et des tests E2E sur les parcours critiques.

**Organization**: tâches groupées par user story ; chaque story est livrable et testable seule.

## Format: `[ID] [P?] [Story] Description`

- **[P]** : parallélisable (fichiers différents, aucune dépendance en cours)
- **[Story]** : US1 à US4, correspondant à `spec.md`
- Chemins relatifs à la racine du dépôt
- Les contraintes de champs ne sont pas recopiées : voir `data-model.md`

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: initialisation du projet Astro/TypeScript

- [X] T001 Créer `package.json` (`"type": "module"`, `engines.node >= 22`, scripts `dev`, `build`, `preview`, `test`, `check`, `lhci`) à la racine
- [X] T002 Installer et épingler les dépendances exactes dans `package.json` : `astro`, `@astrojs/sitemap`, `@fontsource/*` (une famille retenue), `typescript`, `vitest`, `@playwright/test`, `@axe-core/playwright`, `@lhci/cli`, ESLint et Prettier ; reprendre les versions de `~/Code/k1n0b0n/ajat-mairie/package.json` quand elles existent
- [X] T003 [P] Créer `tsconfig.json` étendant `astro/tsconfigs/strictest` avec `strict: true`, sans `any`
- [X] T004 [P] Configurer le lint, le format et la vérification de types : `eslint.config.js` (règle `no-explicit-any` en erreur), `.prettierrc`, et dans `package.json` les scripts `lint`, `format:check` et `typecheck` (`astro check`, zéro erreur et zéro avertissement) (constitution IV et Quality Gates)
- [X] T005 [P] Compléter `.gitignore` : `node_modules/`, `dist/`, `.astro/`, `.env`, `.identity-denylist`, `test-results/`, `playwright-report/`, `.lighthouseci/`
- [X] T006 [P] Créer `astro.config.mjs` : `site` lu depuis `SITE_URL`, intégration `@astrojs/sitemap`, sortie statique
- [X] T007 [P] Créer `vitest.config.ts` et `playwright.config.ts` (serveur de prévisualisation sur un port dédié, projets Chromium et Firefox, viewports 375 px et 1440 px ; les tests et le build de test utilisent des valeurs fictives `PUBLIC_CONTACT_EMAIL=test@example.invalid` et `SITE_URL=https://example.invalid`, jamais les vraies)
- [X] T008 [P] Créer `.env.example` avec `PUBLIC_CONTACT_EMAIL=` et `SITE_URL=`, sans valeur

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: schémas de contenu, configuration d'environnement, gabarit de page et tokens ; requis par toutes les stories

**⚠️ CRITICAL**: aucune user story ne commence avant la fin de cette phase

- [X] T009 [P] Écrire les tests de schémas en échec dans `tests/unit/content-schema.test.ts` : cas valides et invalides pour chaque contrainte de `data-model.md` (`Profile.pseudonym`, `Profile.tagline`, `Profile.summary`, `Profile.links`, `ExpertiseDomain.name`, `ExpertiseDomain.skills`, `ExpertiseDomain.order`, `Experience.start`, `Experience.end`, `Experience.summary`, `Education.startYear`, `Education.endYear`, `OpenSourceContribution.url`)
- [X] T010 [P] Écrire les tests en échec de la configuration d'environnement dans `tests/unit/site.test.ts` : `ContactConfig.email` et `ContactConfig.siteUrl` de `data-model.md` (format, obligatoire en production, tolérance du développement)
- [X] T011 Définir les collections et schémas Zod dans `src/content.config.ts`, en appliquant les contraintes de `data-model.md` pour : `Profile.pseudonym`, `Profile.title`, `Profile.location`, `Profile.tagline`, `Profile.summary`, `Profile.links`, `Link.label`, `Link.url`, `ExpertiseDomain.name`, `ExpertiseDomain.skills`, `ExpertiseDomain.order`, `Experience.role`, `Experience.organization`, `Experience.start`, `Experience.end`, `Experience.summary`, `Education.degree`, `Education.institution`, `Education.startYear`, `Education.endYear`, `OpenSourceContribution.project`, `OpenSourceContribution.description`, `OpenSourceContribution.contribution`, `OpenSourceContribution.url` ; faire passer T009
- [X] T012 Implémenter la lecture et la validation de l'environnement dans `src/lib/site.ts` : `ContactConfig.email` et `ContactConfig.siteUrl` de `data-model.md` ; échec explicite du build de production si absents ou invalides ; faire passer T010
- [X] T013 [P] Créer les tokens CSS mobile-first (couleurs thème clair, espacements, typographie) dans `src/styles/tokens.css` et les styles de base dans `src/styles/global.css`, avec police auto-hébergée en `font-display: swap`
- [X] T014 Créer `src/layouts/BaseLayout.astro` : `<html lang="fr">`, `<title>`, `<meta name="description">`, structure `<header>`, `<main>`, `<footer>`, import des styles, précharge de la police du titre

**Checkpoint**: fondations prêtes, les stories peuvent démarrer

---

## Phase 3: User Story 1 - Comprendre qui je suis et ce que je fais (Priority: P1) 🎯 MVP

**Goal**: pseudonyme, titre, localisation et accroche visibles dès l'arrivée, sur mobile et ordinateur

**Independent Test**: ouvrir la page à 375 px et 1440 px ; les quatre éléments sont visibles sans défilement (SC-001)

### Tests for User Story 1

- [X] T015 [P] [US1] Écrire le test E2E en échec `tests/e2e/identity.spec.ts` : pseudonyme « K1n0b0n », titre, localisation et accroche visibles sans défilement à 375 px et 1440 px, pas de défilement horizontal à 320 px

### Implementation for User Story 1

- [X] T016 [P] [US1] Créer `src/content/profile.yaml` conforme à `Profile` de `data-model.md` : pseudonyme « K1n0b0n », titre d'ingénieur logiciel fullstack, localisation, accroche et résumé tirés de `~/Documents/career-ops/cv.md`, sans nom réel ni téléphone (FR-013, FR-017)
- [X] T017 [P] [US1] Créer `src/components/Hero.astro` : `<h1>` du pseudonyme, titre, localisation, accroche, sans JavaScript client
- [X] T018 [US1] Assembler `src/pages/index.astro` avec `BaseLayout` et `Hero`, chargement de `Profile` depuis la collection ; faire passer T015

**Checkpoint**: US1 livrable seule (MVP de lecture)

---

## Phase 4: User Story 2 - Contacter rapidement par e-mail (Priority: P1)

**Goal**: action de contact visible en haut et en bas, adresse en clair, ouverture d'un message

**Independent Test**: depuis n'importe quel point de la page, un nouveau message adressé à l'adresse configurée s'ouvre en 2 interactions maximum (SC-002)

### Tests for User Story 2

- [X] T019 [P] [US2] Écrire les tests unitaires en échec `tests/unit/contact.test.ts` : construction du lien `mailto:` avec sujet encodé, adresse refusée si invalide (`ContactConfig.email` de `data-model.md` pour le format ; l'absence de terme interdit est contrôlée par T044 sur `dist/`)
- [X] T020 [P] [US2] Écrire le test E2E en échec `tests/e2e/contact.spec.ts` : bouton de contact présent en en-tête et en pied de page, `href` en `mailto:`, adresse affichée en clair, fonctionnement avec JavaScript désactivé

### Implementation for User Story 2

- [X] T021 [US2] Implémenter `src/lib/contact.ts` : construction du lien à partir de `ContactConfig.email` de `data-model.md` ; faire passer T019
- [X] T022 [P] [US2] Créer `src/components/ContactButton.astro` : lien `mailto:` stylé en bouton, libellé provisoire explicite en développement si l'adresse est absente
- [X] T023 [P] [US2] Créer `src/components/ContactSection.astro` : adresse en clair sélectionnable et bouton, utilisée en pied de page
- [X] T024 [US2] Intégrer le bouton dans `src/components/Hero.astro` (haut de page) et la section dans `src/pages/index.astro` (bas de page) ; faire passer T020

**Checkpoint**: US1 et US2 couvrent l'objectif principal du site

---

## Phase 5: User Story 3 - Découvrir l'expertise et le parcours (Priority: P2)

**Goal**: expertise par domaines, expériences sélectionnées, formation, open source, liens

**Independent Test**: retrouver chaque section et activer chaque lien externe (spec, US3)

### Tests for User Story 3

- [X] T025 [P] [US3] Écrire le test E2E en échec `tests/e2e/career.spec.ts` : domaines d'expertise, expériences triées par `start` décroissant, formation, contributions open source, tous les liens externes en `https`, aucun lien vers un profil révélant l'identité (FR-006)

### Implementation for User Story 3

- [X] T026 [P] [US3] Créer `src/content/expertise.yaml` conforme à `ExpertiseDomain` de `data-model.md` (backend, frontend, architecture, IA et développement assisté, qualité) depuis `~/Documents/career-ops/cv.md`
- [X] T027 [P] [US3] Créer `src/content/experiences.yaml` conforme à `Experience` de `data-model.md` : sélection d'expériences marquantes, employeurs, villes et périodes nommés, sans nom réel
- [X] T028 [P] [US3] Créer `src/content/education.yaml` conforme à `Education` de `data-model.md`
- [X] T029 [P] [US3] Créer `src/content/open-source.yaml` conforme à `OpenSourceContribution` de `data-model.md` (dépôts liés au compte pseudonyme uniquement)
- [X] T030 [P] [US3] Créer `src/components/Expertise.astro` et `src/components/Experiences.astro`
- [X] T031 [P] [US3] Créer `src/components/Education.astro`, `src/components/OpenSource.astro` et `src/components/Links.astro`
- [X] T032 [US3] Intégrer les sections dans `src/pages/index.astro`, dans l'ordre : accroche, expertise, parcours, formation, open source, contact ; faire passer T025

**Checkpoint**: US1 à US3 fonctionnelles

---

## Phase 6: User Story 4 - Consulter la page dans mes conditions (Priority: P3)

**Goal**: clavier, lecteur d'écran, thème sombre, mouvement réduit, page d'erreur

**Independent Test**: parcours clavier complet, thème sombre et mouvement réduit système activés (SC-005)

### Tests for User Story 4

- [X] T033 [P] [US4] Écrire le test E2E en échec `tests/e2e/accessibility.spec.ts` : audit axe sans violation, ordre de tabulation logique avec focus visible, rendu en `prefers-color-scheme: dark`, absence d'animation avec `prefers-reduced-motion: reduce`
- [X] T034 [P] [US4] Écrire le test E2E en échec `tests/e2e/not-found.spec.ts` : une adresse inconnue affiche la page d'erreur avec un lien vers l'accueil

### Implementation for User Story 4

- [X] T035 [P] [US4] Ajouter le thème sombre dans `src/styles/tokens.css` via `@media (prefers-color-scheme: dark)`, sans JavaScript
- [X] T036 [P] [US4] Ajouter dans `src/styles/global.css` : `:focus-visible` marqué, lien d'évitement vers `<main>`, désactivation des animations sous `prefers-reduced-motion`
- [X] T037 [P] [US4] Créer `src/pages/404.astro` avec `BaseLayout` et lien de retour à l'accueil
- [X] T038 [P] [US4] Créer `scripts/check-contrast.mjs` : contrastes ≥ 4,5:1 pour le texte courant, thèmes clair et sombre, lus depuis `src/styles/tokens.css`
- [X] T039 [US4] Corriger les violations relevées par T033 et T038 dans les composants et styles ; faire passer T033 et T034

**Checkpoint**: les 4 stories sont fonctionnelles

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: SEO, pseudonymat, gates de qualité et déploiement

- [X] T040 [P] Écrire d'abord le test E2E en échec `tests/e2e/seo.spec.ts` (titre, description, URL canonique sur `ContactConfig.siteUrl`, Open Graph et Twitter Cards, JSON-LD `Person` et `WebSite`, URLs du sitemap sur le domaine personnalisé), puis ajouter ces éléments à `src/layouts/BaseLayout.astro` (FR-011, FR-016, SC-006, principe V)
- [X] T041 [P] Créer `robots.txt` (endpoint `src/pages/robots.txt.ts`, pour que le `Sitemap:` suive `SITE_URL`) et une image Open Graph `public/og-image.png` sans métadonnées d'identité
- [X] T042 [P] Créer `scripts/check-images.mjs` : `width`/`height` explicites, formats WebP/AVIF, `loading="lazy"` sous la ligne de flottaison
- [X] T043 [P] Écrire les tests unitaires en échec `tests/unit/identity.test.ts` pour `scripts/check-identity.mjs` : détection insensible à la casse et aux accents, détection d'un numéro de téléphone fictif et absence de faux positifs sur des années, identifiants et empreintes, échec si la liste est vide ou absente en CI
- [X] T044 Créer `scripts/check-identity.mjs` : recherche des termes de `.identity-denylist` (ou du secret `IDENTITY_DENYLIST` en CI) dans `dist/`, les noms de fichiers et les métadonnées d'images, plus détection des numéros de téléphone aux formats français (`0X XX XX XX XX`, `+33 …`), sans faux positif sur les années, identifiants et empreintes d'assets (FR-013) (SC-008, FR-017) ; faire passer T043
- [X] T045 [P] Créer `lighthouserc.json` et `scripts/lhci.mjs` : deux séries de mesures (profil mobile et profil bureau), seuil 0,95 sur performance, accessibilité, bonnes pratiques et SEO, assertions LCP < 1,5 s et CLS = 0 ; l'INP n'étant pas mesurable en laboratoire, assertion TBT < 200 ms comme approximation, et mesure réelle de l'INP à faire après déploiement ; budget de poids : assertion sur la taille totale de la page (par exemple 300 Ko) pour contrôler les bibliothèques ajoutées (principe II) (SC-003, SC-004)
- [X] T046 [P] Ajouter un test E2E `tests/e2e/privacy.spec.ts` : aucun cookie et aucune requête vers un domaine tiers (SC-007), aucun JavaScript client chargé pour le contenu éditorial
- [X] T047 Câbler `npm run check` dans `package.json` : `lint`, `format:check`, `typecheck`, build, `check-contrast`, `check-images`, `check-identity`, tests Vitest et Playwright
- [X] T048 [P] Créer `.github/workflows/deploy.yml` : `npm ci`, `npx playwright install --with-deps`, `npm run check` avec les valeurs fictives de T007 et le secret `IDENTITY_DENYLIST`, puis build de déploiement avec les variables du dépôt `SITE_URL` et `PUBLIC_CONTACT_EMAIL` (vraies valeurs), puis déploiement GitHub Pages ; actions tierces épinglées par SHA (research D9, D9b)
- [X] T049 [P] Compléter `README.md` : installation, variables `PUBLIC_CONTACT_EMAIL` et `SITE_URL`, `.identity-denylist`, commandes de build et de test, hébergement GitHub Pages, configuration DNS du domaine, activation de « Enforce HTTPS » et vérification de la redirection depuis `*.github.io` (FR-015, FR-016 ; réglages de plateforme non testables automatiquement) (principe VIII)
- [ ] T050 (scénarios 1 à 6, 8 et 9 validés en local ; reste 7, aperçu LinkedIn, à vérifier à la main ; le scénario 10 est validé) Exécuter les scénarios de `specs/001-homepage-pro/quickstart.md` et cocher chaque résultat ; corriger tout écart

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)** : aucune dépendance
- **Foundational (Phase 2)** : dépend de Setup ; bloque toutes les stories
- **US1 (P1)**, **US2 (P1)**, **US3 (P2)**, **US4 (P3)** : dépendent de Foundational
- **Polish (Phase 7)** : après les stories à livrer

### User Story Dependencies

- **US1** : indépendante après Foundational
- **US2** : indépendante ; T024 modifie `Hero.astro` et `index.astro` créés par US1, donc après T018
- **US3** : indépendante ; T032 modifie `index.astro`, donc après T018 (et après T024 pour l'ordre des sections)
- **US4** : indépendante ; T039 corrige des composants des stories précédentes, donc en dernier
- **Polish** : T044 après T043 ; T047 après T004, T038, T042 et T044 ; T050 en dernier

### Within Each User Story

- Tests écrits et en échec avant l'implémentation
- Contenu et schémas avant composants, composants avant intégration dans `index.astro`

### Parallel Opportunities

- Setup : T003 à T008
- Foundational : T009, T010 et T013 ensemble
- US3 : T026 à T031 touchent des fichiers distincts
- US4 : T035 à T038 touchent des fichiers distincts
- Polish : T040 à T042, T043, T045, T046, T048, T049

---

## Parallel Example: User Story 3

```text
T026 src/content/expertise.yaml
T027 src/content/experiences.yaml
T028 src/content/education.yaml
T029 src/content/open-source.yaml
T030 src/components/Expertise.astro + Experiences.astro
T031 src/components/Education.astro + OpenSource.astro + Links.astro
```

---

## Implementation Strategy

### MVP First (US1 + US2)

1. Phase 1 puis Phase 2
2. Phase 3 (US1), puis Phase 4 (US2)
3. **STOP et valider** : identité et contact fonctionnent, c'est l'objectif principal du site
4. Passer à US3, US4 puis Polish

### Incremental Delivery

1. Setup + Foundational : socle prêt
2. US1 : page lisible
3. US2 : page contactable (première version publiable en local)
4. US3 : parcours complet
5. US4 : accessibilité complète
6. Polish : SEO, pseudonymat, gates, déploiement

### Notes

- Ne publier qu'une fois l'adresse e-mail fournie et les variables du dépôt définies ; supprimer l'ancien enregistrement DNS `kinobo.kobbo.fr`
- Aucune tâche ne doit écrire le nom réel dans le dépôt, y compris dans les tests (T009, T043 utilisent des valeurs fictives)
- Valider avec `npm run check` avant chaque commit
