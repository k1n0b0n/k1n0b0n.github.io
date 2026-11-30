# Note de départ (SC-001, SC-002)

**Date**: 2026-11-30 | **Protocole**: [protocole.md](./protocole.md) | **Site évalué**: le site avant toute modification de cette spec (commit `898b554`, code identique à `main`)

**Captures**: [captures/](./captures/) (premier écran en clair et sombre, ordinateur et mobile, plus page entière en clair sur ordinateur et mobile). **Texte de référence**: [texte-depart.json](./texte-depart.json) (texte visible des quatre pages, sans décorations, scripts ni styles ; base de comparaison de FR-018 et SC-008).

Cinq relecteurs indépendants (agents), même consigne, mêmes six captures, sans contexte ; chacun a travaillé seul. Réponses brutes conservées ci-dessous.

## Résultat

| Relecteur | Adjectif | Note | Caractère visuel | Contact trouvé |
|---|---|---|---|---|
| 1 | Soigné | 4 | oui | bouton « Contactez-moi » |
| 2 | Soigné | 4 | oui | bouton « Contactez-moi » |
| 3 | Soigné | 4 | oui | bouton « Contactez-moi » |
| 4 | Soigné | 4 | oui | bouton « Contactez-moi » |
| 5 | Géométrique | 4 | oui | bouton « Contactez-moi » |

**Moyenne : 4,0 sur 5.** Cinq « oui » à la question du caractère visuel, cinq contacts corrects.

## Constat à garder en tête

1. **Le protocole ne discrimine pas.** Les critères d'arrivée (SC-001 : moyenne d'au moins 4 sur 5 ; SC-002 : au moins 4 « oui » avec un contact correct) sont déjà atteints par le site actuel. Un relecteur-agent est indulgent sur des captures fixes, alors que l'auteur juge le site « trop sobre ». Mesurer « 4 puis 4 » ne prouverait rien. À traiter dans T054 : ajouter une comparaison côte à côte (ancien et nouveau, même consigne, ordre tiré au hasard) et exiger que le nouveau soit préféré au moins 4 fois sur 5 comme « plus distinctif », en plus du seuil de la spec. Décision de modification de SC-001 laissée à l'auteur.
2. **Retours qualitatifs répétés (5 relecteurs sur 5) qui confirment le diagnostic** : le premier écran est fort, mais le reste de la page est « un CV soigné » (colonnes de texte, listes, filets fins) ; le caractère est concentré dans le premier écran.
3. **Retour sur mobile (5 sur 5)** : le pavage réduit à une bande fine « perd une grande partie de son impact ». La décision D22 (bande de 3,5 rem) est donc à revoir pendant la mise en œuvre de T024 : bande plus haute ou pavage plus présent sur mobile.
4. **Limite des captures** : l'adresse e-mail et la section « Contacts » sont illisibles sur la page entière réduite (relecteurs 1 à 5).

## Réponses brutes

### Relecteur 1

1. **Adjectif** : Soigné.
2. **Note** : 4/5.
3. **Ce que je retiens** : Maxime S., ingénieur concepteur d'applications web durables depuis 2010, dont le site s'appuie sur un grand motif géométrique bleu et un unique bouton « Contactez-moi ».
4. **Contact** : Par le bouton « Contactez-moi », présent dans la barre de navigation, dans le premier écran et dans la bande bleue « Un projet en tête ? Parlons-en. » en bas de page. Une section « Contact » en pied de page semble donner en plus une adresse e-mail, GitHub et LinkedIn. Sur la capture pleine page, le texte est trop petit pour que je le lise avec certitude.
5. **Caractère visuel** : Oui, surtout dans le premier écran et la bande de contact. Le milieu de la page (réalisations, compétences, parcours) est plus proche d'un CV propre : colonnes de texte et listes.
6. **Justification** : Le grand titre « Je suis Maxime S. » est très lisible. Le motif de tuiles géométriques (quarts de cercle et triangles) en bleu monochrome, repris en bande sur mobile et décliné en sombre, donne une signature reconnaissable qu'un CV standard n'a pas. La hiérarchie est claire et la typographie sobre, avec un seul bleu d'accent pour les actions. Le milieu de page est plus générique et très dense en texte, et le motif s'y fait rare, d'où le 4 plutôt que le 5.

### Relecteur 2

