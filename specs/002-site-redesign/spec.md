# Feature Specification: Refonte visuelle moderne et sobre

> **Note (spec 003)** : le pseudonyme « K1n0b0n » a été remplacé par le nom public « Maxime S. » ; voir `specs/003-prospect-contact/`.

**Feature Branch**: `002-site-redesign`

**Created**: 2026-11-28

**Status**: Draft

**Input**: User description: "Il s'agit de rendre le site plus moderne et plus attrayant, en s'inspirant de https://guillaume-cozic.github.io/guillaume-cozic/ et de https://mickaelteixeira.github.io/ Il faut que le site soit sobre et professionnel mais aussi attrayant et moderne, donc il s'agit de trouver un équilibre entre ces aspects."

## Clarifications

### Session 2026-11-28

- Q: Quelle direction visuelle par défaut ? → A: Le thème suit le système, avec un thème clair et un
  thème sombre de même soin (ni l'un ni l'autre n'est une simple variante).
- Q: Faut-il un bouton de bascule de thème ? → A: Non, thème système uniquement, sans JavaScript.
- Q: Quel visuel à la place d'une photo ? → A: Un motif géométrique aléatoire, généré à chaque
  chargement par un algorithme simple, est souhaité mais reporté à une spécification ultérieure
  (003) : il demande du JavaScript décoratif et une dérogation à la constitution. Pour cette
  refonte : un motif géométrique statique, avec un emplacement prévu pour le remplacer.
- Q: Quels faits clés sous le titre ? → A: Trois messages : l'expérience, la rigueur (clean code et
  clean architecture) et un développement centré sur le besoin fonctionnel, qui donne des logiciels
  sur-mesure vraiment adaptés aux utilisateurs. La polyvalence (développement, ingénierie logicielle,
  architecture, DevOps, administration système, relation utilisateur, UX design) est un atout à
  montrer. Bordeaux apparaît mais discrètement : le travail en full remote est possible.
- Contraintes ajoutées : le site MUST respecter le RGAA (accessibilité) et le RGESN
  (écoconception de services numériques).

## User Scenarios & Testing _(mandatory)_

### User Story 1 - Une première impression moderne et professionnelle (Priority: P1)

Un visiteur (recruteur, client potentiel, pair) ouvre la page. En quelques secondes, il perçoit un
site soigné, contemporain et crédible : un grand titre typographique, une identité visuelle
distinctive qui ne repose pas sur une photo, trois messages clés, et une action de contact
évidente.

**Why this priority**: c'est l'objet de la refonte. La première impression décide si le visiteur
poursuit sa lecture, et le site doit rester sobre pour inspirer confiance.

**Independent Test**: faire consulter l'ancienne et la nouvelle version à un panel de relecteurs ;
la nouvelle est jugée plus moderne et plus attrayante, sans perdre en sérieux (SC-001).

**Acceptance Scenarios**:

1. **Given** un visiteur qui ouvre la page sur ordinateur, **When** elle s'affiche, **Then** il voit,
   sans défilement, un grand titre, le titre professionnel, l'accroche, trois messages clés, un motif
   visuelle graphique et l'action de contact.
2. **Given** un visiteur sur mobile, **When** la page s'affiche, **Then** les mêmes éléments
   essentiels sont visibles et lisibles, avec une mise en page adaptée au petit écran.
3. **Given** un visiteur qui compare avec la version précédente, **When** il parcourt la page,
   **Then** il constate une hiérarchie visuelle plus marquée, des sections mieux différenciées et un
   rythme de lecture plus agréable, sans effet qui nuise au sérieux.

---

### User Story 2 - Contacter à tout moment (Priority: P1)

Le contact reste l'objectif principal. Une action de contact est présente en permanence dans
l'en-tête, dans l'accueil et en fin de page, quelle que soit la position de lecture.

**Why this priority**: la refonte ne doit pas diluer l'objectif de la page. Les deux références
placent le contact en permanence à portée.

