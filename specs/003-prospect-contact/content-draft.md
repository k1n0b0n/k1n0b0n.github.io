# Brouillon des contenus, version 2 (à valider, tâche T004)

Rédigé à partir du CV, des dépôts publics et de `research.md` (D6, D7). Aucun fait absent de ces sources, aucun client, chiffre ni témoignage inventé, aucun client nommé.

**Voix retenue** : première personne, phrases concrètes, un parti pris par texte (le besoin avant le code, reprendre plutôt que jeter, construire pour durer). Pas de vocabulaire de plaquette.

**?** = à compléter ou trancher par vous. Les longueurs respectent les limites de `data-model.md`.

## 1. Identité (`profile.yaml`)

- `name` : Maxime S.
- `title` : Ingénieur logiciel fullstack (inchangé)
- `tagline` (offre de l'accueil) : « Votre besoin d'abord, le code ensuite : je conçois des logiciels sur-mesure, à Bordeaux ou à distance. »
- `identityLine` : « Maxime S., ingénieur logiciel fullstack à Bordeaux : plus de quinze ans à livrer et à faire évoluer des applications web en Laravel, Symfony et Vue.js. »
- `knowsAbout` (9) : PHP, Laravel, Symfony, API Platform, Vue.js, TypeScript, Clean architecture, REST et OAuth2, Développement assisté par IA
- `links` : GitHub (existant) ; « Profil LinkedIn » → https://www.linkedin.com/in/maximesn/

## 2. Offre (`offer.yaml`)

- `headline` : « Votre besoin d'abord, le code ensuite : je conçois des logiciels sur-mesure, à Bordeaux ou à distance. »
- `openness` : « Ouvert à une mission, ou simplement à un échange pour en parler. »
- `modes` : « À distance, où que vous soyez » ; « Sur site à Bordeaux et alentours »
- `validUntil` : **?** une date de fin (ex. 2027-03-31) ou aucune.

## 3. Services (`services.yaml`, 3)

1. **Applications métier sur-mesure**
   - Besoin : « Un outil qui épouse votre façon de travailler, imaginé avec ceux qui s'en serviront, et non un logiciel sur étagère qu'il faut contourner. »
   - Livrables : Ateliers avec les futurs utilisateurs ; Application web Laravel, Symfony ou Vue.js ; Tests automatisés et documentation
2. **Reprise et évolution d'un existant**
   - Besoin : « Votre application est en service mais devient fragile ou pénible à faire évoluer : je la remets d'aplomb par étapes, sans repartir de zéro. »
   - Livrables : Lecture du code et diagnostic ; Évolution par petites étapes, sans interruption ; Migration d'un module à la fois
3. **Architecture et mise en production**
   - Besoin : « Des fondations qui tiennent : API, échanges entre vos applications, code vérifié à chaque changement, déploiement automatisé. »
   - Livrables : API REST sécurisée par OAuth2 ; Flux entre applications (API, files de messages, webhooks) ; Intégration et déploiement continus

## 4. Réalisations (`achievements.yaml`, 3 : **?** résultats à compléter)

1. **Une API mobile remplacée sans rien casser** (CV, anonymisé)
   - Besoin : « Plusieurs applications mobiles en service dépendaient d'une API vieillissante qu'il fallait remplacer. »
   - Action : « J'ai conçu une API REST sécurisée par OAuth2 et réécrit la couche modèle, en gardant la base de données telle quelle pour ne casser aucune application. »
   - Résultat : « Les applications ont continué de fonctionner pendant toute la migration. » **? ajoutez une durée ou un volume si vous en avez de vérifiés**
   - Preuve : aucune (mission privée)
2. **Un prototype fragile devenu exploitable** (CV, anonymisé)
   - Besoin : « Un prototype avait accumulé une dette technique qui freinait toute évolution. »
   - Action : « J'ai restructuré l'application sans la réécrire entièrement, en changeant le noyau : un visualiseur PDF avec tracés et prise de mesures. »
   - Résultat : « Un visualiseur utilisable sur tablette tactile, sur une base remise d'aplomb. » **?**
   - Preuve : aucune (mission privée)
3. **Les transports en commun en direct, sur une carte** (dépôt public `balise`)
   - Besoin : « Voir où sont les véhicules d'un réseau de transport public, en direct. »
   - Action : « J'ai tout conçu et réalisé de bout en bout : lecture de flux temps réel ouverts, traitement, puis carte interactive (Laravel, Livewire, MapLibre). »
   - Résultat : « Un projet open source dont le code est consultable. » **? ajoutez l'adresse d'une démo en ligne si elle existe**
   - Preuve : « Voir le code sur GitHub » → https://github.com/k1n0b0n/balise

Autres candidats tirés du CV, si vous préférez : application de suivi d'une flotte d'objets connectés en temps réel (NDA), carte de suivi de coursiers, référentiel de contacts avec recherche tolérante aux fautes de frappe, pratique de l'UX installée dans une équipe de développeurs (le client a recruté un spécialiste).

## 5. Projets et contributions (`open-source.yaml`, une phrase propre à chacun)

- balise : « Pour voir en direct où circulent les véhicules d'un réseau de transport. »
- maillon : « Pour savoir comment aller d'une porte à l'autre à Bordeaux, vélo à bord compris. »
- ajat-mairie : « Un site de mairie que les élus mettent à jour eux-mêmes, accessible et sobre, bénévolat compris. »
- les-profondeurs : « Pour explorer un donjon depuis son téléphone : un jeu jouable dans le navigateur. » **?** `demoUrl` : https://k1n0b0n.github.io/les-profondeurs
- macparakeet : « J'ai appris à l'application à reconnaître qui parle dans un enregistrement. »
- FluidAudio : « Deux correctifs fusionnés qui évitent de fausses détections dans le traitement audio hors ligne. »

## 6. Contact (`contact.yaml`)

- Titre de section : « Parlons de votre projet »
- `responseTime` : « Sous 48 heures ouvrées »
- Étapes (3) :
  - **Échange** : « On se parle de votre besoin, de vos utilisateurs et de ce qui coince aujourd'hui. »
  - **Cadrage** : « On fixe le périmètre, les contraintes et l'échéance, avant d'écrire une ligne de code. »
  - **Proposition** : « Vous recevez une proposition claire, que nous ajustons ensemble. »
- `subject` : « Proposition de mission »
- `bodyPrompts` : « Bonjour, » ; « Voici mon projet : » ; « Ce que j'en attends : » ; « Pour quand : » ; « Budget, même approximatif : » ; « Pour me joindre : »
- Boutons : « Proposer une mission » (principal), « Me contacter » (en-tête)

## 7. Métadonnées

- Titre : « Maxime S. : développeur fullstack à Bordeaux, missions Laravel, Symfony, Vue.js »
- Description : « Développeur fullstack à Bordeaux ou à distance : logiciels sur-mesure en Laravel, Symfony et Vue.js, clean architecture, depuis 2010. »
- « freelance » : non utilisé.

## Ce qui a changé par rapport à la première version

- L'offre dit l'ordre de travail (besoin, puis code) au lieu d'une formule neutre.
- Les services parlent du problème du client (« logiciel sur étagère qu'il faut contourner », « fragile ou pénible à faire évoluer ») au lieu de noms de prestations.
- Les réalisations passent à la première personne et disent ce qui n'a pas été cassé.
- Chaque projet répond à « pour quoi faire ? », et la phrase des contributions raconte ce qui a changé pour l'utilisateur.
- Les étapes de contact promettent un engagement concret (« avant d'écrire une ligne de code »).

## Questions pour vous

1. Les trois réalisations conviennent-elles ? Quels résultats vérifiés ajouter ?
2. Existe-t-il une démo en ligne de `balise` ou `maillon` ?
3. Une date de fin pour la mention d'ouverture, ou aucune ?
4. Le ton « je » direct vous convient-il, ou plus sobre ?
