---
description: "Task list for converting visitors into mission requests"
---

# Tasks: Convertir les visiteurs en demandes de mission

**Input**: Design documents from `/specs/003-prospect-contact/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/ui-contract.md, quickstart.md

**Tests**: INCLUS. La constitution (Quality Gates) impose des tests unitaires et E2E ; le RGAA et le RGESN
exigent une vérification automatisée plus une revue manuelle.

**Organization**: tâches groupées par user story ; chaque story est livrable et testable seule, une fois les
fondations posées (Phase 2).

## Format: `[ID] [P?] [Story] Description`

- **[P]** : parallélisable (fichiers différents, aucune dépendance en cours)
- **[Story]** : US1 à US5, correspondant à `spec.md`
- Chemins relatifs à la racine du dépôt
- Les contraintes de champs ne sont pas recopiées : voir `specs/003-prospect-contact/data-model.md`
  (champs nouveaux ou modifiés) et les `data-model.md` des specs 001 et 002 (champs existants)
- Aucun texte, chiffre, client ni témoignage n'est publié sans validation de l'utilisateur (FR-015)
- Ne jamais écrire le nom de famille complet, un téléphone ni une adresse postale dans le dépôt

## Phase 1: Setup et validation des textes

**Purpose**: préparer l'identité et obtenir l'accord sur les textes avant d'écrire du code

- [x] T001 Retirer le terme du prénom de `.identity-denylist` (fichier local, ignoré par git), en gardant le nom de famille complet et les autres termes sensibles ; vérifier qu'aucun autre terme n'est une sous-chaîne de « Maxime S. » (FR-020)
- [x] T002 **Action de l'utilisateur** : mettre à jour le secret de l'intégration continue avec `gh secret set IDENTITY_DENYLIST --repo k1n0b0n/k1n0b0n.github.io < .identity-denylist` ; sans cela, la CI échoue sur « Maxime S. » (à faire avant le déploiement)
- [x] T003 Rédiger `specs/003-prospect-contact/content-draft.md` à partir de `~/Documents/career-ops/cv.md`, des dépôts publics et de `research.md` (D6, D7) : offre, ouverture, modes d'intervention, 3 services, au moins 3 réalisations (besoin, action, résultat ou élément vérifiable, preuve éventuelle, sans client sous confidentialité), phrase de valeur de chaque projet, canevas de message, déroulé en 3 temps, phrase d'identité, compétences du JSON-LD ; ne mettre aucun fait absent du CV ni des dépôts
- [x] T004 **Point de validation utilisateur** : faire valider ou corriger chaque texte de `content-draft.md`, et compléter les résultats ; aucun contenu n'est publié avant l'accord (clarification du 2026-11-29)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: schémas, nom public et contrôle d'identité, requis par toutes les stories

**⚠️ CRITICAL**: aucune user story ne commence avant la fin de cette phase

- [x] T005 [P] Étendre en échec `tests/unit/content-schema.test.ts` pour les champs de `specs/003-prospect-contact/data-model.md` : `Profile.name`, `Profile.identityLine`, `Profile.knowsAbout`, `Profile.links`, `Offer.headline`, `Offer.openness`, `Offer.modes`, `Offer.validUntil`, `Service.title`, `Service.need`, `Service.deliverables`, `Service.order` (3 à 4 entrées), `Achievement.title`, `Achievement.need`, `Achievement.action`, `Achievement.result`, `Achievement.proof`, `Achievement.order` (au moins 3 entrées), `ContactBrief.responseTime`, `ContactBrief.steps`, `ContactBrief.subject`, `ContactBrief.bodyPrompts`, `Project.demoUrl`, `Declaration.ecoIndexUrl` ; l'ouverture est masquée quand `Offer.validUntil` est passée (FR-003)
- [x] T006 Étendre `src/lib/schemas.ts` et `src/content.config.ts` : schémas et collections `offer`, `services`, `achievements`, `contact`, champ `Profile.name` (remplace `pseudonym`), `Profile.identityLine`, `Profile.knowsAbout`, `Profile.links`, `Project.demoUrl`, `Declaration.ecoIndexUrl`, en appliquant les contraintes de `specs/003-prospect-contact/data-model.md` (`Offer.headline`, `Offer.openness`, `Offer.modes`, `Offer.validUntil`, `Service.title`, `Service.need`, `Service.deliverables`, `Service.order`, `Achievement.title`, `Achievement.need`, `Achievement.action`, `Achievement.result`, `Achievement.proof`, `Achievement.order`, `ContactBrief.responseTime`, `ContactBrief.steps`, `ContactBrief.subject`, `ContactBrief.bodyPrompts`) ; faire passer T005 ; créer des entrées YAML valides provisoires pour que le build reste vert (remplacées en T012, T013, T019, T024)
- [x] T007 (après T004 et T006) Renommer `Profile.pseudonym` en `Profile.name` dans `src/content/profile.yaml` (valeur « Maxime S. », `Profile.identityLine` et `Profile.knowsAbout` validés en T004, LinkedIn dans `Profile.links` avec l'adresse fournie par l'utilisateur et l'intitulé « Profil LinkedIn ») et dans `src/components/Hero.astro`, `src/pages/index.astro`, `src/pages/404.astro`, `scripts/make-og-image.mjs`, `tests/unit/content-schema.test.ts`, `tests/e2e/identity.spec.ts`, `tests/e2e/not-found.spec.ts`, `tests/e2e/seo.spec.ts` ; aucune occurrence de « K1n0b0n » ne reste dans le texte affiché (le dépôt GitHub `k1n0b0n` reste) (FR-019)
- [x] T008 [P] Adapter en échec `tests/unit/identity.test.ts` : « Maxime S. » ne déclenche aucun terme ; un terme sensible fictif (nom complet synthétique) déclenche toujours ; les téléphones sont toujours détectés (FR-020, SC-009)
- [x] T009 Adapter `scripts/check-identity.mjs` et `README.md` (section Pseudonymat renommée en Identité) aux règles de FR-020 ; faire passer T008
- [x] T010 [P] Adapter `tests/e2e/career.spec.ts` : le lien LinkedIn est présent et en `https`, les autres liens externes aussi ; supprimer l'interdiction de `linkedin.com`
- [x] T011 Lancer `npm run check` pour confirmer que l'existant passe avec le nom public et les nouveaux schémas

**Checkpoint**: fondations prêtes, les stories peuvent démarrer

---

## Phase 3: User Story 1 - Comprendre en quelques secondes ce qu'on peut confier (Priority: P1) 🎯 MVP

**Goal**: offre en une phrase, ouverture aux missions, modes d'intervention et services visibles, sans le mot « freelance »

**Independent Test**: un relecteur lit l'accueil 10 secondes et dit quels projets il peut proposer, sous quelle forme, dans quelle zone (SC-001)

### Tests for User Story 1

- [x] T012 [P] [US1] Adapter en échec `tests/e2e/identity.spec.ts` : l'offre (`Profile.tagline`), l'ouverture et les modes d'intervention sont visibles sans défilement à 375 px et 1440 px ; la phrase d'identité est dans l'accueil ; le texte visible de la page ne contient pas « freelance » ni « CDI » ; une section `#services` présente de 3 à 4 `[data-testid="service"]` avec titre, besoin et livrables ; un lien `#contact` est présent dans la navigation de l'en-tête à 1440 px (FR-013)

