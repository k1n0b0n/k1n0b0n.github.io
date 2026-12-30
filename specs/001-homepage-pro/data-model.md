# Data Model: Page d'accueil professionnelle

Correspondance avec `spec.md` (Key Entities) : Profile = Profil, ExpertiseDomain = Domaine d'expertise, Experience = Expérience, Education = Formation, OpenSourceContribution = Contribution open source, ContactConfig = Configuration de contact.

Les données sont du contenu éditorial statique, validé au build. Aucune base de données, aucun état
de session, aucune transition d'état.

## Profile (une seule entrée)

| Champ | Type | Règle de validation |
|-------|------|---------------------|
| `pseudonym` | texte | non vide ; « K1n0b0n » ; ne doit contenir aucun terme interdit |
| `title` | texte | non vide ; titre professionnel affiché |
| `location` | texte | non vide |
| `tagline` | texte | non vide, ≤ 200 caractères |
| `summary` | liste de textes | 1 à 3 paragraphes courts ; retiré le 2026-12-30, plus affiché depuis la spec 002 |
| `links` | liste de `Link` | au moins un lien ; URL en `https://` ; aucun lien ne doit révéler l'identité réelle |

**Link** : `label` (texte non vide), `url` (URL `https`). Le téléphone et le nom réel n'existent pas
dans ce modèle (FR-013, FR-017).

L'adresse e-mail n'est pas dans le contenu : elle vient de `PUBLIC_CONTACT_EMAIL` (voir ci-dessous).

## ExpertiseDomain

| Champ | Type | Règle |
|-------|------|-------|
| `name` | texte | non vide, unique |
| `skills` | liste de textes | au moins 1 élément, sans doublon |
| `order` | entier | unique, détermine l'ordre d'affichage |

## Experience

| Champ | Type | Règle |
|-------|------|-------|
| `role` | texte | non vide |
| `organization` | texte | non vide |
| `start` | mois `AAAA-MM` | valide |
| `end` | mois `AAAA-MM` ou absent | si présent, ≥ `start` ; absent = poste en cours |
| `summary` | texte | non vide, ≤ 280 caractères |
| `technologies` | liste de textes | optionnelle |

Tri d'affichage : par `start` décroissant. Sélection éditoriale (pas le CV complet). Employeurs,
villes et périodes restent nommés ; ils ne doivent contenir aucun terme interdit.

## Education

| Champ | Type | Règle |
|-------|------|-------|
| `degree` | texte | non vide |
| `institution` | texte | non vide |
| `startYear` | entier | 4 chiffres |
| `endYear` | entier | ≥ `startYear` |

## OpenSourceContribution

| Champ | Type | Règle |
|-------|------|-------|
| `project` | texte | non vide |
| `description` | texte | non vide |
| `contribution` | texte | non vide |
| `url` | URL `https` | valide |

## ContactConfig (environnement)

| Champ | Source | Règle |
|-------|--------|-------|
| `email` | `PUBLIC_CONTACT_EMAIL` | adresse valide ; sans terme interdit ; obligatoire au build de production ; en développement, absence tolérée avec libellé provisoire |
| `siteUrl` | `SITE_URL` | URL `https` du site ; obligatoire en production ; sert aux canoniques, sitemap et aperçus |

Le lien est construit par `lib/contact.ts` : `mailto:<email>?subject=<sujet encodé>`.

## Relations

Aucune relation entre entités : chaque collection alimente une section indépendante de la page.
