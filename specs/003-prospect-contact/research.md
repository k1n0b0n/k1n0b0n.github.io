# Research: Convertir les visiteurs en demandes de mission

Décisions techniques et éditoriales. Aucune inconnue technique restante : tout se fait avec la pile existante.

## D1. Nom public « Maxime S. »

- **Decision**: le champ `Profile.pseudonym` devient `Profile.name` (≤ 40 caractères) ; valeur
  « Maxime S. ». Toutes les occurrences affichées (h1, title, marque, 404, OG, JSON-LD, pied de page) lisent
  ce champ. L'identifiant GitHub `k1n0b0n` et les URL de dépôts ne changent pas.
- **Rationale**: une seule source de vérité, un seul changement à tester ; décision de l'utilisateur
  (clarification du 2026-11-29).
- **Alternatives considered**: remplacement textuel partout (fragile) ; garder `pseudonym` comme nom de
  champ (trompeur).

## D2. Contrôle d'identité redéfini

- **Decision**: `.identity-denylist` et le secret CI `IDENTITY_DENYLIST` perdent le terme du prénom et
  gardent le nom de famille complet et tout autre terme sensible ; `check-identity` continue de scanner
  `dist/` (termes, numéros de téléphone). Un test garantit que « Maxime S. » passe et que le nom complet
  échoue. L'utilisateur lance la mise à jour du secret (`gh secret set`), non faite automatiquement.
- **Rationale**: FR-020 ; sans cette mise à jour, la CI échouerait sur le prénom.
- **Alternatives considered**: supprimer le contrôle (perd la protection du nom complet, du téléphone et
  des adresses) ; l'étendre à une liste d'autorisation (complexité inutile).

## D3. Message pré-rempli

- **Decision**: `buildMailto(email, subject, body)` encode l'objet et un corps de canevas en
  `encodeURIComponent` (retours à la ligne `%0A`). Le canevas (contexte, objectif, échéance, budget
  indicatif) vient de `contact.yaml`, au plus 600 caractères une fois encodé en clair, pour rester sous les
  limites des clients de messagerie. Un test vérifie l'encodage des accents et la longueur.
- **Rationale**: le principe VI impose `mailto:` sans formulaire ; le canevas remplace la page blanche.
- **Alternatives considered**: formulaire (interdit sans amendement) ; lien de prise de rendez-vous tiers
  (service externe, interdit).

## D4. Contenus : collections dédiées

- **Decision**: `offer.yaml` (1 entrée), `services.yaml` (3 à 4), `achievements.yaml` (≥ 3), `contact.yaml`
  (1 entrée). `openSource.contribution` devient une phrase de valeur propre à chaque projet ; `demoUrl`
  optionnel. Les réalisations sont rédigées à partir du CV et des dépôts et **validées par l'utilisateur
  avant publication** (clarification). Les réalisations sous confidentialité n'ont aucun champ client.
- **Rationale**: texte éditable sans toucher aux composants ; validation Zod au build ; cohérent avec le
  reste du site.
- **Alternatives considered**: textes en dur dans les composants (non éditables, non testables).

## D5. Référencement : une source, plusieurs sorties

- **Decision**: `src/lib/seo.ts` construit titre, description et JSON-LD (`Person` avec `@id`, `knowsAbout`,
  `homeLocation`, `alumniOf`, `sameAs` GitHub et LinkedIn ; `ProfilePage` ; `WebSite`) depuis le contenu ;
  `src/lib/llms.ts` construit `llms.txt` depuis le même contenu ; `robots.txt` déclare explicitement les
  robots d'assistants (GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, Claude-SearchBot, PerplexityBot,
  Google-Extended) en `Allow`. Pas d'`alternateName` lié au domaine de messagerie.
- **Rationale**: cohérence entre ce qu'un moteur et un assistant lisent ; aucun fait absent du contenu
  visible (FR-015).
- **Alternatives considered**: JSON-LD écrit à la main (dérive) ; `llms-full.txt` et pages dédiées
  (contenu trop maigre, YAGNI) ; interdire les robots d'assistants (contraire à l'objectif de visibilité).

## D6. Le mot « freelance » dans les métadonnées

- **Decision**: ne pas l'utiliser au départ. Title : « Maxime S. — Développeur fullstack à Bordeaux :
  missions Laravel, Symfony, Vue.js ». Description : « Développeur fullstack à Bordeaux ou à distance :
  logiciels sur-mesure en Laravel, Symfony et Vue.js, clean architecture, depuis 2010. » L'ajout de
  « freelance » est un dernier recours, décidé après observation de l'indexation, et consigné avec sa
  justification (clarification).
- **Rationale**: respecter la préférence de l'utilisateur ; les formulations « missions » et « à Bordeaux
  ou à distance » portent déjà l'intention de recherche.
- **Alternatives considered**: « freelance » d'emblée (rejeté par l'utilisateur sauf nécessité).

## D7. Textes proposés (à valider avant publication)

Inspirés du ton des deux références, sans reprise de phrase.

- Offre (accueil) : « Je conçois des logiciels sur-mesure pour votre besoin, à Bordeaux ou à distance. »
- Ouverture : « Ouvert à une mission ou à un échange. » Modes : « À distance », « Sur site à Bordeaux ».
- Bouton principal : « Proposer une mission » ; bouton d'en-tête : « Me contacter ».
- Contact : titre « Parlons de votre projet » ; délai « Sous 48 heures ouvrées » ; déroulé « Échange »,
  « Cadrage », « Proposition ».
- Objet du message : « Proposition de mission ». Canevas : contexte, objectif, échéance, budget indicatif.
- Services (3) : applications métier sur-mesure ; reprise et évolution d'un existant ; architecture et mise
  en production.

## D8. Favicon et balises de partage

- **Decision**: `public/favicon.svg` (la tuile de la marque, en une couleur adaptée aux deux thèmes via
  `prefers-color-scheme` dans le SVG), `<link rel="icon">`, `theme-color` clair et sombre,
  `color-scheme`, `og:site_name`, `og:image:alt`, `twitter:image:alt`. L'icône tactile Apple est écartée
  (requête supplémentaire non justifiée). Aucun canonical quand `noindex`.
- **Rationale**: supprime la requête 404 parasite et complète les aperçus, pour une requête de moins de
  1 Ko.
- **Alternatives considered**: `favicon.ico` + PNG multiples (plus de requêtes, de poids).

## D9. Plan du site et navigation

- **Decision**: `sitemap({ lastmod: <date de build> })` ; navigation : Services, Réalisations, Expertise,
  Parcours, Projets et le bouton de contact ; ordre des sections dans `contracts/ui-contract.md`.
- **Rationale**: signal de fraîcheur honnête ; accès direct aux nouvelles sections.
- **Alternatives considered**: `lastmod` fixe (périme) ; pages dédiées (contenu insuffisant).

## D10. Déclaration d'accessibilité

- **Decision**: la mise à jour dépend de la revue manuelle (tâche T044 de la spec 002), faite par
  l'utilisateur. Cette fonctionnalité ajoute le lien vers la mesure EcoIndex (`Declaration.ecoIndexUrl`) et
  retire les formules provisoires dès que la revue est faite.
- **Rationale**: FR-014 ; aucun état « total » sans revue.
- **Alternatives considered**: affirmer la conformité sans revue (interdit).