**Independent Test**: à n'importe quelle position de défilement, sur mobile et sur ordinateur, l'action
de contact est visible ou atteignable en une interaction (SC-002).

**Acceptance Scenarios**:

1. **Given** un visiteur à n'importe quelle position de la page, **When** il cherche à contacter,
   **Then** une action de contact est visible dans l'en-tête sans avoir à remonter.
2. **Given** un visiteur qui active cette action, **When** il clique, **Then** un nouveau message
   adressé à l'adresse de contact s'ouvre, et l'adresse reste affichée en clair en fin de page.

---

### User Story 3 - Parcourir un contenu mieux structuré (Priority: P2)

Le visiteur balaie la page et trouve rapidement l'essentiel : un résumé de la manière de travailler,
l'expertise par domaines, les projets mis en avant, le parcours sous forme de chronologie lisible et
la formation.

**Why this priority**: une présentation plus structurée et plus visuelle rend le contenu existant
plus lisible, et une section « manière de travailler » (présente dans les deux références) renforce
la crédibilité.

**Independent Test**: un relecteur retrouve en moins de 30 secondes la pile technique principale,
le dernier poste et un projet personnel, sans aide (SC-006).

**Acceptance Scenarios**:

1. **Given** un visiteur qui défile, **When** il atteint l'expertise, **Then** les compétences sont
   présentées par domaine de façon plus visuelle que la simple liste actuelle.
2. **Given** un visiteur qui consulte le parcours, **When** il lit les expériences, **Then** il voit
   une chronologie où la période, le rôle et l'organisation se repèrent d'un coup d'œil.
3. **Given** un visiteur qui cherche des réalisations, **When** il atteint les projets, **Then** les
   projets personnels sont mis en valeur à part des contributions à des projets tiers, avec un
   descriptif court, des technologies et un lien.
4. **Given** un visiteur qui veut comprendre la méthode, **When** il atteint la section dédiée,
   **Then** il lit quatre principes de travail courts, issus du CV et non inventés.

---

### User Story 4 - Une expérience confortable pour tous (Priority: P2)

Le design moderne reste lisible et utilisable au clavier, avec un lecteur d'écran, en thème clair ou
sombre, en mouvement réduit et sans JavaScript. Il respecte le RGAA et, par sobriété, le RGESN.

**Why this priority**: l'accessibilité et la sobriété sont des exigences de la constitution ; un
design attrayant ne doit exclure personne.

**Independent Test**: parcours au clavier seul, thème sombre, mouvement réduit et JavaScript
désactivé ; tout le contenu reste présent et lisible (SC-004, SC-005).

**Acceptance Scenarios**:

1. **Given** un visiteur au clavier, **When** il tabule, **Then** chaque élément interactif est
   atteignable dans un ordre logique avec un focus bien visible, y compris dans l'en-tête fixe.
2. **Given** un visiteur qui demande un mouvement réduit, **When** la page s'affiche, **Then**
   aucune animation non essentielle n'est jouée et rien n'est masqué dans l'attente d'une animation.
3. **Given** un visiteur sans JavaScript, **When** il consulte la page, **Then** tout le contenu et
   le contact restent disponibles.
4. **Given** un visiteur en mode de contraste forcé, **When** la page s'affiche, **Then** le texte et
   les actions restent distincts.
5. **Given** un visiteur qui cherche la déclaration d'accessibilité et de sobriété, **When** il
   atteint le pied de page, **Then** il lit l'état de conformité, la date, la méthode, le moyen de
   signaler un défaut et les voies de recours.

---

### Edge Cases

- Les éléments décoratifs (graphique, motifs) ne s'affichent pas ou sont masqués : la page reste
  lisible et complète.
- Texte agrandi à 200 % ou écran très étroit (≈ 320 px) : aucun contenu coupé, pas de défilement
  horizontal, l'en-tête fixe ne masque pas le contenu.