### Implementation for User Story 1

- [x] T013 [P] [US1] Créer `src/content/offer.yaml` conforme à `Offer.headline`, `Offer.openness`, `Offer.modes`, `Offer.validUntil` de `specs/003-prospect-contact/data-model.md`, avec les textes validés en T004 ; ajuster `Profile.tagline` pour l'offre
- [x] T014 [P] [US1] Créer `src/content/services.yaml` (3 à 4 types de projets) conforme à `Service.title`, `Service.need`, `Service.deliverables`, `Service.order` de `specs/003-prospect-contact/data-model.md`, avec les textes validés en T004
- [x] T015 [P] [US1] Créer `src/components/Services.astro` (section `id="services"`, `data-testid="service"`, besoin résolu en tête, livrables en texte courant, sans cartes ni pilules)
- [x] T016 [US1] Modifier `src/components/Hero.astro` : offre et ouverture (`Offer.openness` masquée si `Offer.validUntil` est passée au build), modes d'intervention dans le cartouche, phrase d'identité (`Profile.identityLine`) en petit sous le titre, sans dépasser le premier écran à 375 px (`tests/e2e/identity.spec.ts`)
- [x] T017 [US1] Modifier `src/components/SiteHeader.astro` (navigation Services, Réalisations, Expertise, Parcours, Projets, lien Contact, bouton « Me contacter ») et `src/pages/index.astro` (ordre et `id` de `contracts/ui-contract.md`, collections `offer` et `services`) ; faire passer T012

