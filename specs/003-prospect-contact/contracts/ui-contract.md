# Contrat d'interface : structure, contact, métadonnées et fichiers générés

Le site n'expose aucune API. Ce document fixe ce que le code et les tests vérifient. Il complète
[`../spec.md`](../spec.md) et le [contrat de la refonte](../../002-site-redesign/contracts/ui-contract.md).

## Structure de la page d'accueil (ordre et ancres)

| Ordre | Zone                                   | `id`           | Dans la navigation |
| ----- | -------------------------------------- | -------------- | ------------------ |
| 1     | En-tête fixe                           | —              | —                  |
| 2     | Accueil (« Je suis Maxime S. »)        | `accueil`      | non                |
| 3     | Ce que je fais (4 services)            | `services`     | oui                |
| 4     | Mes réalisations (clients, dates)      | `realisations` | oui                |
| 5     | Mes compétences                        | `expertise`    | oui                |
| 6     | Ma méthode de travail                  | `methode`      | non                |
| 7     | Mon parcours                           | `parcours`     | oui                |
| 8     | Projets et open source (une section)   | `projets`      | oui                |
| 9     | Appel à l'action (bandeau d'accent)    | `contact`      | oui                |
| 10    | Contacts (e-mail, LinkedIn, GitHub)    | `coordonnees`  | non                |
| 11    | Pied de page                           | —              | —                  |

Pages séparées : `/accessibilite/` (déclaration RGAA) et `/ecoconception/` (déclaration RGESN), liées
depuis le pied de page, indexables, avec leur propre `<h1>`. La section « Formation » est supprimée
(le diplôme reste dans l'accroche et dans les données structurées).

Un seul `<h1>` : le nom public. Chaque section est nommée par son titre (`aria-labelledby`).

## Accueil

- `<h1>` : « Je suis Maxime S. ». L'accroche (`Profile.tagline`) raconte le métier, la formation et le
  parcours ; l'ouverture (`Offer.openness`) propose une mission, un échange ou un poste ; le bouton est
  « Contactez-moi ». Aucun tableau de synthèse. Le mot « freelance » n'apparaît pas dans le texte visible.
- Trois messages clés sous l'accroche (`highlights`).

## Contact

- Tous les liens `mailto:` ont la même adresse ; l'objet et le corps viennent de `ContactBrief`. Le bouton
  s'intitule « Contactez-moi » partout (en-tête, accueil, appel à l'action).
- L'appel à l'action (`#contact`) est un bandeau plein d'accent : titre (`ContactBrief.headline`), phrase
  (`ContactBrief.pitch`), bouton agrandi, délai de réponse, modes d'intervention et déroulé en 3 temps. Le
  contour de focus y utilise la couleur de texte sur accent.
- La section « Contacts » (`#coordonnees`) affiche l'adresse en clair, puis LinkedIn et GitHub avec icône et
  intitulé ; le pied de page répète ces deux liens en icônes seules (nom accessible conservé, cible ≥ 44 px).
- Aucun formulaire. Le corps encodé du message ne dépasse pas 600 caractères en clair.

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
