# Feature Specification: Convertir les visiteurs en demandes de mission

**Feature Branch**: `003-prospect-contact`

**Created**: 2026-11-29

**Status**: Draft

**Input**: User description: "L'objectif du site est aussi d'être contacté pour des missions par des clients potentiels. Je veux améliorer cet aspect du site. Je veux aussi ajouter mes coordonnées LinkedIn et tout ce qui sera nécessaire pour donner envie à des prospects de me contacter pour réaliser leur projet."

## Contexte

La refonte (spec 002) a livré un site moderne et accessible, mais il se lit surtout comme un CV : il
dit qui est la personne, pas ce qu'un client peut lui confier ni comment démarrer. Cette spécification
oriente le site vers la **prise de contact par des clients potentiels** (missions sur-mesure, freelance),
sans dégrader la sobriété, l'accessibilité ni le budget de chargement.

Cinq relectures critiques indépendantes (SEO technique, SEO pour assistants IA, SEO éditorial,
performance et indexation, point de vue d'un recruteur et d'un client) ont convergé sur les mêmes
manques : offre floue, absence de mention freelance, preuves sans résultats, contact sans contexte,
déclaration d'accessibilité provisoire, titre et description sans lieu ni technologie, aucune icône.

## Clarifications

### Session 2026-11-29

- Q: Le profil LinkedIn affiche le nom réel, ce qui contredit le pseudonymat actuel du site. Que
  faire ? → A: Le pseudonyme « K1n0b0n » est remplacé par le nom public « Maxime S. » (celui du profil
  LinkedIn), et le profil LinkedIn est publié comme canal de contact alternatif. Le pseudonymat
  n'est plus une contrainte du site ; l'identifiant GitHub `k1n0b0n` reste inchangé.
- Q: Quelle forme d'engagement l'offre d'accueil annonce-t-elle ? → A: Des missions (techniquement
  du freelance), mais sans le mot « freelance » dans les textes visibles. Le ton s'inspire des deux sites
  de référence, sans en reprendre de formulation : verbes d'action (« proposer une mission »), ouverture
  affirmée (« ouvert à une mission ou à un échange »), mode d'intervention (à distance, ou sur site à
  Bordeaux), titre qui nomme métier et lieu. Le CDI n'apparaît pas dans l'offre.
- Q: Le mot « freelance » peut-il figurer dans les éléments invisibles (titre de page, description,
  données structurées) ? → A: Oui, il est permis, mais les autres formulations (« missions »,
  « indépendant », « à Bordeaux ou à distance ») sont préférées ; « freelance » n'est retenu dans ces
  éléments que si l'alternative pénalise nettement le référencement.
- Q: Comment constituer le contenu des réalisations (besoin, action, résultat) ? → A: Rédaction à
  partir du CV et des dépôts publics, avec uniquement des faits déjà présents ; l'utilisateur valide ou
  corrige chaque réalisation avant publication, et complète les résultats.
- Q: Quel délai de réponse annoncer ? → A: « Sous 48 heures ouvrées ».

## Révision après revue de l'auteur (2026-11-29)

Après sa revue du site local, l'auteur a tranché (ces décisions priment sur les exigences ci-dessous quand
elles divergent) :

