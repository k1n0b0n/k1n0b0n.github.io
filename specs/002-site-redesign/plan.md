# Implementation Plan: Refonte visuelle moderne et sobre

**Branch**: `002-site-redesign` | **Date**: 2026-11-28 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/002-site-redesign/spec.md`

## Summary

Refonte visuelle de la page d'accueil existante (Astro statique, 0 JavaScript client) : grand titre
typographique, trois messages clés, motif géométrique **statique** généré au build, en-tête fixe avec
contact permanent, expertise mettant en avant la polyvalence, section « manière de travailler »,
chronologie du parcours, projets personnels mis en valeur, déclaration d'accessibilité et de
sobriété dans le pied de page. Thèmes clair et sombre de même soin, pilotés par `prefers-color-scheme`.

Le travail suit un processus de design en trois temps, qui impose les skills demandés :

1. **Direction** : audit de la page actuelle avec `/unslop`, puis définition d'une direction (caractère,
   palette, typographie, détail signature) avec le skill de design frontend (voir « Skills de design »).
   Résultat : `design-direction.md`, validé par l'utilisateur avant l'implémentation.
2. **Implémentation** : par passes (espacement, couleur, typographie, mise en page, détails, motif,
   mouvement), dans les contraintes RGAA, RGESN et constitution.
3. **Revue** : nouvelle passe `/unslop` sur la page construite, puis contrôles automatisés et revue
   manuelle RGAA et RGESN.

## Skills de design (exigence de l'utilisateur)

| Skill | Rôle dans ce plan | État dans cette session |
| ----- | ----------------- | ----------------------- |
| `/unslop` (plugin `unslop@heydamir`, <https://github.com/heydamir/unslop>) | Audit du « slop » (dégradés violets, halos, emoji, copie criarde, espacements irréguliers), direction, passes de correction, revue finale | Installé sur ce poste (`installed_plugins.json`) mais **absent de la liste des skills de cette session** : lancer `/reload-plugins` ou rouvrir Claude Code avant l'implémentation |
| `/design` | Interprété comme le skill **`frontend-design:frontend-design`** (plugin `frontend-design@claude-plugins-official`) : direction visuelle intentionnelle, typographie, choix non génériques | Disponible. **Aucun skill nommé `design` n'existe** sur ce poste : à confirmer par l'utilisateur |

Garde-fous, qui priment sur les suggestions des skills :

- Les exigences de la spec (RGAA, RGESN, constitution, pseudonymat, budget de 150 Ko) l'emportent
  toujours sur une recommandation de design.
- **Pas de génération d'image** (service payant, poids, RGESN) et **pas de vidéo « story »** : le motif
  est un SVG généré au build, sans service externe.
- Aucune installation de dépendance supplémentaire pour les skills (Playwright est déjà présent).
- Les skills peuvent proposer des changements de texte ; ceux-ci sont validés par l'utilisateur et
  ne rajoutent aucune affirmation au-delà du CV et de ses indications.
- Les skills proposent une direction **avant** de modifier du code : cette étape est conservée comme
  point de validation.
- Mention de licence : le skill est sous CC BY 4.0 ; il n'est pas redistribué dans ce dépôt, donc
  aucune attribution n'est requise ici.

## Technical Context

**Language/Version**: TypeScript 6 en `strict`, Node.js ≥ 22 (inchangé)

**Primary Dependencies**: Astro 7, `@astrojs/sitemap`, police variable auto-hébergée existante ; une
seconde police auto-hébergée seulement si la direction de design le justifie (voir budget). Aucune
nouvelle dépendance d'exécution : le motif est généré par un petit module TypeScript au build.

**Storage**: fichiers YAML validés par Zod (inchangé), avec 3 nouvelles collections

**Testing**: Vitest (schémas, générateur de motif, budget), Playwright + axe (E2E, accessibilité),
Lighthouse CI, nouveau script `check-budget` (poids et requêtes)

**Target Platform**: navigateurs modernes ; dégradation propre sur navigateur ancien (pas
d'animation liée au défilement, mise en page sans grille avancée) ; GitHub Pages

**Project Type**: site web statique mono-projet (inchangé)

**Performance Goals**: Lighthouse ≥ 95 (mobile et bureau), LCP < 1,5 s, CLS = 0, TBT < 200 ms

**Constraints**: 0 JavaScript client ; transfert initial ≤ 150 Ko, ≤ 10 requêtes, aucune vers un tiers ;
thème système uniquement ; RGAA niveau AA ; RGESN ; EcoIndex classe A ; aucun cookie

**Scale/Scope**: 1 page d'accueil et 1 page 404 ; environ 9 sections ; 3 collections ajoutées

Répartition du budget de 150 Ko (cible, à confirmer par `check-budget`) : HTML ≤ 20 Ko, CSS ≤ 25 Ko,
polices ≤ 90 Ko, motif SVG ≤ 15 Ko.

## Constitution Check

_GATE: Must pass before Phase 0 research. Re-check after Phase 1 design._

| Principe | Verdict | Justification |
| -------- | ------- | ------------- |
| I. Simplicité (YAGNI) | Pass | Rendu statique, **aucun JavaScript ajouté** : en-tête fixe, révélation au défilement et motif sont en HTML, CSS et SVG ; le motif dynamique est reporté à la spec 003 |
| II. Performance | Pass | Budgets explicites (150 Ko, 10 requêtes) vérifiés par `check-budget` ; Lighthouse et LCP en gate ; une seule précharge de police |
| III. Accessibilité | Pass | RGAA AA (FR-017) : contrastes pour les deux thèmes, focus non masqué (`scroll-padding`), contraste forcé, mouvement réduit ; axe + revue manuelle |
| IV. Typage et qualité | Pass | Nouvelles collections validées par Zod ; générateur de motif typé et testé |
| V. SEO | Pass | Métadonnées, JSON-LD, sitemap inchangés ; titres hiérarchisés |
| VI. Sécurité et RGPD | Pass | Aucun cookie, aucun tiers, aucun formulaire ; `mailto:` conservé ; pseudonymat vérifié par `check-identity` |
| VII. Design system | Pass | Tokens CSS étendus (deux thèmes), mobile-first, `prefers-color-scheme` et `prefers-reduced-motion` |
| VIII. Documentation | Pass | README, quickstart et déclaration d'accessibilité mis à jour dans la même PR |

Aucune violation : la section Complexity Tracking reste vide.

**Re-check après Phase 1** : toujours conforme. Le choix d'un motif **généré au build** (au lieu d'un
script client) évite la dérogation au principe I, qui est repoussée à la spec 003.

Suggestion (hors plan) : le RGAA et le RGESN valent pour tout le site ; un amendement MINOR de la
constitution les rendrait permanents.

## Project Structure

### Documentation (this feature)

```text
specs/002-site-redesign/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── ui-contract.md        # structure de page, tokens, budgets (contrat d'interface visuelle)
├── design-direction.md       # produit à l'implémentation par /unslop + frontend-design, validé par l'utilisateur
└── tasks.md                  # créé par /speckit-tasks
```

### Source Code (repository root)

```text
src/
├── content/
│   ├── highlights.yaml       # 3 messages clés (nouveau)
│   ├── principles.yaml       # 4 principes de travail (nouveau)
│   ├── declaration.yaml      # déclaration d'accessibilité et de sobriété (nouveau)
│   ├── expertise.yaml        # + domaines DevOps/systèmes et relation utilisateur/UX
│   ├── open-source.yaml      # + kind (personnel / contribution) et technologies
│   └── profile.yaml          # + mention full remote
├── content.config.ts         # + collections highlights, principles, declaration
├── lib/
│   ├── schemas.ts            # + schémas Highlight, Principle, Declaration ; Project étendu
│   ├── motif.ts              # générateur de motif seedé (pavage de Truchet), pur et testé
│   └── …                     # existant inchangé
├── components/
│   ├── SiteHeader.astro      # en-tête fixe : marque, navigation, contact
│   ├── HeroMotif.astro       # SVG du motif, aria-hidden, emplacement remplaçable
│   ├── Highlights.astro      # trois messages clés
│   ├── Principles.astro      # manière de travailler
│   ├── Projects.astro        # projets personnels en cartes
│   ├── AccessibilityStatement.astro
│   └── …                     # Hero, Expertise, Experiences, OpenSource, Education, Contact* refondus
├── layouts/BaseLayout.astro
├── pages/index.astro, 404.astro
└── styles/
    ├── tokens.css            # deux thèmes, échelles de couleur, typographie, espacements
    ├── global.css            # base, focus, mouvement réduit, contraste forcé, scroll-padding
    └── motion.css            # révélation au défilement, sous @supports et no-preference
scripts/
├── check-contrast.mjs        # étendu aux nouveaux jetons, deux thèmes
├── check-budget.mjs          # poids et requêtes du chargement initial (RGESN)
└── …                         # existant inchangé
tests/
├── unit/motif.test.ts, content-schema.test.ts (étendu), budget.test.ts
└── e2e/                      # identity, contact, career, accessibility, privacy, seo adaptés ; layout.spec.ts nouveau
```

**Structure Decision**: on garde le projet plat existant. Les composants sont refondus et quelques
composants ajoutés, sans changement d'architecture. Les nouveaux contenus vont dans des collections
YAML validées, comme le reste.

## Complexity Tracking

Aucune violation à justifier.
