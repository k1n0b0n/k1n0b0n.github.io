# Data Model: Refonte visuelle moderne et sobre

Complète [`001-homepage-pro/data-model.md`](../001-homepage-pro/data-model.md). Les entités non
citées ici (Experience, Education, Link, ContactConfig) sont inchangées. Les données restent du
contenu éditorial statique, validé au build.

Correspondance avec `spec.md` : Highlight = Message clé, Principle = Principe de travail,
Project = Projet (contribution open source existante enrichie), Declaration = Déclaration
d'accessibilité et de sobriété.

## Highlight (3 entrées exactement)

| Champ   | Type    | Règle de validation                                  |
| ------- | ------- | ---------------------------------------------------- |
| `title` | texte   | non vide, ≤ 40 caractères                            |
| `text`  | texte   | non vide, ≤ 160 caractères                           |
| `order` | entier  | unique ; la collection contient exactement 3 entrées |

Contenu attendu : l'expérience, la rigueur (clean code et clean architecture), le besoin fonctionnel
et le sur-mesure. Aucun fait absent du CV ni des indications de l'utilisateur.

## Principle (4 entrées exactement)

| Champ   | Type   | Règle de validation                                  |
| ------- | ------ | ---------------------------------------------------- |
| `title` | texte  | non vide, ≤ 50 caractères                            |
| `text`  | texte  | non vide, ≤ 200 caractères                           |
| `order` | entier | unique ; la collection contient exactement 4 entrées |

## Profile (champ ajouté)

| Champ        | Type  | Règle de validation                                                                |
| ------------ | ----- | ---------------------------------------------------------------------------------- |
| `remoteNote` | texte | non vide, ≤ 60 caractères ; affiché avec la localisation, de façon discrète       |
| `since`      | entier | année à 4 chiffres ; début de l'activité professionnelle (cartouche de l'accueil) |

## ExpertiseDomain (contenu ajouté)

Deux domaines s'ajoutent, sans changement de schéma : « DevOps et administration système » et
« Relation utilisateur et UX design », pour faire ressortir la polyvalence (`order` uniques).

## Project (OpenSourceContribution étendue)

Les champs existants (`project`, `description`, `contribution`, `url`) sont conservés.

| Champ          | Type                       | Règle de validation                                                 |
| -------------- | -------------------------- | ------------------------------------------------------------------- |
| `kind`         | `personal` ou `contribution` | obligatoire ; sépare projets personnels et contributions à des tiers |
| `technologies` | liste de textes            | optionnelle, sans doublon, au plus 6 éléments                       |

Les projets `personal` alimentent la section « Projets » ; les `contribution` la section
« Contributions ». `url` reste une URL `https` ne révélant pas l'identité réelle.

## Declaration (1 entrée)

| Champ         | Type                                | Règle de validation                                   |
| ------------- | ----------------------------------- | ----------------------------------------------------- |
| `rgaaStatus`  | `total`, `partial` ou `none`        | obligatoire ; état déclaré de conformité au RGAA      |
| `rgesnStatus` | `total`, `partial` ou `none`        | obligatoire ; état déclaré de conformité au RGESN     |
| `evaluatedOn` | date `AAAA-MM-JJ`                   | valide, non postérieure à la date de build            |
| `method`      | texte                               | non vide (auto-évaluation, outils utilisés)           |
| `limits`      | liste de textes                     | optionnelle ; limites connues, chacune non vide       |
| `ecoIndex`    | lettre `A` à `G`                    | optionnelle ; renseignée après la mesure en ligne     |

Le moyen de signaler un défaut est l'adresse de `ContactConfig.email` ; les voies de recours sont un
lien `https` vers le Défenseur des droits, défini dans le composant. Aucune donnée personnelle.

## Relations

Aucune relation entre entités : chaque collection alimente une section indépendante.