**Checkpoint**: US1 livrable seule (MVP)

---

## Phase 4: User Story 2 - Écrire en deux gestes, avec le bon contexte (Priority: P1)

**Goal**: message pré-rempli, délai, déroulé et LinkedIn, sans formulaire ni service tiers

**Independent Test**: depuis l'accueil, un message adressé s'ouvre en au plus 2 interactions, avec objet et canevas (SC-002)

### Tests for User Story 2

- [x] T018 [P] [US2] Étendre en échec `tests/unit/contact.test.ts` : `buildMailto` avec objet et corps encodés (accents, retours à la ligne), corps construit depuis `ContactBrief.bodyPrompts` et `ContactBrief.subject` d'au plus 600 caractères, même adresse pour tous les boutons, adresse non renseignée → message d'indisponibilité et aucun lien cassé
- [x] T019 [P] [US2] Adapter `tests/e2e/contact.spec.ts` en échec : bouton principal « Proposer une mission » dans l'accueil et la clôture, « Me contacter » dans l'en-tête, tous vers la même adresse avec objet et corps ; la section `#contact` affiche le délai, trois étapes, l'adresse en clair et le lien « Profil LinkedIn » ; fonctionnement sans JavaScript

### Implementation for User Story 2

- [x] T020 [P] [US2] Créer `src/content/contact.yaml` conforme à `ContactBrief.responseTime`, `ContactBrief.steps` (`Step.title`, `Step.text`), `ContactBrief.subject`, `ContactBrief.bodyPrompts` de `specs/003-prospect-contact/data-model.md`, avec les textes validés en T004 (délai « Sous 48 heures ouvrées »)
- [x] T021 [US2] Étendre `src/lib/contact.ts` : `buildMailto(email, subject, body)` et construction du corps depuis `ContactBrief.bodyPrompts` ; faire passer T018
- [x] T022 [US2] Modifier `src/components/ContactButton.astro`, `src/components/ContactSection.astro` et `src/components/Links.astro` : intitulés d'action de FR-021, délai, déroulé en 3 temps, adresse en clair, LinkedIn dans le contact et le pied de page (lien en `https`, intitulé explicite) ; faire passer T019

**Checkpoint**: US1 et US2 couvrent l'objectif principal

---

## Phase 5: User Story 3 - Se convaincre par des preuves concrètes (Priority: P2)

**Goal**: réalisations en besoin, action, résultat ; phrases de valeur distinctes ; aucune donnée inventée

**Independent Test**: un relecteur retrouve besoin, action et résultat de trois réalisations en moins de 30 secondes (SC-003)

### Tests for User Story 3

- [x] T023 [P] [US3] Adapter `tests/e2e/career.spec.ts` en échec : au moins 3 `[data-testid="achievement"]` dans `#realisations`, chacun avec besoin, action et résultat non vides ; aucune réalisation ne contient un nom de la liste des clients sous confidentialité (liste locale, non versionnée) ; les phrases de valeur des projets et des contributions sont toutes différentes

### Implementation for User Story 3

