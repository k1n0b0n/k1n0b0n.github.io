# Kobbo Constitution

Portfolio et site professionnel d'ingénieur web.

## Core Principles

### I. Simplicité d'abord (YAGNI)
Le rendu statique (SSG) ou hybride léger MUST être le choix par défaut. Aucun JavaScript côté
client MUST être introduit pour du contenu purement éditorial ou de présentation, hors l'exception
encadrée ci-dessous. Les composants serveur/statiques MUST être la norme ; l'interactivité client
MUST être réservée aux composants qui l'exigent réellement (filtres dynamiques, changement de
thème).

Exception encadrée (motif décoratif interactif) : un script client peut ajouter des réactions du
visiteur (clic, indice au survol) à un motif purement décoratif et choisir à chaque affichage une
variante de ce motif, aux conditions cumulatives suivantes.

- Le script MUST être propre au site (en ligne ou servi par lui), sans dépendance ni ressource
  tierce, et peser au plus 1 Ko avant compression.
- Le contenu éditorial et la navigation MUST rester complets et identiques sans lui (amélioration
  progressive) ; le motif MUST avoir un état par défaut complet sans script.
- Le script MUST être inerte lorsque `prefers-reduced-motion` est actif.
- Le script MUST NOT charger plus d'un fichier supplémentaire du site (la variante du motif).
- Le budget du principe IX (150 Ko, 10 requêtes) et les seuils du principe II MUST rester respectés.
- Le coût du script (poids, CPU, requêtes) MUST être mesuré et consigné dans la déclaration de
  sobriété.
- Tout autre usage de JavaScript pour la présentation MUST NOT être introduit.

Justification : un portfolio d'ingénieur démontre la maîtrise technique par la sobriété et la
rapidité, pas par la sur-ingénierie ; l'exception, bornée et mesurée, donne au motif de l'accueil
un caractère vivant (spec 004) sans rien retirer au contenu ni au budget.

### II. Performance et Core Web Vitals (budget strict)
Chaque page MUST atteindre un score Lighthouse ≥ 95 en Performance, Accessibilité, Bonnes
Pratiques et SEO. Les seuils suivants MUST être respectés : LCP < 1,5 s, CLS = 0, INP < 100 ms.

- Les images MUST utiliser un format moderne (WebP/AVIF), porter des attributs `width` et `height`
  explicites et être chargées en `lazy` sous la ligne de flottaison.
- Aucune bibliothèque lourde MUST être ajoutée sans justification écrite de son poids dans le bundle.

Justification : la performance est la première vitrine de la qualité d'ingénierie.

### III. Accessibilité (RGAA niveau AA) et sémantique HTML
Le site MUST être conforme au RGAA (référentiel général d'amélioration de l'accessibilité), niveau
AA, ce qui inclut le niveau WCAG 2.1 AA. Le RGAA ne s'impose pas légalement à ce site privé ; il est
retenu comme exigence du projet.

- Le balisage MUST utiliser les éléments HTML5 sémantiques (`<header>`, `<main>`, `<nav>`,
  `<article>`, `<section>`, `<footer>`), avec une langue déclarée, un titre de page unique et des
  titres hiérarchisés.
- La navigation MUST être entièrement utilisable au clavier, avec des indicateurs de focus visibles
  qu'aucun élément fixe ne masque, et un lien d'évitement.
- Le contraste du texte courant MUST être ≥ 4,5:1 et celui des composants d'interface ≥ 3:1, en mode
  clair comme en mode sombre ; l'information MUST NOT être portée par la couleur seule.
- Le contenu MUST rester lisible et complet à 200 % d'agrandissement du texte, à 320 px de large,
  avec un espacement du texte modifiable et en mode de contraste forcé.
- Les images informatives MUST avoir un `alt` descriptif ; les images décoratives MUST avoir
  `alt=""` ou être masquées aux technologies d'assistance.
- Une déclaration d'accessibilité MUST figurer sur le site : état de conformité, date de
  l'évaluation, méthode, limites connues, moyen de signaler un défaut et voies de recours.