1. **Adjectif** : Soigné.
2. **Note** : 4/5.
3. **Ce que je retiens** : Un développeur indépendant nommé Maxime S., « concepteur d'applications web durables et basées sur le métier depuis 2010 », avec un grand motif géométrique bleu qui sert de signature.
4. **Contact** : Par le bouton bleu « Contactez-moi », présent dans l'en-tête et sous l'accroche. Dans la page entière, la section « Contacts » en bas semble proposer aussi un e-mail, GitHub et LinkedIn, mais elle est trop petite pour que je la lise avec certitude.
5. **Caractère visuel** : Oui. Le motif de tuiles en quarts de cercle et en triangles, bleu sur bleu pâle ou bleu nuit, donne une identité reconnaissable. Il revient en bannière sur mobile et en vignettes dans la liste des réalisations. Le reste de la page (sections empilées, liste de missions, tableau de compétences) suit une structure de CV classique.
6. **Justification** : La hiérarchie est nette. Un très grand « Je suis Maxime S. », une accroche, un bouton unique et trois arguments clés tiennent dans le premier écran. Une seule couleur d'accent, une typographie sans empattement bien réglée et un thème sombre bien adapté font un ensemble cohérent, mais le caractère se concentre dans le héros et la page entière reste assez sage.

### Relecteur 3

1. **Adjectif** : Soigné.
2. **Note** : 4/5.
3. **Ce que je retiens** : Un développeur indépendant, Maxime S., concepteur d'applications web durables depuis 2010, dont le site se reconnaît à son grand motif géométrique bleu et à son titre massif « Je suis Maxime S. ».
4. **Contact** : Par le bouton bleu « Contactez-moi » (dans l'en-tête et sous l'introduction), qui mène à la section « Contacts » en bas de page. Cette section propose une adresse e-mail (« Par e-mail : … », illisible sur la capture réduite) ainsi que des liens GitHub et LinkedIn.
5. **Caractère visuel** : Oui. Le motif de tuiles géométriques bleu et bleu pâle, repris en vignettes dans « Mes réalisations » et décliné en bandeau sur mobile, donne une identité propre. Le reste de la mise en page (colonnes, filets fins, trois points forts) reste sobre et assez classique.
6. **Justification** : Le premier écran est net : titre très grand, une seule couleur d'accent, un bouton d'appel à l'action évident et un visuel qui ne ressemble à aucun gabarit. En revanche, la page entière (réalisations, compétences, parcours) est dense et se rapproche d'un CV bien composé, et sur mobile le motif réduit à un mince bandeau perd une grande partie de son impact.

### Relecteur 4

1. **Adjectif** : Soigné.
2. **Note** : 4/5.
3. **Ce que je retiens** : Un ingénieur web indépendant, « Maxime S. », qui conçoit des applications durables et sur mesure, présenté par un grand titre sobre à côté d'un motif géométrique bleu qui sert de signature visuelle.
4. **Contact** : Le bouton « Contactez-moi » est répété dans l'en-tête et dans le héros, et il mène sans doute à la section Contact du bas de page. Celle-ci semble donner une adresse e-mail et des liens GitHub et LinkedIn, mais l'adresse est illisible sur les captures page entière.
5. **Caractère visuel** : Oui.
6. **Justification** : Le motif de tuiles en quarts de cercle et en triangles, bleu sur bleu pâle ou bleu nuit, la grotesque nette et le thème sombre réussi donnent une identité reconnaissable. Le motif revient dans les vignettes de réalisations et dans le bandeau final, ce qui unifie la page. En revanche, la structure reste celle d'un CV classique (liste de sections, cartes sobres), et sur mobile le motif se réduit à un bandeau fin qui perd une bonne part du caractère.

### Relecteur 5

1. **Adjectif** : Géométrique.
2. **Note** : 4/5.
3. **Ce que je retiens** : Un développeur nommé Maxime S., concepteur d'applications web durables et centrées sur le métier depuis 2010, avec un gros motif géométrique bleu qui sert de signature visuelle.
4. **Contact** : Par le bouton « Contactez-moi », présent dans l'en-tête et sous l'accroche. La section « Contact » en bas de page donne une adresse e-mail (le texte est trop petit sur la capture pour la lire) et des liens GitHub et LinkedIn.
5. **Caractère visuel** : Oui.
6. **Justification** : Le grand titre « Je suis Maxime S. », le bleu unique et le motif de quarts de cercle et de triangles, repris en vignettes dans les réalisations, donnent une identité reconnaissable au premier écran, en clair comme en sombre. Le reste de la page est une longue colonne de texte assez dense qui ressemble à un CV soigné, et sur mobile le motif se réduit à une bande fine, ce qui m'empêche de donner 5.
