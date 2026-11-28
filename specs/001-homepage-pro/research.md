# Research: Page d'accueil professionnelle

Aucune ligne `NEEDS CLARIFICATION` ne subsistait dans le contexte technique. Les décisions ci-dessous
fixent les choix ouverts du plan.

## D1. Framework

- **Decision**: Astro en génération statique.
- **Rationale**: livre du HTML sans JavaScript par défaut (principes I et II) ; collections de contenu
  avec validation Zod intégrée (principe IV) ; déjà maîtrisé et outillé dans `ajat-mairie`.
- **Alternatives considered**: Next.js ou Nuxt (runtime client lourd pour une page éditoriale) ;
  HTML/CSS écrit à la main (aucune validation de contenu ni gestion des métadonnées) ; Eleventy
  (viable, mais pas de typage de contenu natif).

## D2. Contenu et validation

- **Decision**: fichiers YAML dans `src/content`, chargés par des collections Astro et validés par
  Zod ; le build échoue si un champ est invalide.
- **Rationale**: texte modifiable sans toucher au balisage ; erreurs détectées au build, pas en
  production.
- **Alternatives considered**: Markdown/MDX (inutile, pas de rédaction longue) ; CMS headless
  (dépendance et complexité sans besoin).

## D3. Adresse e-mail

- **Decision**: variable d'environnement `PUBLIC_CONTACT_EMAIL`, lue et validée dans `lib/site.ts`. En
  production, son absence ou un format invalide fait échouer le build ; en développement, un
  libellé provisoire explicite est affiché.
- **Rationale**: l'adresse n'est pas encore fournie (spec, Assumptions) ; empêche toute publication
  avec un lien vide. Elle reste publique par nature, ce n'est pas un secret.
- **Alternatives considered**: écrire l'adresse en dur dans le contenu (oblige à la deviner ou à
  publier un faux) ; formulaire avec service d'envoi (clé API, anti-spam, hors périmètre).

## D4. Contact

- **Decision**: lien `mailto:` avec sujet pré-rempli, adresse affichée en clair et sélectionnable,
  boutons en haut et en bas de page.
- **Rationale**: satisfait FR-002 et FR-003 sans JavaScript ni collecte de données.
- **Alternatives considered**: obfuscation de l'adresse par JavaScript (casse FR sans JS et ne
  protège pas réellement du spam) ; bouton « copier » (JavaScript pour un gain mineur, écarté en v1).

## D5. Thème

- **Decision**: thèmes clair et sombre pilotés par `prefers-color-scheme` en CSS pur, sans bouton.
- **Rationale**: aucun JavaScript, aucun risque de flash au chargement (CLS = 0). Le spec exige de
  respecter le thème système, pas d'offrir un choix manuel.
- **Alternatives considered**: sélecteur manuel avec stockage local (JavaScript, risque de flash,
  hors besoin).

## D6. Typographie et visuels

- **Decision**: une ou deux familles de polices auto-hébergées via `@fontsource`, en WOFF2 subsettées
  latin, `font-display: swap`, précharge de la police du titre. Visuels limités à une image Open
  Graph ; portrait optionnel en AVIF/WebP avec dimensions explicites.
- **Rationale**: aucune requête vers un tiers (SC-007), LCP maîtrisé.
- **Alternatives considered**: Google Fonts (requête tierce, RGPD) ; polices système seules
  (retenu comme repli, mais moins distinctif).

## D7. SEO

- **Decision**: métadonnées dans `BaseLayout`, URL canonique construite depuis l'URL du site, Open
  Graph et Twitter Cards, JSON-LD `Person` et `WebSite`, `@astrojs/sitemap`, `robots.txt` statique.
- **Rationale**: couvre le principe V et FR-011. Le JSON-LD `Article` n'est pas nécessaire : il n'y a
  pas de billet.
- **Alternatives considered**: bibliothèque SEO dédiée (dépendance inutile pour une page).

## D8. Tests et gates