- [x] T024 [P] [US3] Créer `src/content/achievements.yaml` (au moins 3 réalisations) conforme à `Achievement.title`, `Achievement.need`, `Achievement.action`, `Achievement.result`, `Achievement.proof`, `Achievement.order` de `specs/003-prospect-contact/data-model.md`, avec les textes validés en T004
- [x] T025 [P] [US3] Créer `src/components/Achievements.astro` (section `id="realisations"`, `data-testid="achievement"`, lien de preuve explicite quand il existe)
- [x] T026 [P] [US3] Mettre à jour `src/content/open-source.yaml` : phrase de valeur propre à chaque entrée (`Project.contribution`), `Project.demoUrl` quand il existe, textes validés en T004
- [x] T027 [US3] Modifier `src/components/Projects.astro` et `src/components/OpenSource.astro` (lien de démonstration quand `Project.demoUrl` existe, intitulés de liens distincts) et brancher `Achievements` dans `src/pages/index.astro` ; faire passer T023

**Checkpoint**: US1 à US3 fonctionnelles

---

## Phase 6: User Story 4 - Être trouvé et bien présenté quand on partage le lien (Priority: P3)

**Goal**: métadonnées, données structurées, `llms.txt`, robots d'assistants, favicon, balises de partage

**Independent Test**: contrôle automatisé du titre, de la description et des fichiers ; aperçu de partage complet ; aucune requête en échec (SC-005)

### Tests for User Story 4