- Les critères RGAA applicables MUST être vérifiés avant livraison par un audit automatisé (axe) et
  une revue manuelle (clavier, lecteur d'écran), dont le résultat alimente la déclaration.

Justification : standard professionnel non négociable, qui améliore aussi le SEO et l'expérience
globale ; le RGAA est le référentiel français de référence.

### IV. Typage fort et qualité du code
TypeScript MUST être en `strict: true`, sans `any` implicite ni explicite.

- Les données externes (CMS, fichiers Markdown/MDX, variables d'environnement) MUST être validées par des schémas
  typés (ex. Zod).
- Les composants MUST être petits, réutilisables et à responsabilité unique.
- Le linting et le formatage MUST passer sans erreur avant tout commit.

Justification : maintenabilité à long terme et suppression des erreurs d'exécution évitables.

### V. SEO technique et découvrabilité
Chaque page publique MUST être indexable, auto-descriptive et optimisée pour le partage social.

- Chaque page MUST porter `<title>`, `<meta name="description">`, URL canonique, Open Graph et
  Twitter Cards dynamiques.
- `sitemap.xml` et `robots.txt` MUST être générés automatiquement.
- Les données structurées JSON-LD MUST être présentes : `Person`, `WebSite`, et `Article` pour les
  billets techniques.

Justification : le site est le point d'entrée principal pour recruteurs, clients et pairs.

### VI. Sécurité et protection des données (RGPD)
Aucun secret MUST être exposé côté client ; la collecte de données personnelles MUST être minimale
(Privacy by Design).

- Les clés API (envoi d'e-mails, webhooks) MUST rester côté serveur ou dans des variables
  d'environnement.
- Le site MUST NOT comporter de formulaire de contact ni de traitement serveur de messages : le
  contact MUST passer par un lien `mailto:` dont l'adresse est affichée en clair. Tout ajout d'un
  formulaire MUST d'abord faire l'objet d'un amendement de cette constitution.
- La mesure d'audience MUST utiliser un outil sans cookies conforme RGPD (ex. Plausible, Umami),
  de sorte qu'aucune bannière de cookies ne soit nécessaire.

Justification : protéger l'infrastructure et respecter la vie privée des visiteurs.

### VII. Design system et responsive
L'approche MUST être Mobile-First et respecter `prefers-color-scheme` et `prefers-reduced-motion`.

- Le design system MUST reposer sur des tokens CSS cohérents (espacements, typographie, couleurs).
- Les animations complexes MUST être désactivées lorsque `prefers-reduced-motion` est actif.

Justification : lisibilité irréprochable sur mobile (consultation fréquente depuis un lien LinkedIn
ou CV) comme sur grand écran.

### VIII. Documentation à jour
La documentation MUST être tenue à jour dans la même PR que le changement qui la rend obsolète.

- Le `README.md` MUST décrire l'installation de Spec Kit (version épinglée), le lancement du projet
  en local, les commandes de build et de test, et les variables d'environnement requises.
- Toute modification de comportement, de commande, de configuration ou d'architecture MUST mettre à
  jour la documentation concernée.
- Les fichiers générés par Spec Kit (`.claude/skills`) MUST rester non versionnés ; leur
  réinstallation MUST être documentée.

Justification : une documentation périmée est pire qu'une documentation absente, et un portfolio
d'ingénieur est jugé aussi sur sa reproductibilité.

### IX. Écoconception et sobriété (RGESN)
Le site MUST respecter le RGESN (référentiel général d'écoconception de services numériques),
appliqué avec proportion à un site statique. Le RGESN ne s'impose pas légalement à ce site privé ; il
est retenu comme exigence du projet.

- Les contenus et fonctionnalités MUST se limiter à ce qui sert l'objectif du site ; aucune vidéo ni
  lecture automatique ; aucun motif trompeur.
- Aucun script ni service tiers MUST être chargé ; les polices, images et icônes MUST être servies
  par le site lui-même, en nombre et en poids limités.
- Le chargement initial d'une page MUST transférer au plus 150 Ko, en au plus 10 requêtes, dont aucune
  vers un tiers. Une page qui dépasse ce budget MUST faire l'objet d'une dérogation écrite (workflow).
- Le contenu MUST rester accessible sans JavaScript et se dégrader proprement sur un navigateur ou un
  appareil ancien.
- Une déclaration de sobriété MUST accompagner la déclaration d'accessibilité : état de conformité au
  RGESN, date, méthode et mesure EcoIndex (classe A visée), relevée après chaque changement majeur.

Justification : la sobriété est une qualité d'ingénierie, réduit l'impact environnemental et
améliore la performance perçue.

## Quality Gates

Aucune fonctionnalité n'est terminée tant que les vérifications automatisées ne passent pas :

- Le build de production MUST s'achever sans avertissement ni erreur de type.
- Les tests unitaires MUST couvrir la logique métier (validation des schémas de contenu et de
  la configuration, construction du lien de contact, tri/filtrage de projets).
- Des tests E2E MUST couvrir les parcours critiques (navigation, accès au contact par e-mail via le lien `mailto:`).
- Les seuils des principes II et III MUST être vérifiés (Lighthouse ≥ 95, RGAA AA : axe et revue
  manuelle).
- Le budget du principe IX (poids, requêtes, absence de tiers) MUST être contrôlé automatiquement ;
  la revue RGESN MUST être consignée dans la déclaration de sobriété.
- La documentation MUST refléter le changement livré (principe VIII).

## Workflow de développement

- Les commits MUST suivre Conventional Commits, en mode impératif.
- Aucun code commenté mort, `console.log` ni `var_dump` MUST subsister dans un commit.
- Toute dérogation à un principe MUST être justifiée par écrit dans la spec ou la PR concernée.

## Governance

Cette constitution prévaut sur toute autre pratique du projet.

- **Amendement** : toute modification MUST passer par `/speckit-constitution`, être documentée
  (motif, principes touchés) et relue avant fusion.
- **Versionnage** (SemVer) : MAJOR pour un retrait ou une redéfinition incompatible d'un principe ;
  MINOR pour un principe ou une section ajouté ou matériellement étendu ; PATCH pour une
  clarification ou correction de forme.
- **Conformité** : chaque spec, plan et revue de PR MUST vérifier le respect des principes, y compris le RGAA
  (principe III) et le RGESN (principe IX) ; toute
  complexité ajoutée MUST être justifiée au regard du principe I.

**Version**: 1.4.0 | **Ratified**: 2026-11-28 | **Last Amended**: 2026-11-30
