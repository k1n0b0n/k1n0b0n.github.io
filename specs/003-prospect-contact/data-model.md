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

`Profile.location`, `Profile.title`, `Profile.tagline` (≤ 200), `Profile.remoteNote` et `Profile.since` sont
inchangés. `Profile.tagline` devient la phrase d'offre de l'accueil.

## Offer (1 entrée)

| Champ        | Type            | Règle de validation                                                         |
| ------------ | --------------- | --------------------------------------------------------------------------- |
| `headline`   | texte           | non vide, ≤ 120 caractères ; offre en une phrase, sans le mot « freelance » |
| `openness`   | texte           | non vide, ≤ 80 caractères ; mention d'ouverture aux missions                |
| `modes`      | liste de textes | 1 à 3 éléments non vides ; modes d'intervention (à distance, sur site)      |
| `validUntil` | date AAAA-MM-JJ | optionnelle ; si elle est passée au build, `openness` n'est pas affichée    |

## Service (3 à 4 entrées)

| Champ          | Type            | Règle de validation                                           |
| -------------- | --------------- | ------------------------------------------------------------- |
| `title`        | texte           | non vide, ≤ 50 caractères                                     |
| `need`         | texte           | non vide, ≤ 160 caractères ; besoin résolu                    |
| `deliverables` | liste de textes | 1 à 4 éléments non vides, chacun ≤ 60 caractères              |
| `order`        | entier          | unique ; la collection contient de 3 à 4 entrées              |

## Achievement (au moins 3 entrées)

| Champ    | Type          | Règle de validation                                                              |
| -------- | ------------- | -------------------------------------------------------------------------------- |
| `title`  | texte         | non vide, ≤ 60 caractères ; sans nom de client                                   |
| `need`   | texte         | non vide, ≤ 160 caractères                                                       |
| `action` | texte         | non vide, ≤ 200 caractères                                                       |
| `result` | texte         | non vide, ≤ 160 caractères ; résultat ou élément vérifiable fourni ou validé     |
| `proof`  | Link          | optionnel ; `Link.label` explicite et `Link.url` en `https` (démo, dépôt, PR)    |
| `order`  | entier        | unique ; la collection contient au moins 3 entrées                               |

Aucun champ « client » : une réalisation sous confidentialité ne nomme jamais l'organisation.

## ContactBrief (1 entrée)

| Champ          | Type            | Règle de validation                                                           |
| -------------- | --------------- | ----------------------------------------------------------------------------- |
| `responseTime` | texte           | non vide, ≤ 60 caractères ; « Sous 48 heures ouvrées »                        |
| `steps`        | liste de Step   | exactement 3 ; `Step.title` ≤ 40 caractères, `Step.text` ≤ 120 caractères    |
| `subject`      | texte           | non vide, ≤ 80 caractères ; objet du message                                  |
| `bodyPrompts`  | liste de textes | 3 à 6 lignes non vides, chacune ≤ 80 caractères ; canevas du corps du message |

Le corps du message construit à partir de `bodyPrompts` ne dépasse pas 600 caractères avant encodage.

## Project (champ ajouté)

| Champ     | Type | Règle de validation                                        |
| --------- | ---- | ---------------------------------------------------------- |
| `demoUrl` | URL  | optionnelle, en `https` ; renvoie à une démonstration en ligne |

`Project.contribution` devient une phrase de valeur propre à chaque projet (non vide, distincte des autres).

## Declaration (champ ajouté)

| Champ         | Type | Règle de validation                                                       |
| ------------- | ---- | ------------------------------------------------------------------------- |
| `ecoIndexUrl` | URL  | optionnelle, en `https` ; lien vers la mesure d'écoconception citée       |

## Relations

Aucune relation entre entités : chaque collection alimente une section indépendante. `Profile`, `Offer` et
`ContactBrief` alimentent aussi les métadonnées (`seo.ts`) et `llms.txt` (`llms.ts`).
