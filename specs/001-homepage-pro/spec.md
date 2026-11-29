# Feature Specification: Page d'accueil professionnelle

> **Note (spec 003)** : le pseudonyme « K1n0b0n » a été remplacé par le nom public « Maxime S. » ; voir `specs/003-prospect-contact/`.

**Feature Branch**: `001-homepage-pro`

**Created**: 2026-11-28

**Status**: Draft

**Input**: User description: "Je veux une page d'accueil simple mais attrayante et professionnelle pour présenter mon activité de développeur web. Pour les contenus tu peux récupérer mon CV disponible dans le dossier career-ops sur cet ordinateur. L'idée c'est que le site reste simple, et qu'il permette de rapidement me contacter par mail (adresse fournie ultérieurement)"

## Clarifications

### Session 2026-11-28

- Q: Où le site sera-t-il hébergé ? → A: GitHub Pages (remplacé plus bas : site utilisateur, sans
  domaine personnalisé).
- Q: Le nom réel apparaît-il sur le site ? → A: Non, pseudonyme partout (page, métadonnées, données
  structurées, aperçus de partage, domaine).
- Q: Jusqu'où anonymiser le parcours ? → A: Seul le nom est retiré ; employeurs, rôles, villes et
  périodes restent nommés.
- Q: Quel pseudonyme afficher ? → A: K1n0b0n.
- Q: Quel nom de domaine ? → A: un domaine personnalisé a été envisagé puis abandonné (voir plus bas).
- Q: Domaine personnalisé ou adresse GitHub ? → A: Le site est la page GitHub de l'utilisateur,
  `https://k1n0b0n.github.io`, sans domaine personnalisé.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Comprendre qui je suis et ce que je fais en quelques secondes (Priority: P1)

Un visiteur (recruteur, client potentiel, pair) arrive sur la page, souvent depuis un lien LinkedIn ou
un CV, sur mobile ou ordinateur. Il identifie immédiatement le pseudonyme, le métier (ingénieur logiciel
fullstack), la localisation et la proposition de valeur, sans avoir à défiler.

**Why this priority**: c'est la raison d'être de la page. Sans présentation claire, rien d'autre n'a
de valeur ; seule, cette histoire constitue déjà un MVP publiable.

**Independent Test**: ouvrir la page sur un écran de téléphone et un écran d'ordinateur ; en moins de
5 secondes, une personne extérieure sait dire le pseudonyme, le métier et la spécialité de la
personne.

**Acceptance Scenarios**:

1. **Given** un visiteur qui ouvre la page, **When** celle-ci s'affiche, **Then** le pseudonyme, le titre
   professionnel et une phrase d'accroche sont visibles sans défilement.
2. **Given** un visiteur sur mobile ou sur grand écran, **When** il consulte la page, **Then** la
   mise en page reste lisible et complète sur les deux formats.

---

### User Story 2 - Contacter rapidement par e-mail (Priority: P1)

Un visiteur convaincu veut écrire en un geste. Une action de contact claire est visible dès l'arrivée
et reste accessible ensuite, et ouvre un message vers l'adresse e-mail du propriétaire.

**Why this priority**: le contact est l'objectif principal du site, explicitement demandé.

**Independent Test**: depuis n'importe quelle position sur la page, atteindre l'action de contact et
l'activer ouvre un nouveau message adressé à la bonne adresse, en moins de 2 interactions.

**Acceptance Scenarios**:

1. **Given** un visiteur sur la page, **When** il active l'action de contact, **Then** son client de
   messagerie s'ouvre avec un nouveau message adressé à l'adresse du propriétaire.
2. **Given** un visiteur sans client de messagerie configuré, **When** il consulte la page, **Then**
   l'adresse e-mail est affichée en clair et peut être copiée.
3. **Given** un visiteur qui a défilé jusqu'en bas de la page, **When** il cherche à contacter,
   **Then** une action de contact est de nouveau disponible sans remonter.

---

### User Story 3 - Découvrir l'expertise et le parcours (Priority: P2)

Le visiteur veut juger la crédibilité : compétences clés, expériences marquantes, formation,
contributions open source et liens vers des profils professionnels ne révélant pas l'identité
réelle. Le contenu est une sélection synthétique du CV, sans le nom du propriétaire, non une
reproduction intégrale.

**Why this priority**: renforce la confiance et la décision de contacter, mais la page reste utile
sans.