- L'en-tête fixe recouvre le début d'une section atteinte par un lien d'ancre : la position d'arrivée
  tient compte de sa hauteur.
- Une police du site ne se charge pas : la lecture reste confortable avec la police de repli, sans
  saut de mise en page.
- Une animation d'apparition ne se déclenche pas (JavaScript ou animation indisponible) : le contenu
  concerné reste visible.
- Un contenu est plus long que prévu (titre de poste, description) : les cartes s'adaptent sans
  chevauchement.

## Requirements _(mandatory)_

### Functional Requirements

- **FR-001**: L'accueil MUST présenter, sans défilement, un grand titre typographique (pseudonyme),
  le titre professionnel, l'accroche, trois messages clés et l'action de contact. Les trois messages
  sont : l'expérience (plus de quinze ans), la rigueur (clean code et clean architecture) et un
  développement centré sur le besoin fonctionnel, pour des logiciels sur-mesure adaptés aux
  utilisateurs. La localisation (Bordeaux) MUST apparaître, de façon discrète, avec la mention que le
  travail en full remote est possible ; elle ne fait pas partie des éléments mis en avant.
- **FR-002**: L'accueil MUST comporter un motif géométrique décoratif statique, sans photo ni texte,
  qui reprend les couleurs du thème clair ou sombre, n'est pas indispensable à la compréhension du
  contenu, est masqué aux technologies d'assistance et en mode de contraste forcé, et ne gêne jamais
  la lecture du titre, de l'accroche ni des actions. Son emplacement MUST être conçu pour qu'un motif
  dynamique puisse le remplacer plus tard sans modifier la mise en page.
- **FR-003**: Le site MUST afficher un en-tête fixe, visible à toute position de défilement, sur
  mobile comme sur ordinateur. Il contient toujours le nom et l'action de contact ; à partir de 64 rem (48 rem avant le 2026-12-30)
  de large, il contient aussi la navigation par sections. Sous cette largeur, les sections
  s'atteignent par défilement et par le lien d'évitement. Aucune navigation ne dépend de JavaScript.
- **FR-004**: Le site MUST adopter une hiérarchie typographique et un rythme d'espacement cohérents
  (grand titre, titres de section, texte courant, petites étiquettes), avec des polices servies
  depuis le site lui-même.
- **FR-005**: L'expertise MUST être présentée par domaines sous forme de cartes ou de colonnes plus
  visuelles que la liste actuelle, et MUST faire ressortir la polyvalence : développement,
  ingénierie logicielle, architecture, DevOps et administration système, relation utilisateur et UX
  design, en plus des domaines existants.
- **FR-006**: Le parcours MUST être présenté sous forme de chronologie où période, rôle et
  organisation se lisent d'un coup d'œil, avec les mêmes expériences.
- **FR-007**: Les projets personnels MUST être mis en valeur dans une présentation distincte des
  contributions à des projets tiers, avec pour chacun un nom, une description courte, des
  technologies et un lien.
- **FR-008**: Le site MUST inclure une section sur la manière de travailler, de quatre principes
  courts : partir du besoin fonctionnel et des utilisateurs pour un logiciel sur-mesure ; soigner le
  code et l'architecture (clean code, clean architecture) pour construire durablement ; reprendre
  l'existant plutôt que tout réécrire ; s'appuyer sur une assistance par IA cadrée et relue. Ces
  principes sont dérivés du CV et des indications de l'utilisateur, sans contenu inventé.
- **FR-009**: Le contact MUST rester un lien `mailto:` avec l'adresse en clair, présent en en-tête,
  dans l'accueil et dans une section de clôture soignée ; aucun formulaire.
- **FR-010**: Le site MUST suivre le thème du système du visiteur et proposer un thème clair et un
  thème sombre de même soin, tous deux conformes aux exigences de contraste et d'identité visuelle.
- **FR-011**: Le thème MUST être appliqué sans bouton de bascule, sans JavaScript et sans scintillement
  au chargement.
