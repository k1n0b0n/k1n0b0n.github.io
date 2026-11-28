# Implementation Plan: Page d'accueil professionnelle (Kinobo)

**Branch**: `001-homepage-pro` | **Date**: 2026-11-28 (révisé après clarifications) | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/001-homepage-pro/spec.md`

## Summary

Une page d'accueil statique en français (plus une page 404), publiée sous le pseudonyme « Kinobo »
sur GitHub Pages avec le domaine `kinobo.dev`, qui présente le profil, l'expertise, le parcours et
les contributions open source, avec une action de contact par `mailto:` en haut et en bas
de page. Le nom réel n'apparaît nulle part et un contrôle automatisé le garantit. Approche : site
Astro généré statiquement, zéro JavaScript côté client par défaut, contenu
éditorial dans des fichiers de données validés par des schémas Zod au build, polices auto-hébergées,
CSS à tokens avec thèmes clair/sombre. Les mêmes outils de vérification que `ajat-mairie` sont
repris (Playwright, axe, Lighthouse CI) pour tenir les seuils de la constitution.

## Technical Context

**Language/Version**: TypeScript 5.x en `strict: true`, Node.js ≥ 22 (champ `engines`)

**Primary Dependencies**: Astro (rendu statique), `@astrojs/sitemap`, Zod (schémas de contenu),
`@fontsource/*` (polices auto-hébergées). Versions exactes épinglées à l'implémentation, alignées sur
`ajat-mairie` quand c'est possible.

**Storage**: fichiers de contenu versionnés (YAML) dans le dépôt ; aucune base de données

**Testing**: Vitest (logique et schémas), Playwright + `@axe-core/playwright` (E2E et accessibilité),
Lighthouse CI (seuils ≥ 95 et Core Web Vitals)

**Target Platform**: navigateurs modernes mobile et bureau ; hébergement GitHub Pages (fichiers
statiques, HTTPS, domaine personnalisé `kinobo.dev`)

**Project Type**: site web statique mono-projet

**Performance Goals**: LCP < 1,5 s, CLS = 0, INP < 100 ms, Lighthouse ≥ 95 sur les 4 catégories

**Constraints**: aucun en-tête HTTP ni règle serveur configurable (GitHub Pages) ; nom réel absent
des fichiers publiés et de l'historique git ; 0 JavaScript client pour le contenu éditorial ; 0 cookie ; 0 requête vers un tiers ;
build en échec si l'adresse e-mail est absente en production ; thème clair/sombre et mouvement réduit
natifs

**Scale/Scope**: 1 page d'accueil, 1 page 404, ≈ 6 sections, contenu synthétique issu du CV

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principe | Verdict | Justification |
|----------|---------|---------------|
| I. Simplicité (YAGNI) | Pass | Rendu statique, aucun îlot JS prévu ; pas de formulaire ni de CMS |
| II. Performance | Pass | Polices auto-hébergées subsettées, images AVIF/WebP avec dimensions, Lighthouse CI en gate |
| III. Accessibilité | Pass | HTML sémantique, focus visible, contrastes contrôlés par script, axe en E2E |
| IV. Typage et qualité | Pass | `strict`, schémas Zod pour les données, lint + format avant commit |
| V. SEO | Pass | Métadonnées, canonical, Open Graph, JSON-LD `Person` et `WebSite`, sitemap, robots |
| VI. Sécurité et RGPD | Pass | Pas de secret ni de collecte ; `mailto:` sans serveur ; aucune analytique ; pseudonymat contrôlé par `check-identity` ; les termes interdits restent hors du dépôt |
| VII. Design system | Pass | Tokens CSS, mobile-first, `prefers-color-scheme` et `prefers-reduced-motion` |
| VIII. Documentation | Pass | README complété (lancement, build, tests, variable d'environnement) dans la même PR |

Aucune violation : la section Complexity Tracking reste vide.

**Re-check après Phase 1** : toujours conforme. Le thème sombre est piloté par CSS seul, donc le
sélecteur de thème manuel est écarté et n'ajoute aucun JavaScript (principe I).

## Project Structure

### Documentation (this feature)

```text
specs/001-homepage-pro/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
└── tasks.md             # créé par /speckit-tasks
```

Pas de dossier `contracts/` : le site n'expose aucune interface externe (ni API, ni formulaire). Le
seul contrat est le schéma de contenu, décrit dans `data-model.md`.

### Source Code (repository root)

```text
src/
├── content/
│   ├── profile.yaml          # identité, accroche, liens
│   ├── expertise.yaml        # domaines et compétences
│   ├── experiences.yaml      # expériences sélectionnées
│   ├── education.yaml
│   └── open-source.yaml
├── content.config.ts         # collections + schémas Zod
├── lib/
│   ├── contact.ts            # construction et validation du lien mailto
│   └── site.ts               # URL du site, lecture de la configuration d'environnement
├── components/               # composants Astro statiques, un par section
├── layouts/
│   └── BaseLayout.astro      # métadonnées SEO, JSON-LD, thème
├── pages/
│   ├── index.astro
│   └── 404.astro
└── styles/
    ├── tokens.css            # couleurs, espacements, typographie, thèmes
    └── global.css
public/
├── CNAME                     # kinobo.dev
├── robots.txt
└── og-image.png
.github/
└── workflows/
    └── deploy.yml            # build, checks, déploiement GitHub Pages
scripts/
├── check-contrast.mjs        # contrastes ≥ 4,5:1 clair et sombre
├── check-images.mjs          # width/height, format, lazy
├── check-identity.mjs        # aucune occurrence des termes interdits dans dist/ (et métadonnées d'images)
└── lhci.mjs
.identity-denylist           # ignoré par git : termes interdits, un par ligne (voir research D11)
tests/
├── unit/                     # Vitest : contact.ts, schémas de contenu
└── e2e/                      # Playwright + axe
astro.config.mjs
tsconfig.json                 # étend astro/tsconfigs/strictest
lighthouserc.json
playwright.config.ts
vitest.config.ts
.env.example                  # PUBLIC_CONTACT_EMAIL=
```

**Structure Decision**: projet unique plat. La seule séparation est contenu (`src/content`) et
présentation (`components`, `pages`), afin de mettre à jour le texte sans toucher au balisage. La
configuration reprend celle d'`ajat-mairie` pour réutiliser une chaîne déjà éprouvée.

## Complexity Tracking

Aucune violation à justifier.
