# Contrat d'interface : structure, contact, métadonnées et fichiers générés

Le site n'expose aucune API. Ce document fixe ce que le code et les tests vérifient. Il complète
[`../spec.md`](../spec.md) et le [contrat de la refonte](../../002-site-redesign/contracts/ui-contract.md).

## Structure de la page d'accueil (ordre et ancres)

| Ordre | Zone                       | `id`            | Dans la navigation |
| ----- | -------------------------- | --------------- | ------------------ |
| 1     | En-tête fixe               | —               | —                  |
| 2     | Accueil (offre)            | `accueil`       | non                |
| 3     | Services                   | `services`      | oui                |
| 4     | Réalisations               | `realisations`  | oui                |
| 5     | Expertise                  | `expertise`     | oui                |
| 6     | Manière de travailler      | `methode`       | non                |
| 7     | Parcours                   | `parcours`      | oui                |
| 8     | Projets personnels         | `projets`       | oui                |
| 9     | Contributions open source  | `contributions` | non                |
| 10    | Formation                  | `formation`     | non                |
| 11    | Contact                    | `contact`       | oui (bouton)       |
| 12    | Pied de page, déclaration  | `declaration`   | non                |

Un seul `<h1>` : le nom public. Chaque section est nommée par son titre (`aria-labelledby`).

## Accueil

- L'offre (`Profile.tagline` et `Offer.headline`) est lisible sans défilement, avec l'ouverture
  (`Offer.openness`) et les modes d'intervention. Le mot « freelance » n'apparaît pas dans le texte visible.
- Le bouton principal propose une mission ; le cartouche garde discipline, lieu et ancienneté.

## Contact

- Tous les liens `mailto:` ont la même adresse ; l'objet et le corps viennent de `ContactBrief`.
- Le bouton principal de l'accueil et de la clôture : « Proposer une mission » ; celui de l'en-tête :
  « Me contacter » (même destination, intitulés distincts selon le contexte).
- La section de contact affiche le délai, le déroulé en 3 temps, l'adresse en clair et le lien LinkedIn
  (intitulé « Profil LinkedIn ») ; aucun formulaire.
- Le corps encodé du message ne dépasse pas 600 caractères en clair ; accents et retours à la ligne corrects.

## Métadonnées (page d'accueil)

| Élément                      | Règle                                                                                    |
| ---------------------------- | ---------------------------------------------------------------------------------------- |
| `<title>`                    | ≤ 70 caractères ; nom public, métier, lieu, technologies principales                    |
| `<meta name="description">`  | 120 à 160 caractères ; métier, lieu ou distance, technologies, ancienneté                |
| `<h1>`                       | nom public ; le métier figure dans le texte immédiatement associé                        |
| JSON-LD                      | `Person` (`@id`, `name`, `jobTitle`, `knowsAbout`, `homeLocation`, `alumniOf`, `sameAs`), `ProfilePage` (`mainEntity` = `@id`), `WebSite` |
| Partage                      | `og:*` et `twitter:*` complets, dont `og:site_name`, `og:image:alt`, `twitter:image:alt`  |
| Interface                    | `<link rel="icon">` (SVG), `theme-color` clair et sombre, `color-scheme`                 |
| Page 404                     | `noindex`, aucun `canonical`                                                             |

Aucune donnée du JSON-LD ne contredit le contenu visible ; aucun nom de famille complet, téléphone, adresse
postale ni surnom lié au domaine de messagerie.

## Fichiers générés

| Fichier               | Contenu                                                                               |
| --------------------- | ------------------------------------------------------------------------------------- |
| `/llms.txt`           | texte brut : nom public, phrase d'identité, offre, services, réalisations, liens, contact |
| `/robots.txt`         | `User-agent: *` en `Allow`, blocs explicites pour les robots d'assistants, lien du plan du site |
| `/sitemap-0.xml`      | URL de la page d'accueil avec `lastmod`                                               |
| `/favicon.svg`        | tuile de la marque, lisible en thèmes clair et sombre                                 |

## Budgets (inchangés)

Chargement initial de `/` : ≤ 150 Ko, ≤ 10 requêtes (5 attendues), 0 requête tierce, 0 JavaScript ;
Lighthouse ≥ 95 ; `check-budget`, `check-contrast`, `check-identity` passent.