- **FR-012**: Les animations MUST rester discrètes (apparition douce, survol), ne jamais masquer un
  contenu en leur absence, ne jamais détourner le défilement, et MUST être désactivées sous
  préférence de mouvement réduit.
- **FR-013**: La mise en page MUST s'adapter de 320 px à 1920 px de large, sans défilement
  horizontal ni contenu coupé.
- **FR-014**: Le site MUST conserver toutes les exigences de la première version : français, accessibilité WCAG 2.1 AA, aucun cookie ni
  requête vers un tiers, aucun JavaScript pour le contenu éditorial, métadonnées de partage,
  données structurées, plan du site, page d'erreur, nom réel absent (FR-007 à FR-017 de
  `001-homepage-pro`).
- **FR-015**: Le site MUST NOT reproduire d'éléments des sites de référence (textes, images,
  illustrations, logos) ni leurs données personnelles (photo, âge, numéro de téléphone, adresse) ;
  seule l'inspiration de style est reprise.
- **FR-016**: Le site MUST se limiter à la page d'accueil et à la page d'erreur ; aucun blog,
  témoignage, formulaire, téléchargement de CV ni motif généré dynamiquement n'est ajouté.
- **FR-017**: Le site MUST respecter le RGAA (référentiel général d'amélioration de l'accessibilité,
  niveau AA) sur la page d'accueil et la page d'erreur, en particulier : langue de la page
  déclarée, titre de page unique, structure de titres hiérarchisée, zones repérables (en-tête,
  navigation, contenu principal, pied de page), lien d'évitement, intitulés de liens explicites et
  distincts, indication des liens qui s'ouvrent hors du site, contraste du texte d'au moins 4,5:1 et
  des composants d'interface d'au moins 3:1, information jamais portée par la couleur seule, focus
  visible non masqué par l'en-tête fixe, texte agrandissable à 200 % et lisible à 320 px de large
  sans perte, espacement du texte modifiable sans perte de contenu, alternatives textuelles ou
  masquage pour les éléments décoratifs.
- **FR-018**: Le site MUST respecter le RGESN (référentiel général d'écoconception de services
  numériques) dans sa conception : sobriété des contenus et des fonctionnalités, aucune vidéo ni
  lecture automatique, aucun script ni service tiers, éléments graphiques décoratifs légers et
  limités, images à dimensions explicites et chargées différemment sous la ligne de flottaison, peu
  de polices et de graisses, aucune dépendance à du JavaScript pour le contenu éditorial, dégradation
  progressive sur navigateur ou appareil ancien, aucun motif trompeur.