- **Decision**:
  - Vitest pour `contact.ts` et les schémas de contenu.
  - Playwright pour les parcours (contenu visible, lien de contact, absence de JS requis, clavier,
    thème sombre, mouvement réduit) et axe pour l'accessibilité.
  - `check-contrast` et `check-images` en scripts de build.
  - Lighthouse CI avec seuil 0,95 sur les quatre catégories, plus assertions LCP, CLS et INP.
- **Rationale**: principes II, III, IV et Quality Gates ; la chaîne existe déjà dans `ajat-mairie`.
- **Alternatives considered**: audits manuels seuls (non reproductibles, ne tiennent pas comme gate).

## D9. Hébergement et déploiement

- **Decision**: GitHub Pages, déployé par un workflow GitHub Actions (artefact Pages officiel) à
  chaque fusion sur `main`, après build et checks. Le fichier `public/CNAME` porte `kinobo.dev`.
- **Rationale**: choix imposé par la clarification ; le workflow réutilise les gates du principe
  « Quality Gates » avant toute publication. GitHub Pages n'accepte ni en-têtes ni redirections
  serveur : tout doit venir des fichiers statiques (FR-015). Les actions tierces sont épinglées par
  SHA.
- **Alternatives considered**: branche `gh-pages` poussée à la main (non reproductible) ; autre
  hébergeur (écarté par le choix de l'utilisateur).

## D9b. Domaine personnalisé

- **Decision**: `kinobo.kobbo.fr` pour l'instant (enregistrement `CNAME` vers `k1n0b0n.github.io.`), `kinobo.dev` à terme, pas encore acheté. Le DNS (enregistrements `A`/`AAAA` du domaine
  apex vers GitHub Pages) et l'option « Enforce HTTPS » sont configurés une fois le domaine acquis.
  Le workflow ne déploie en production qu'une fois le domaine renseigné dans `public/CNAME` et la
  variable `SITE_URL` définie.
- **Rationale**: le `.dev` est dans la liste de préchargement HSTS : HTTPS est imposé par les
  navigateurs, ce qui convient (FR-015). GitHub redirige `*.github.io` vers le domaine
  personnalisé (FR-016) tant que le CNAME est actif.
- **Alternatives considered**: sous-domaine de `kobbo.fr` (fallback si `kinobo.dev` n'est pas
  obtenu : seules `SITE_URL` et `CNAME` changent). Utiliser le domaine d'identité réelle (écarté par
  FR-017).

## D11. Contrôle du pseudonymat

- **Decision**: un script `check-identity` cherche, sans tenir compte de la casse ni des accents,
  les termes interdits dans tout `dist/`, les métadonnées des images (EXIF/XMP) et les noms de
  fichier. La liste vit dans `.identity-denylist` (ignoré par git) en local, et dans un secret GitHub
  Actions en CI. Le script échoue si la liste est vide ou absente en CI.
- **Rationale**: SC-008 doit être vérifiable ; écrire le nom interdit dans le dépôt public
  violerait la règle qu'il vérifie.
- **Alternatives considered**: liste versionnée (fuite du nom) ; relecture manuelle (non
  reproductible). Pour l'historique git, l'auteur des commits est déjà pseudonyme (identité GitHub
  `noreply`) ; ce point est une précaution documentée, pas un script.

## D12. E-mail de contact pseudonyme

- **Decision**: l'adresse fournie plus tard est validée par le build pour son format ; l'absence de
  tout terme de la liste interdite est contrôlée par `check-identity` sur `dist/` (D11), qui couvre
  aussi le lien `mailto:`.
- **Rationale**: FR-017 s'applique à l'adresse ; une erreur est facile à commettre.
- **Alternatives considered**: contrôle humain seul.

## D10. Version de Node

- **Decision**: déclarer `engines.node >= 22` ; le Mac de développement a Node 26, compatible.
- **Rationale**: LTS stable requise par Astro, cohérent avec `ajat-mairie`.
- **Alternatives considered**: épingler une version unique (inutilement restrictif).
