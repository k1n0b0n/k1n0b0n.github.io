# Implementation Plan: Convertir les visiteurs en demandes de mission

**Branch**: `003-prospect-contact` | **Date**: 2026-11-29 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/003-prospect-contact/spec.md`

## Summary

Orienter le site vers la prise de contact par des clients potentiels, sans rien ajouter côté client :
une offre énoncée dans le premier écran, une section de services par besoin résolu, des réalisations
structurées (besoin, action, résultat), un contact guidé (objet et canevas de message pré-remplis, délai de
réponse sous 48 heures ouvrées, déroulé en trois temps, LinkedIn en canal alternatif), un nom public
« Maxime S. » à la place du pseudonyme, un référencement renforcé (titre, description, JSON-LD, `llms.txt`,
robots d'assistants, favicon, balises de partage) et une déclaration d'accessibilité finalisée.

Tout reste statique : contenus YAML validés par Zod, composants Astro, aucun JavaScript, aucune requête
tierce, budget de 150 Ko conservé.

## Technical Context

**Language/Version**: TypeScript 6 en `strict`, Node.js ≥ 22 (inchangé)

**Primary Dependencies**: Astro 7, `@astrojs/sitemap` (option `lastmod`), Geist variable (inchangé). Aucune
nouvelle dépendance.

**Storage**: fichiers YAML validés par Zod : 4 collections ajoutées (`offer`, `services`, `achievements`,
`contact`), `profile` et `openSource` étendus

**Testing**: Vitest (schémas, canevas de message, `llms.txt`, JSON-LD), Playwright + axe (E2E),
Lighthouse CI, `check-budget`, `check-identity` adapté

**Target Platform**: navigateurs modernes, GitHub Pages (inchangé)

**Project Type**: site web statique mono-projet (inchangé)

**Performance Goals**: Lighthouse ≥ 95, LCP < 1,5 s, CLS = 0, TBT < 200 ms (inchangés)

**Constraints**: 0 JavaScript client ; ≤ 150 Ko et ≤ 10 requêtes au chargement initial, aucune requête tierce ;
RGAA AA ; RGESN ; aucun formulaire (principe VI) ; aucune donnée inventée (FR-015) ; nom de famille complet,
téléphone, adresse postale et photo absents (FR-020)

**Scale/Scope**: 1 page d'accueil et 1 page 404 ; 2 sections ajoutées (services, réalisations) ; 2 fichiers
générés (`llms.txt`, `favicon.svg`)

Budget : le chargement initial passe de 4 à 5 requêtes (favicon SVG, < 1 Ko) et reste très en deçà de
150 Ko (39,7 Ko mesurés). `llms.txt` et `robots.txt` ne sont pas chargés par la page.

## Constitution Check

_GATE: Must pass before Phase 0 research. Re-check after Phase 1 design._

| Principe | Verdict | Justification |
| -------- | ------- | ------------- |
| I. Simplicité (YAGNI) | Pass | Aucun JavaScript ni service ; contenus en YAML ; pas de page supplémentaire ni de formulaire |
| II. Performance | Pass | 5 requêtes, ≈ 41 Ko ; `check-budget` et Lighthouse restent des gates |
| III. Accessibilité | Pass | Nouvelles sections étiquetées, intitulés de liens explicites et uniques par destination, axe et revue manuelle |
| IV. Typage et qualité | Pass | Nouvelles collections validées par Zod, canevas de message et `llms.txt` testés |
| V. SEO | Pass | Titre, description, canonical, OG/Twitter, JSON-LD `Person` et `WebSite` conservés ; `ProfilePage` ajouté (précision, pas dérogation) |
| VI. Sécurité et RGPD | Pass | `mailto:` conservé (objet et corps pré-remplis, adresse en clair) ; aucun formulaire, aucun tiers, aucun cookie ; LinkedIn est un simple lien sortant |
| VII. Design system | Pass | Jetons et composants existants réutilisés, deux thèmes, mobile-first |
| VIII. Documentation | Pass | README et documents de spec mis à jour dans la même PR (identité, contact, SEO) |
| IX. Écoconception | Pass | Budget tenu, aucune ressource tierce, déclaration de sobriété mise à jour |

Aucune violation : la section Complexity Tracking reste vide.

**Re-check après Phase 1** : toujours conforme. Le changement d'identité (nom public) n'est pas régi par la
constitution : le pseudonymat était une règle de projet (README, `check-identity`), pas un principe. Il est
mis à jour dans le README et le contrôle d'identité.

## Project Structure

### Documentation (this feature)

```text
specs/003-prospect-contact/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── ui-contract.md        # structure de page, contact, métadonnées, fichiers générés
└── tasks.md                  # créé par /speckit-tasks
```

### Source Code (repository root)

```text
src/
├── content/
│   ├── offer.yaml            # offre en une phrase, ouverture, modes d'intervention (nouveau)
│   ├── services.yaml         # 3 à 4 types de projets (nouveau)
│   ├── achievements.yaml     # réalisations besoin, action, résultat (nouveau)
│   ├── contact.yaml          # délai, déroulé, objet et canevas du message (nouveau)
│   ├── profile.yaml          # name « Maxime S. », phrase d'identité, LinkedIn dans links
│   └── open-source.yaml      # phrase de valeur propre à chaque projet, demoUrl optionnel
├── content.config.ts         # + collections offer, services, achievements, contact
├── lib/
│   ├── schemas.ts            # + Offer, Service, Achievement, ContactBrief ; Profile et Project étendus
│   ├── contact.ts            # buildMailto avec corps ; construction du canevas
│   ├── seo.ts                # titre, description et JSON-LD construits depuis le contenu (nouveau)
│   └── llms.ts               # texte de llms.txt construit depuis le contenu (nouveau)
├── components/
│   ├── Hero.astro            # offre dans le premier écran ; nom public
│   ├── Services.astro        # types de projets par besoin résolu (nouveau)
│   ├── Achievements.astro    # réalisations (nouveau)
│   ├── ContactSection.astro  # délai, déroulé, canevas, LinkedIn
│   ├── SiteHeader.astro      # navigation étendue, bouton « Proposer une mission »
│   ├── Links.astro           # LinkedIn dans les liens du pied de page
│   └── …                     # existant
├── layouts/BaseLayout.astro  # favicon, theme-color, color-scheme, og:site_name, og:image:alt, pas de canonical sur 404
├── pages/
│   ├── index.astro           # ordre des sections du contrat
│   ├── llms.txt.ts           # point d'accès généré (nouveau)
│   └── robots.txt.ts         # règles explicites pour les robots d'assistants
public/
├── favicon.svg               # tuile de la marque (nouveau)
└── og-image.png              # régénérée avec le nom public
scripts/
├── check-identity.mjs        # règles redéfinies (FR-020)
├── make-og-image.mjs         # nom public et accroche
└── check-budget.mjs          # compte le favicon dans les requêtes
tests/
├── unit/                     # schémas, contact, seo, llms, identity adaptés
└── e2e/                      # identity, contact, career, seo, layout, accessibility, declaration adaptés
```

**Structure Decision**: on garde le projet plat existant. Les nouveaux contenus suivent le modèle des
collections YAML déjà en place ; le SEO et `llms.txt` sont dérivés du même contenu pour rester cohérents.

## Complexity Tracking

Aucune violation à justifier.