- **FR-019**: Le pied de page MUST comporter une déclaration d'accessibilité et de sobriété
  (sur la même page, sans page supplémentaire) indiquant l'état de conformité au RGAA et au RGESN, la
  date de l'évaluation, la méthode (auto-évaluation), les limites connues, le moyen de signaler un
  défaut (l'adresse de contact) et les voies de recours.

### Key Entities _(include if feature involves data)_

- **Message clé**: titre et phrase courte affichés dans l'accueil (trois au total), issus du CV et des indications de l'utilisateur.
- **Principe de travail**: titre court et description d'une manière de travailler (quatre au total).
- **Projet**: contenu existant enrichi d'une nature (projet personnel ou contribution) et de
  technologies associées.

## Success Criteria _(mandatory)_

### Measurable Outcomes

- **SC-001**: Auprès d'au moins 5 relecteurs, au moins 80 % jugent la nouvelle version plus moderne
  et plus attrayante que l'ancienne, et au moins 80 % la jugent aussi professionnelle ou plus.
- **SC-002**: À toute position de défilement, sur mobile et sur ordinateur, l'action de contact est
  visible sans défilement ; lancer un e-mail demande au plus 2 interactions.
- **SC-003**: La page conserve au moins 95 sur 100 sur chacun des quatre indicateurs Lighthouse,
  sur mobile et sur ordinateur, avec LCP < 1,5 s et CLS = 0.
- **SC-004**: Aucune violation d'accessibilité n'est relevée par un audit automatisé, en thème clair
  comme sombre, aucun critère RGAA applicable n'est non conforme à l'issue d'une revue manuelle
  (clavier, lecteur d'écran, agrandissement à 200 %, 320 px), et le parcours complet est réalisable
  au clavier seul.
- **SC-005**: Avec JavaScript désactivé et avec la préférence de mouvement réduit, 100 % du contenu
  éditorial et le contact restent visibles et utilisables.
- **SC-006**: Un relecteur retrouve en moins de 30 secondes la pile principale, le poste le plus
  récent et un projet personnel.
- **SC-007**: Les contrôles d'identité existants passent : aucun nom réel, aucun numéro de
  téléphone, aucune photo ni image personnelle dans les fichiers publiés.
- **SC-008**: Le chargement initial de la page d'accueil transfère au plus 150 Ko, avec au plus
  10 requêtes, aucune vers un tiers, aucune vidéo ni lecture automatique ; l'évaluation EcoIndex de
  la page est de classe A, et la revue des critères RGESN applicables ne relève aucune non-conformité.
- **SC-009**: Sans aide, un relecteur restitue en moins de 30 secondes les trois messages clés
  (expérience, rigueur, besoin fonctionnel et sur-mesure) et au moins quatre des sept domaines de
  polyvalence ; la localisation est lisible mais n'est citée comme message principal par aucun
  relecteur.

## Assumptions

- Les deux sites de référence ont servi d'inspiration. De la première (thème sombre technique) :
  grand titre contrasté, étiquettes en police à chasse fixe, piliers numérotés, fond à motif discret,
  sections alternées. De la seconde (thème clair éditorial) : titre très grand et léger, illustration
  graphique, cartes d'expériences, expertises en colonnes, chronologie, bascule de thème et action de
  contact toujours visible. Rien n'est copié.
- Les photographies, l'âge, le numéro de téléphone, le téléchargement de CV, les témoignages, un
  blog et un formulaire de contact sont volontairement exclus : ils contredisent le pseudonymat, la
  constitution ou l'absence de contenu disponible.
- Les textes existants (accroche, résumé) peuvent être reformulés pour porter les trois messages clés
  et la polyvalence, après validation de l'utilisateur ; aucune affirmation n'est ajoutée au-delà du
  CV de `~/Documents/career-ops/cv.md` et des indications de l'utilisateur.
- Aucune ressource externe n'est chargée : polices, graphiques et icônes sont servis par le site
  lui-même ; aucun cookie n'est déposé.
- « RGSEN » est compris comme le **RGESN** (référentiel général d'écoconception de services
  numériques). Le RGAA et le RGESN ne s'imposent pas légalement à ce site privé ; ils sont retenus
  comme contraintes volontaires. L'évaluation est une auto-évaluation, sans auditeur externe, et la
  déclaration le précise.
- Le RGAA s'appuie sur les critères du niveau AA, plus exigeants que la constitution actuelle (WCAG 2.1
  AA) ; les deux sont satisfaits.
- Le thème suit uniquement le système : aucun bouton, aucun stockage de préférence.
- Le motif géométrique aléatoire à chaque chargement (algorithme simple, fractale ou pavage) est
  **hors périmètre** et fera l'objet d'une spécification ultérieure (003). Il demandera du JavaScript
  décoratif, donc une dérogation justifiée au principe I de la constitution, un script minuscule, un
  repli statique et le respect du mouvement réduit. Le motif statique de cette refonte en sera le repli.
- La constitution reste applicable en totalité (performance, accessibilité, sobriété, pas de
  formulaire, documentation à jour).
- Les tests de bout en bout existants sont adaptés à la nouvelle mise en page ; leurs exigences
  (identité, contact, parcours, accessibilité, vie privée, SEO) restent identiques.
- L'adresse du site, l'adresse de contact et le déploiement ne changent pas.