**Independent Test**: parcourir la page et retrouver : les domaines d'expertise, au moins les
expériences récentes les plus significatives, la formation, et les liens externes fonctionnels.

**Acceptance Scenarios**:

1. **Given** un visiteur qui défile, **When** il atteint la section expertise, **Then** il voit les
   compétences regroupées par domaine (backend, frontend, architecture, IA et développement assisté,
   qualité).
2. **Given** un visiteur qui consulte le parcours, **When** il lit une expérience, **Then** il voit
   le rôle, l'organisation, la période et un résumé court.
3. **Given** un visiteur qui active un lien externe (profil pseudonyme, dépôts open source), **When** il clique,
   **Then** la destination attendue s'ouvre.

---

### User Story 4 - Consulter la page dans mes conditions (Priority: P3)

Le visiteur peut lire la page avec le clavier ou un lecteur d'écran, avec son thème clair ou sombre
et ses préférences de mouvement réduit.

**Why this priority**: exigence de la constitution (accessibilité, design adaptatif), mais
indépendante du contenu.

**Independent Test**: naviguer toute la page au clavier seul, puis avec thème sombre et mouvement
réduit activés au niveau système.

**Acceptance Scenarios**:

1. **Given** un visiteur au clavier, **When** il tabule, **Then** tous les éléments interactifs sont
   atteignables dans un ordre logique avec un focus visible.
2. **Given** un système en thème sombre, **When** la page s'affiche, **Then** elle adopte un thème
   sombre lisible.
3. **Given** un système en mouvement réduit, **When** la page s'affiche, **Then** aucune animation
   non essentielle n'est jouée.

---

### Edge Cases

- Que se passe-t-il si l'adresse e-mail n'est pas encore fournie ? La page ne doit jamais être
  publiée avec un lien de contact vide ou factice (voir Assumptions).
- Un lien externe est indisponible : la page reste entièrement utilisable.
- Écran très étroit (≈ 320 px) ou très large : aucun contenu coupé ni défilement horizontal.
- Texte agrandi à 200 % par le visiteur : la lecture et le contact restent possibles.
- JavaScript désactivé : tout le contenu et l'action de contact restent disponibles.
- Navigation vers une adresse inexistante du site : une page d'erreur claire propose de revenir à
  l'accueil.
- Un ancien sous-domaine de test a pointé vers GitHub Pages : son enregistrement DNS
  MUST être supprimé, sinon un tiers pourrait le revendiquer sur son propre site.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: La page MUST présenter, sans défilement, le pseudonyme, le titre professionnel, la
  localisation et une phrase d'accroche.
- **FR-002**: La page MUST proposer une action de contact par e-mail visible dès l'arrivée et
  répétée en fin de page.
- **FR-003**: L'action de contact MUST ouvrir un nouveau message adressé à l'adresse du propriétaire ;
  l'adresse MUST aussi être affichée en clair.
- **FR-004**: La page MUST présenter une synthèse de l'expertise, regroupée par domaines, tirée du CV.
- **FR-005**: La page MUST présenter une sélection d'expériences marquantes (rôle, organisation,
  période, résumé court), la formation et les contributions open source.
- **FR-006**: La page MUST fournir des liens vers les profils externes pertinents (dépôts open
  source, profil pseudonyme) ; aucun lien MUST révéler l'identité réelle (voir FR-017).
- **FR-007**: La page MUST être rédigée en français.
- **FR-008**: La page MUST être entièrement lisible et utilisable sur mobile, tablette et ordinateur.
- **FR-009**: La page MUST respecter le thème (clair/sombre) et la préférence de mouvement réduit du
  système du visiteur.
- **FR-010**: La page MUST être utilisable au clavier et avec un lecteur d'écran (WCAG 2.1 AA).
- **FR-011**: La page MUST publier des métadonnées de partage (titre, description, aperçu) pour un
  rendu correct dans LinkedIn et les moteurs de recherche.
- **FR-012**: La page MUST NOT collecter de données personnelles ni déposer de cookies ; elle MUST NOT
  afficher de bandeau de consentement.
- **FR-013**: Le numéro de téléphone et toute donnée de contact autre que l'e-mail et les liens
  professionnels MUST NOT être publiés.
- **FR-014**: Le site MUST se limiter à cette page d'accueil et à une page d'erreur ; aucune autre
  page n'est incluse.
