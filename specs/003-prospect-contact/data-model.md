# Data Model: Convertir les visiteurs en demandes de mission

Complète [`001-homepage-pro/data-model.md`](../001-homepage-pro/data-model.md) et
[`002-site-redesign/data-model.md`](../002-site-redesign/data-model.md). Les entités non citées ici sont
inchangées. Contenu éditorial statique, validé au build. Aucun fait absent du CV, des dépôts ou des
indications de l'utilisateur ; aucun chiffre ni client inventé.

Correspondance avec `spec.md` : Offre = Offre, Service = Service, Achievement = Réalisation, ContactBrief =
Canal de contact, Profile = Identité publique.

## Profile (champs modifiés et ajoutés)

| Champ          | Type            | Règle de validation                                                          |
| -------------- | --------------- | ---------------------------------------------------------------------------- |
| `name`         | texte           | remplace `pseudonym` ; non vide, ≤ 40 caractères ; valeur « Maxime S. »      |
| `identityLine` | texte           | non vide, ≤ 200 caractères ; phrase d'identité autonome en tête de page      |
| `knowsAbout`   | liste de textes | 3 à 10 éléments sans doublon, chacun non vide ; compétences du JSON-LD       |
| `links`        | liste de Link   | contient GitHub et LinkedIn ; chaque `Link.url` en `https`                   |

`Profile.location`, `Profile.title` et `Profile.since` sont inchangés. `Profile.remoteNote` est supprimé.
`Profile.tagline` (≤ 240 caractères) est la phrase d'accroche de l'accueil (le métier) ; `Profile.story` (≤ 320)
raconte le parcours en texte secondaire.

## Offer (1 entrée)

| Champ        | Type            | Règle de validation                                                         |
| ------------ | --------------- | --------------------------------------------------------------------------- |
| `headline`   | texte           | non vide, ≤ 120 caractères ; offre en une phrase, sans le mot « freelance » |
| `openness`   | texte           | non vide, ≤ 120 caractères ; ouverture à une mission, un échange ou un poste |
| `modes`      | liste de textes | 1 à 3 éléments non vides ; modes d'intervention (à distance, sur site)      |
| `validUntil` | date AAAA-MM-JJ | optionnelle ; si elle est passée au build, `openness` n'est pas affichée    |

## Service (3 à 4 entrées)

| Champ          | Type            | Règle de validation                                           |
| -------------- | --------------- | ------------------------------------------------------------- |
| `title`        | texte           | non vide, ≤ 50 caractères                                     |
| `need`         | texte           | non vide, ≤ 160 caractères ; besoin résolu                    |
| `deliverables` | liste de textes | 1 à 4 éléments non vides, chacun ≤ 60 caractères              |
| `order`        | entier          | unique ; la collection contient de 3 à 4 entrées              |

## Achievement (au moins 3 entrées, 12 publiées)

| Champ          | Type            | Règle de validation                                                           |
| -------------- | --------------- | ----------------------------------------------------------------------------- |
| `title`        | texte           | non vide, ≤ 60 caractères ; nom du projet                                     |
| `client`       | texte           | non vide, ≤ 60 caractères ; client nommé (sous NDA : l'intermédiaire seul)    |
| `location`     | texte           | non vide, ≤ 40 caractères ; ville du client                                   |
| `start`, `end` | mois AAAA-MM    | `start` obligatoire, `end` optionnel et ≥ `start`                             |
| `need`         | texte           | non vide, ≤ 160 caractères                                                    |
| `action`       | texte           | non vide, ≤ 220 caractères                                                    |
| `result`       | texte           | optionnel, ≤ 160 caractères ; résultat ou élément vérifiable fourni ou validé |
| `technologies` | liste de textes | 1 à 6 éléments non vides                                                      |
| `proof`        | Link            | optionnel ; `Link.label` explicite et `Link.url` en `https`                   |
| `order`        | entier          | unique ; la collection contient au moins 3 entrées                            |

Les clients sont nommés (décision de revue du 2026-11-29). Un client final sous accord de confidentialité
reste anonyme : seule l'agence intermédiaire est citée. La vignette est un pavage décoratif dérivé du
titre (aucun fichier d'image).

## ContactBrief (1 entrée)

| Champ          | Type            | Règle de validation                                                           |
| -------------- | --------------- | ----------------------------------------------------------------------------- |
| `headline`     | texte           | non vide, ≤ 80 caractères ; titre de l'appel à l'action                       |
| `pitch`        | texte           | non vide, ≤ 200 caractères ; phrase d'accroche de l'appel à l'action          |
| `responseTime` | texte           | non vide, ≤ 60 caractères ; « Sous 48 heures ouvrées »                        |
| `steps`        | liste de Step   | exactement 3 ; `Step.title` ≤ 40 caractères, `Step.text` ≤ 120 caractères    |
| `subject`      | texte           | non vide, ≤ 80 caractères ; objet du message                                  |
| `bodyPrompts`  | liste de textes | 3 à 6 lignes non vides, chacune ≤ 80 caractères ; canevas du corps du message |

Le corps du message construit à partir de `bodyPrompts` ne dépasse pas 600 caractères avant encodage.

## Project (champ ajouté)

| Champ     | Type | Règle de validation                                        |
| --------- | ---- | ---------------------------------------------------------- |
| `demoUrl` | URL  | optionnelle, en `https` ; renvoie à une démonstration en ligne |
| `image`   | objet | optionnel ; `src` sous `/images/`, `alt` non vide (≤ 160), `width` et `height` entiers positifs |

`Project.contribution` devient une phrase de valeur propre à chaque projet (non vide, distincte des autres).

## Declaration (champ ajouté)

| Champ         | Type | Règle de validation                                                       |
| ------------- | ---- | ------------------------------------------------------------------------- |
| `ecoIndexUrl` | URL  | optionnelle, en `https` ; lien vers la mesure d'écoconception citée       |

## Relations

Aucune relation entre entités : chaque collection alimente une section indépendante. `Profile`, `Offer` et
`ContactBrief` alimentent aussi les métadonnées (`seo.ts`) et `llms.txt` (`llms.ts`).