- [x] T028 [P] [US4] Écrire en échec `tests/unit/seo.test.ts` et `tests/unit/llms.test.ts` : titre ≤ 70 caractères, description de 120 à 160, JSON-LD (`Person` avec `@id`, `knowsAbout`, `homeLocation`, `alumniOf`, `sameAs` ; `ProfilePage` ; `WebSite`), `llms.txt` construit depuis le contenu, aucune occurrence du nom de famille complet ni de « freelance » (`research.md` D5, D6) ; le titre contient « Bordeaux » et au moins une technologie de `Profile.knowsAbout`
- [x] T029 [P] [US4] Adapter `tests/e2e/seo.spec.ts` en échec : `title` et `description` conformes, JSON-LD valide et cohérent avec le texte visible, `<link rel="icon">` servi (aucune requête 404), `theme-color` clair et sombre, `color-scheme`, `og:site_name`, `og:image:alt`, `twitter:image:alt`, page 404 sans `canonical`, `/llms.txt` et `/robots.txt` répondent (robots d'assistants en `Allow`), plan du site avec `lastmod`

### Implementation for User Story 4

- [x] T030 [P] [US4] Créer `src/lib/seo.ts` (titre, description, JSON-LD depuis `Profile.name`, `Profile.title`, `Profile.location`, `Profile.knowsAbout`, `Profile.links`, `Offer.headline`) ; faire passer `tests/unit/seo.test.ts`
- [x] T031 [P] [US4] Créer `src/lib/llms.ts` et `src/pages/llms.txt.ts` (nom public, phrase d'identité, offre, services, réalisations, liens, contact) ; faire passer `tests/unit/llms.test.ts`
- [x] T032 [P] [US4] Mettre à jour `src/pages/robots.txt.ts` : blocs explicites GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, Claude-SearchBot, PerplexityBot, Google-Extended en `Allow`, `User-agent: *` conservé, lien du plan du site
- [x] T033 [P] [US4] Créer `public/favicon.svg` (tuile de `src/lib/motif.ts`, graine 20261128, deux tons, lisible en thèmes clair et sombre, sans couleur écrite en dur hors des deux valeurs du SVG documentées)
- [x] T034 [US4] Modifier `src/layouts/BaseLayout.astro` : `<link rel="icon">`, `theme-color` clair et sombre, `color-scheme`, `og:site_name`, `og:image:alt`, `twitter:image:alt`, pas de `canonical` quand `noindex` ; brancher `seo.ts` dans `src/pages/index.astro`
- [x] T035 [P] [US4] Configurer `lastmod` du plan du site dans `astro.config.mjs` (date de build) ; régénérer `public/og-image.png` avec `scripts/make-og-image.mjs` (nom public et offre)
- [x] T036 [US4] Lancer `tests/e2e/seo.spec.ts`, `npm run check` et `npm run lhci` ; corriger les écarts ; vérifier que `check-budget` compte 5 requêtes au plus

**Checkpoint**: US1 à US4 fonctionnelles

---

## Phase 7: User Story 5 - Une déclaration d'accessibilité crédible (Priority: P3)

**Goal**: déclaration issue de la revue manuelle, sans formule provisoire, avec lien vers la mesure EcoIndex

**Independent Test**: la déclaration indique des états réels, la date de la revue, les limites constatées et un lien EcoIndex (SC-006)

### Tests for User Story 5

- [x] T037 [P] [US5] Adapter `tests/e2e/declaration.spec.ts` en échec : aucune formule provisoire (« en cours », « à effectuer »), lien `https` vers la mesure EcoIndex quand `Declaration.ecoIndexUrl` existe

### Implementation for User Story 5

- [x] T038 [P] [US5] Afficher le lien de `Declaration.ecoIndexUrl` dans `src/components/AccessibilityStatement.astro`, intitulé explicite
- [ ] T039 [US5] **Dépend de la revue manuelle de l'utilisateur (spec 002, T044)** : remplacer les valeurs provisoires de `src/content/declaration.yaml` (états réels, date, méthode, limites, `Declaration.ecoIndexUrl` = l'adresse de la mesure fournie par l'utilisateur) conformes à `Declaration.rgaaStatus`, `Declaration.rgesnStatus`, `Declaration.evaluatedOn`, `Declaration.method`, `Declaration.limits`, `Declaration.ecoIndex`, `Declaration.ecoIndexUrl` ; faire passer T037

**Checkpoint**: les 5 stories sont fonctionnelles

---

## Phase 8: Polish & Cross-Cutting Concerns

- [x] T040 [P] Mettre à jour `README.md` : identité publique, contact guidé, SEO et fichiers générés (`llms.txt`, robots), variables et secret d'identité (principe VIII, FR-018) ; ajouter une note dans `specs/001-homepage-pro/` et `specs/002-site-redesign/` indiquant que le pseudonyme a été remplacé par la spec 003
- [x] T041 [P] Étendre `tests/e2e/accessibility.spec.ts` aux nouvelles sections (axe en deux thèmes, tabulation, intitulés de liens uniques par destination, 320 px et textes longs)
- [x] T042 Lancer `npm run check` puis `npm run lhci` : Lighthouse ≥ 95, ≤ 150 Ko, ≤ 10 requêtes, 0 tiers (SC-007)
- [x] T043 Relire la page avec `/unslop` : aucun signe de « slop » dans les nouvelles sections ; consigner les écarts assumés dans `specs/003-prospect-contact/quickstart.md`
- [ ] T044 Exécuter les scénarios de `specs/003-prospect-contact/quickstart.md` et cocher chaque résultat
- [ ] T045 Après déploiement : vérifier l'aperçu de partage (LinkedIn, messagerie), `/llms.txt`, `/robots.txt`, l'absence de requête 404, l'EcoIndex ; consigner la décision sur le mot « freelance » dans `specs/003-prospect-contact/research.md` (D6)
- [ ] T046 Avis (SC-001, SC-003, SC-008) : faute de relecteurs, lancer 5 agents de relecture critique (offre, contact, preuves, SEO, accessibilité) sur la version déployée ; consigner les résultats et les décisions dans `specs/003-prospect-contact/quickstart.md`, en précisant que c'est un substitut aux relecteurs humains (SC-008)

---

## Phase 9: Revue de l'auteur (2026-11-29)

**Purpose**: retours après relecture du site local ; voir « Révision après revue » dans `spec.md`

- [x] T047 Remplacer le titre de page, le `<h1>`, l'accroche, l'ouverture et le bouton (« Contactez-moi »), supprimer le tableau de synthèse de `src/components/Hero.astro`, passer `Profile.tagline` à 400 caractères et supprimer `Profile.remoteNote` (`src/lib/schemas.ts`, `src/content/profile.yaml`, `src/lib/seo.ts`)
- [x] T048 Renommer les encarts, les sections et les principes ; ajouter le service « Conception responsable » (`src/content/{highlights,principles,services}.yaml`) ; réécrire parcours et projets à la première personne
- [x] T049 Refaire `Achievement` (`client`, `start`, `end`, `technologies`, `result` optionnel), écrire 12 réalisations nommées et datées depuis le CV, ajouter les vignettes générées (`src/lib/motif.ts`, `src/components/Achievements.astro`)
- [x] T050 Regrouper projets personnels et open source en une section avec captures WebP (`Project.image`, `public/images/`), garder ajat-mairie et les-profondeurs, retirer balise et maillon
- [x] T051 Supprimer la section Formation (le diplôme reste dans l'accroche et le JSON-LD)
- [x] T052 Transformer le contact en appel à l'action (`ContactBrief.headline`, `ContactBrief.pitch`, `src/components/ContactCta.astro`) et ajouter la section « Contacts » (`src/components/Contacts.astro`)
- [x] T053 Pied de page (`SiteFooter`, `SocialLinks`, `Icon`) : icônes GitHub et LinkedIn, liens Accessibilité et Écoconception ; déclarations dans `/accessibilite/` et `/ecoconception/`
- [x] T054 Adapter les tests (unitaires et E2E) et ajouter la passe RGAA et RGESN : axe sur les 3 pages en 2 thèmes, focus sur le bandeau d'accent (contour `accent-texte`), repères nommés, images, sitemap ; `npm run check` et `npm run lhci` verts

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1** : T001 puis T003 → T004 ; T002 est à la charge de l'utilisateur et doit précéder le déploiement ; **T004 bloque les tâches de contenu** (T007 aussi après T006, T013, T014, T020, T024, T026)
- **Foundational (Phase 2)** : après T001 ; bloque toutes les stories
- **US1 (P1)**, **US2 (P1)**, **US3 (P2)**, **US4 (P3)**, **US5 (P3)** : après Foundational ; US5 (T039) dépend de la revue manuelle de la spec 002 (T044 de la spec 002)
- **Polish (Phase 8)** : après les stories à livrer ; T045 et T046 après déploiement

### User Story Dependencies

- **US1** : indépendante après Foundational (modifie `Hero.astro`, `SiteHeader.astro`, `index.astro`)
- **US2** : modifie `ContactSection.astro` et `Links.astro`, indépendante d'US1 sauf pour `index.astro`
- **US3** : T027 modifie `index.astro` après T017
- **US4** : T034 modifie `index.astro` après T027 ; `seo.ts` et `llms.ts` lisent les collections des stories 1 à 3
- Les tâches qui touchent `src/pages/index.astro` (T007, T017, T027, T034) sont **séquentielles**

### Within Each User Story

- Tests écrits et en échec avant l'implémentation
- Contenu (YAML) et schémas avant composants, composants avant intégration dans `index.astro`

### Parallel Opportunities

- Phase 2 : T005, T008, T010 ensemble
- US1 : T012, T013, T014, T015 ensemble
- US2 : T018, T019, T020 ensemble
- US3 : T023, T024, T025, T026 ensemble
- US4 : T028 à T033 touchent des fichiers distincts
- Polish : T040, T041

---

## Parallel Example: User Story 4

```text
T030 src/lib/seo.ts
T031 src/lib/llms.ts + src/pages/llms.txt.ts
T032 src/pages/robots.txt.ts
T033 public/favicon.svg
T035 astro.config.mjs + public/og-image.png
```

---

## Implementation Strategy

### MVP First (US1 + US2)

1. Phase 1 : textes **validés** (T003, T004)
2. Phase 2 : fondations et identité
3. Phase 3 (US1) puis Phase 4 (US2)
4. **STOP et valider** : offre claire et contact guidé, sur mobile et ordinateur
5. Puis US3, US4, US5 et Polish

### Incremental Delivery

1. Textes validés → identité et schémas
2. US1 : offre et services
3. US2 : contact guidé et LinkedIn
4. US3 : réalisations et projets
5. US4 : référencement et partage
6. US5 : déclaration finalisée
7. Polish : mesures, revue `/unslop`, documentation, avis par agents

### Notes

- La mise à jour du secret `IDENTITY_DENYLIST` (T002) est à faire avant le premier déploiement, sinon la CI échoue
- Le motif géométrique aléatoire reste une spec séparée, ultérieure
- Valider avec `npm run check` avant chaque commit ; vérifier le diff contre `.identity-denylist`