- **FR-015**: Le site MUST être servi uniquement sous forme de fichiers statiques, sans composant
  serveur, sur GitHub Pages (site utilisateur `k1n0b0n.github.io`), en HTTPS.
- **FR-016**: Les URL canoniques, le plan du site et les aperçus de partage MUST utiliser l'adresse
  publique du site (`https://k1n0b0n.github.io`).
- **FR-017**: Le nom réel du propriétaire MUST NOT apparaître dans la page, ses métadonnées, ses
  données structurées, ses aperçus de partage, son code source publié, l'adresse e-mail de contact,
  le nom de domaine ni les adresses des liens externes.

### Key Entities *(include if feature involves data)*

- **Profil**: identité pseudonyme du propriétaire (pseudonyme, titre, localisation, accroche, liens
  externes).
- **Configuration de contact**: adresse e-mail et URL du site, fournies par l'environnement et non
  par le contenu.
- **Domaine d'expertise**: regroupement de compétences (nom du domaine, liste de compétences).
- **Expérience**: rôle, organisation, période, résumé court, technologies principales.
- **Formation**: diplôme, établissement, période.
- **Contribution open source**: projet, nature de la contribution, lien.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Un visiteur extérieur identifie le pseudonyme, le métier et la spécialité en moins de
  5 secondes après l'ouverture de la page.
- **SC-002**: Depuis n'importe quel point de la page, un visiteur lance un e-mail vers le propriétaire
  en 2 interactions maximum.
- **SC-003**: La page obtient au moins 95 sur 100 sur chacun des quatre indicateurs Lighthouse
  (performance, accessibilité, bonnes pratiques, SEO), sur mobile et sur ordinateur.
- **SC-004**: LCP < 1,5 s, CLS = 0 et INP < 100 ms mesurés sur la page d'accueil.
- **SC-005**: Aucune violation d'accessibilité bloquante ou critique n'est relevée par un audit
  automatisé, et le parcours complet est réalisable au clavier seul.
- **SC-006**: Le partage du lien dans LinkedIn affiche un titre, une description et un aperçu
  corrects.
- **SC-007**: La page ne dépose aucun cookie et n'émet aucune requête vers un tiers de pistage.
- **SC-008**: Une recherche du nom réel et de son nom de famille dans l'ensemble des fichiers
  publiés (pages, métadonnées, images, sitemap) ne renvoie aucune occurrence.

## Assumptions

- Le propriétaire s'exprime sous un pseudonyme ; le contenu est issu de son CV (dossier career-ops),
  sélectionné pour rester synthétique. Employeurs, rôles, villes et périodes sont conservés ; seul
  le nom du propriétaire est retiré. Le pseudonyme est « K1n0b0n ».
- L'adresse e-mail de contact ne doit contenir aucun élément du nom réel (voir FR-017). Elle est
  publique et affichée en clair : il s'agit d'un alias dédié (par exemple
  `contact@kobbo.fr`), redirigé vers la vraie boîte et remplaçable si le spam devient gênant.
- **L'adresse e-mail n'est pas encore fournie** : elle est traitée comme une donnée de configuration
  du site. La publication est conditionnée à sa fourniture ; d'ici là, la page affiche un état
  clairement marqué comme provisoire en développement uniquement.
- Le contact se fait par un simple lien e-mail, sans formulaire : aucun envoi côté serveur, aucune
  donnée collectée, conformément à la simplicité et à la confidentialité demandées.
- La page est en français uniquement ; une version anglaise est hors périmètre.
- Les mesures d'audience sont hors périmètre de cette fonctionnalité.
- L'hébergement est GitHub Pages en site utilisateur (dépôt `k1n0b0n.github.io`) : pas d'en-têtes
  HTTP ni de règles de redirection configurables côté serveur ; le comportement attendu doit être
  obtenu avec des fichiers statiques seuls.
- L'adresse du site est `https://k1n0b0n.github.io`, dérivée du compte GitHub ; aucun domaine
  personnalisé n'est utilisé. Passer plus tard à un domaine personnalisé ne modifierait que la valeur
  de configuration `SITE_URL` et l'ajout d'un fichier `CNAME`.
- Les photographies et visuels sont optionnels ; la page doit rester efficace sans photo.
- Un téléchargement du CV en PDF est hors périmètre pour cette première version.