- **Accueil** : titre de page « Maxime S. conception de logiciels en ligne » ; `<h1>` « Je suis Maxime S. » ;
  accroche narrative (métier, formation, parcours) ; ouverture à « une mission », « un échange » ou « un
  poste » (le CDI n'est plus exclu) ; bouton « Contactez-moi » partout ; tableau de synthèse supprimé.
- **Sections** : « Ce que je fais » (+ conception responsable : RGPD, RGAA, RGESN), « Mes réalisations »
  (clients nommés, dates, vignette), « Mes compétences », « Ma méthode de travail » (« Partir de zéro ou
  reprendre l'existant »), « Mon parcours », « Projets et open source » (ajat-mairie, les-profondeurs,
  contributions ; balise et maillon retirés), appel à l'action (bandeau), « Contacts » ; la section
  « Formation » est supprimée.
- **Déclarations** : dans deux pages séparées (`/accessibilite/`, `/ecoconception/`), liées depuis le pied de
  page, qui porte aussi les icônes GitHub et LinkedIn.
- **Ton** : première personne, phrases naturelles, vocabulaire uniforme dans tout le site.
- **Écarts avec la spec initiale** : FR-001 (pas de mention du CDI) levé ; FR-010 (titre avec lieu et
  technologies) remplacé pour le titre seul, la description garde Bordeaux et les technologies ; FR-009 et
  FR-015 : les clients sont nommés à la demande de l'auteur, sauf un client final sous confidentialité ;
  FR-021 : intitulé « Contactez-moi ».

## User Scenarios & Testing _(mandatory)_

### User Story 1 - Comprendre en quelques secondes ce qu'on peut confier (Priority: P1)

Un client potentiel (dirigeant, chef de projet, responsable produit) arrive sur la page. Il doit
comprendre sans effort : pour quel type de projet cette personne intervient, avec quelle approche,
sous quelle forme (des missions), dans quelle zone et avec quelle ouverture.

**Why this priority**: sans offre lisible, le visiteur ne sait pas s'il est au bon endroit et part
avant de lire le reste. C'est le premier levier de conversion.

**Independent Test**: montrer l'accueil pendant 10 secondes à un relecteur qui n'a jamais vu le site ;
il sait dire quels projets il peut proposer, sous quelle forme, et comment démarrer (SC-001).

**Acceptance Scenarios**:

1. **Given** un visiteur sur l'accueil, **When** il lit le premier écran, **Then** il voit une
   phrase d'offre qui nomme le type de projet, l'ouverture à des missions (sans le mot « freelance »)
   et la zone (Bordeaux, à distance possible).
2. **Given** un visiteur qui parcourt la page, **When** il atteint la section des services, **Then**
   il trouve les types de projets pris en charge (par exemple application métier sur-mesure,
   reprise et évolution d'un existant, architecture, mise en production) décrits par le besoin
   résolu et non par la technologie seule.
3. **Given** un visiteur qui se demande si la personne est disponible, **When** il cherche, **Then**
   une mention de disponibilité est visible, à jour et modifiable sans toucher au code.

---

### User Story 2 - Écrire en deux gestes, avec le bon contexte (Priority: P1)

Un prospect décide d'écrire. Le chemin doit être court, rassurant et lui épargner la page blanche :
il sait ce qu'il faut préciser, à quel délai de réponse s'attendre, et peut choisir un canal
alternatif à l'e-mail.

**Why this priority**: chaque friction entre l'envie et le message coûte des demandes. Le site n'a
volontairement ni formulaire ni service tiers, le message pré-rempli doit donc faire le travail.

**Independent Test**: depuis l'accueil, ouvrir un message adressé en au plus 2 interactions ; le
message arrive avec un objet explicite et un canevas listant les informations utiles (SC-002).

**Acceptance Scenarios**:

1. **Given** un prospect qui clique sur le bouton de contact, **When** son client de messagerie
   s'ouvre, **Then** l'objet est explicite et le corps propose un canevas court (contexte du projet,
   objectif, échéance, budget indicatif) que le prospect complète.
2. **Given** un prospect qui hésite, **When** il lit la section de contact, **Then** il voit le
   délai de réponse habituel, le déroulé d'une première prise de contact (échange, cadrage, proposition)
   et ce qu'il peut préparer.
3. **Given** un prospect qui préfère un autre canal, **When** il lit la section de contact, **Then**
   il trouve le profil LinkedIn comme canal alternatif, avec un intitulé explicite.
4. **Given** un visiteur sans JavaScript ou sur mobile, **When** il utilise le contact, **Then** tout
   fonctionne de la même façon, et l'adresse en clair reste copiable.

---

### User Story 3 - Se convaincre par des preuves concrètes (Priority: P2)

Avant d'écrire, le prospect cherche des raisons de faire confiance : des réalisations comparables à
son besoin, des résultats, des démonstrations, des contributions vérifiables.

**Why this priority**: le parcours décrit des tâches, pas des résultats ; les projets portent tous la
même phrase générique. Les preuves transforment la curiosité en demande.

**Independent Test**: un relecteur retrouve, pour au moins trois réalisations, le besoin, ce qui a été
fait et le résultat ou l'élément vérifiable, en moins de 30 secondes (SC-003).

**Acceptance Scenarios**:

1. **Given** un prospect dans la section des réalisations, **When** il lit une réalisation, **Then**
   il voit le besoin de départ, l'action menée et un résultat ou un élément vérifiable (démonstration en
   ligne, dépôt public, contribution fusionnée, mise en production).
2. **Given** les projets personnels et les contributions, **When** le prospect les parcourt, **Then**
   chacun a sa propre phrase de valeur et un lien précis (démonstration ou contribution) quand il existe.
3. **Given** un client sous accord de confidentialité, **When** sa mission est présentée, **Then**
   elle l'est sans le nommer ni révéler d'information confidentielle.

---

### User Story 4 - Être trouvé et bien présenté quand on partage le lien (Priority: P3)

Un prospect cherche « développeur fullstack à Bordeaux », « développeur Laravel freelance » ou
interroge un assistant IA ; ou reçoit le lien dans un message. Le site doit ressortir et s'afficher
correctement.

**Why this priority**: sans visibilité, l'accueil a peu de prospects à convertir ; c'est un levier
plus lent que les stories 1 à 3.

**Independent Test**: contrôle automatisé du titre, de la description, des données structurées et des
fichiers d'exploration ; un aperçu de partage affiche titre, description, image et icône (SC-005).

**Acceptance Scenarios**:

1. **Given** un moteur de recherche, **When** il indexe l'accueil, **Then** le titre, la description et
   le titre principal contiennent le métier, les technologies principales et la zone, sans bourrage.
2. **Given** un assistant IA qui lit le site, **When** il cherche qui est la personne et ce qu'elle
   propose, **Then** une phrase d'identité autonome, des données structurées cohérentes et un fichier de
   synthèse destiné aux assistants lui donnent des faits vérifiables, sous le nom public « Maxime S. ».
3. **Given** un partage du lien ou un onglet ouvert, **When** il s'affiche, **Then** une icône et un
   aperçu complet (titre, description, image avec texte alternatif) apparaissent ; aucune requête
   parasite ne part vers une ressource absente.

---

### User Story 5 - Une déclaration d'accessibilité crédible (Priority: P3)

Un prospect sensible à l'accessibilité (marché public, grand compte) lit la déclaration. Elle doit
être aboutie et vérifiable, pas provisoire.

**Why this priority**: l'état « partiellement conforme, revue à effectuer » nuit à la crédibilité
d'un site qui revendique le RGAA et le RGESN.

**Independent Test**: la déclaration indique un état réel issu de la revue manuelle, la date, les
non-conformités connues et un lien vers la mesure d'écoconception (SC-006).

**Acceptance Scenarios**:

1. **Given** la revue manuelle effectuée, **When** la déclaration s'affiche, **Then** elle donne les
   états réels, la date de la revue et la liste des limites constatées, sans formule provisoire.
2. **Given** la mesure d'écoconception, **When** elle est citée, **Then** un lien permet de la vérifier.

---

### Edge Cases

- Disponibilité périmée : une mention « disponible à partir de » dont la date est passée ne doit pas
  rester affichée sans mise à jour (le contenu porte une date de validité ou reste générique).
- Adresse de contact non renseignée (build de développement) : un message l'indique, aucun lien cassé.
- Client de messagerie absent ou lien de messagerie non géré : l'adresse en clair reste visible et copiable.
- Canevas de message : encodé correctement avec accents et retours à la ligne dans les principaux
  clients de messagerie ; un canevas trop long ne doit pas être tronqué.
- Projet sous confidentialité : aucune réalisation ne nomme un client sous accord de confidentialité.
- Résultat non chiffrable : une réalisation sans chiffre vérifié n'invente pas de chiffre ; elle
  décrit le besoin et l'action.
- Navigation au clavier et lecteur d'écran : les nouvelles sections et liens respectent le RGAA ; deux
  liens de même intitulé mènent à la même destination.

## Requirements _(mandatory)_

### Functional Requirements

- **FR-001**: L'accueil MUST énoncer, dans le premier écran, une offre en une phrase : type de projet,
  ouverture à des missions et zone d'intervention, sans le mot « freelance » ni mention du CDI.
- **FR-002**: Le site MUST présenter une section de services décrivant les types de projets pris en
  charge par le besoin résolu, sans promesse invérifiable.
- **FR-003**: Le site MUST afficher une mention d'ouverture aux missions et le mode d'intervention (à
  distance, ou sur site à Bordeaux), éditables dans le contenu et sans date périmée affichée.
- **FR-021**: Les intitulés d'action de contact MUST dire ce qui se passe, dans un ton direct à la
  première personne : l'action principale propose une mission (par exemple « Proposer une mission »), et
  la section de contact s'ouvre sur le projet du prospect (« Parlons de votre projet »). Aucune formulation
  des sites de référence n'est reprise à l'identique.
- **FR-004**: Le bouton de contact MUST ouvrir un message dont l'objet est explicite et dont le corps
  propose un canevas de cadrage court (contexte, objectif, échéance, budget indicatif).
- **FR-005**: La section de contact MUST indiquer le délai de réponse (sous 48 heures ouvrées) et le déroulé d'une
  première prise de contact.
- **FR-006**: Le site MUST rester sans formulaire, sans service tiers et sans JavaScript pour le
  contact : l'adresse en clair reste visible et copiable.
- **FR-007**: Le site MUST présenter au moins trois réalisations structurées en besoin, action et
  résultat ou élément vérifiable, avec un lien précis quand il existe.
- **FR-008**: Chaque projet personnel et chaque contribution MUST avoir sa propre phrase de valeur, et
  non une formule commune.
- **FR-009**: Les réalisations sous confidentialité MUST être présentées sans nom de client ni
  information confidentielle.
- **FR-010**: Le titre de la page, sa description, son titre principal et ses données structurées MUST
  contenir le métier, les technologies principales et la zone, de façon naturelle et cohérente avec le
  contenu visible. Le mot « freelance » y est permis mais seulement en dernier recours : les formulations
  « missions », « indépendant » ou « à Bordeaux ou à distance » sont essayées d'abord, et le choix retenu
  est consigné avec sa justification.
- **FR-011**: Le site MUST fournir une phrase d'identité autonome en tête de page, des données
  structurées enrichies (compétences, lieu, formation, profil) et un fichier de synthèse destiné aux
  assistants IA, ainsi que des règles d'exploration explicites pour les robots d'assistants.
- **FR-012**: Le site MUST fournir une icône de site, des balises de partage complètes (nom du site,
  texte alternatif de l'image, couleur d'interface en thèmes clair et sombre), une date de dernière
  modification dans le plan du site, et n'émettre aucune adresse canonique sur la page 404.
- **FR-013**: La navigation MUST proposer un accès direct au contact (en plus du bouton) et aux
  sections ajoutées.
- **FR-014**: La déclaration d'accessibilité et de sobriété MUST refléter la revue manuelle réelle (états,
  date, limites) et lier la mesure d'écoconception ; aucun état « total » n'est affirmé sans revue.
- **FR-015**: Le contenu publié MUST ne contenir que des faits fournis ou vérifiés par l'utilisateur :
  aucun chiffre, client, témoignage ou tarif inventé. Chaque réalisation est rédigée à partir du CV et
  des dépôts publics, puis validée par l'utilisateur avant publication.
- **FR-016**: Le profil LinkedIn MUST apparaître dans la section de contact (canal alternatif à
  l'e-mail), dans les liens du pied de page et dans les liens d'identité des données structurées, avec un
  intitulé explicite ; il s'ouvre depuis un lien sécurisé en HTTPS.
- **FR-019**: Le nom public du site MUST être « Maxime S. » à la place de « K1n0b0n » partout où il est
  affiché ou publié : titre principal, titre de page, marque de l'en-tête, aperçus de partage, image de
  partage, données structurées, pied de page, page 404 et documentation. Le contenu rédigé à la première
  personne reste cohérent avec ce nom.
- **FR-020**: Les règles de protection d'identité MUST être redéfinies : le prénom et l'initiale
  publiés sont autorisés ; le nom de famille complet, un numéro de téléphone, une adresse postale et une
  photo restent exclus du site ; le contrôle automatique d'identité, ses tests, le secret de l'intégration
  continue et la documentation sont mis à jour en conséquence.
- **FR-017**: Les nouvelles sections MUST respecter le RGAA niveau AA, le RGESN, le budget de
  chargement (150 Ko, 10 requêtes, aucune requête tierce) et les thèmes clair et sombre de même soin.
- **FR-018**: La documentation (README, spécifications) MUST être mise à jour avec la fonctionnalité.

### Key Entities

- **Offre** : intitulé de l'offre en une phrase, ouverture aux missions, mode d'intervention (à
  distance, sur site à Bordeaux), mention d'ouverture (avec date de validité optionnelle).
- **Service** : type de projet pris en charge, besoin résolu en une phrase, exemples de livrables.
- **Réalisation** : titre, besoin, action menée, résultat ou élément vérifiable (texte), lien précis
  optionnel (démonstration, dépôt, contribution), indicateur de confidentialité (pas de nom de client).
- **Canal de contact** : adresse e-mail, objet et canevas du message, délai de réponse, déroulé de la
  première prise de contact ; canal alternatif selon la décision sur LinkedIn.
- **Identité publique** : nom public « Maxime S. », phrase d'identité, compétences, lieu, formation,
  liens autorisés dont le profil LinkedIn.

## Success Criteria _(mandatory)_

### Measurable Outcomes

- **SC-001**: Après 10 secondes de lecture de l'accueil, au moins 4 relecteurs sur 5 savent dire quels
  projets ils peuvent confier, sous quelle forme et dans quelle zone.
- **SC-002**: Depuis l'accueil, un message adressé s'ouvre en au plus 2 interactions, à tout niveau de
  défilement, avec objet et canevas présents dans les principaux clients de messagerie.
- **SC-003**: Au moins 4 relecteurs sur 5 retrouvent en moins de 30 secondes, pour trois réalisations,
  le besoin, l'action et le résultat ou l'élément vérifiable.
- **SC-004**: Aucune affirmation chiffrée, aucun client et aucun témoignage du site ne manque d'une
  source fournie ou vérifiée par l'utilisateur.
- **SC-005**: Le titre, la description et le titre principal contiennent métier, technologies et zone ;
  un aperçu de partage affiche titre, description, image et icône ; aucune requête n'échoue au chargement.
- **SC-006**: La déclaration d'accessibilité ne contient plus de formule provisoire et cite une revue
  manuelle datée.
- **SC-009**: Une recherche du nom de famille complet, d'un numéro de téléphone ou d'une adresse
  postale dans le site construit ne retourne rien ; « Maxime S. » apparaît à la place de « K1n0b0n »
  dans le titre, l'aperçu de partage et les données structurées.
- **SC-007**: Les budgets restent tenus : page ≤ 150 Ko, ≤ 10 requêtes, 0 requête tierce, Lighthouse
  ≥ 95 sur les 4 catégories, aucune violation d'accessibilité automatisée.
- **SC-008**: Au moins 4 relecteurs sur 5 déclarent, à la lecture, avoir plus envie de contacter
  l'auteur que sur la version précédente (échelle de 1 à 5, note ≥ 4).

## Assumptions

- L'objectif principal reste la prise de contact par e-mail ; un formulaire ou un service de prise de
  rendez-vous est hors périmètre (constitution : aucun formulaire, aucun service tiers).
- Les missions sont la seule cible annoncée : pas de mention du CDI dans le site. Le mot « freelance »
  n'apparaît pas dans les textes visibles ; il est permis dans les métadonnées de référencement
  seulement si les formulations alternatives pénalisent nettement le référencement.
- Aucun tarif n'est affiché ; le budget indicatif n'est demandé que dans le canevas du message.
- Les résultats et chiffres des réalisations sont fournis par l'utilisateur ; en l'absence de chiffre
  vérifié, la réalisation décrit le besoin et l'action.
- Le délai de réponse annoncé et la disponibilité sont donnés par l'utilisateur.
- Les recommandations de référencement sont issues de cinq relectures indépendantes ; seules celles
  compatibles avec les règles d'identité (FR-020) et la sobriété sont retenues. Le surnom lié au domaine de messagerie
  n'est pas publié dans les données structurées.
- « Maxime S. » est exactement le nom affiché sur le profil LinkedIn ; l'identifiant GitHub `k1n0b0n`
  et les adresses de dépôts ne changent pas.
- L'adresse de contact reste celle du site actuel ; aucune adresse professionnelle ou personnelle
  reliée au nom de famille complet n'est publiée.
- Le nom de famille complet, un téléphone, une adresse postale et une photo restent exclus (hypothèse
  prudente : à lever explicitement si l'utilisateur le souhaite).
- Le motif géométrique aléatoire reste une spécification séparée, ultérieure.

## Dépendances

- Spec 002 (refonte visuelle) livrée et déployée.
- Revue manuelle RGAA et RGESN (tâche T044 de la spec 002) pour la déclaration.
- Mise à jour du secret de l'intégration continue contenant la liste d'identité interdite (le prénom
  n'en fait plus partie) avant le déploiement, sans quoi la vérification d'identité échoue.
