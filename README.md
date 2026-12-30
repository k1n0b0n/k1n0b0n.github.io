# Maxime S.

Site professionnel d'ingénieur logiciel : une page d'accueil statique en français, publiée sous le
nom public « Maxime S. » sur GitHub Pages : `https://k1n0b0n.github.io`.

Les règles du projet sont dans [`.specify/memory/constitution.md`](.specify/memory/constitution.md).
La spécification, le plan et les tâches sont dans [`specs/001-homepage-pro/`](specs/001-homepage-pro/).

## Développement

Prérequis : Node.js ≥ 22 et npm.

```sh
npm install
cp .env.example .env
npm run dev
```

Variables d'environnement (voir `.env.example`) :

| Variable               | Rôle                                                    | Obligatoire |
| ---------------------- | ------------------------------------------------------- | ----------- |
| `PUBLIC_CONTACT_EMAIL` | Adresse affichée et cible du lien `mailto:`             | Production  |
| `SITE_URL`             | URL du site (`https://…`) : canonique, sitemap, aperçus | Production  |

Sans ces valeurs, `npm run dev` affiche un libellé provisoire à la place du contact. Le build de
production échoue si l'une manque ou est invalide : rien ne peut être publié avec un contact vide.

### Commandes

| Commande                                       | Effet                                                                                                                              |
| ---------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `npm run dev`                                  | Serveur de développement                                                                                                           |
| `npm run build`                                | Build de production dans `dist/`                                                                                                   |
| `npm run check`                                | Toutes les vérifications : lint, format, types, tests, build, contrastes, budget, images, identité, E2E                            |
| `npm test`                                     | Tests unitaires (Vitest)                                                                                                           |
| `npm run test:e2e`                             | Tests E2E (Playwright) sur `dist/` déjà construit                                                                                  |
| `npm run lhci`                                 | Lighthouse CI mobile et bureau (seuil 0,95, LCP, CLS, TBT, poids)                                                                  |
| `npm run test:e2e:firefox` / `test:e2e:webkit` | Tests du pavage et de son mouvement dans Firefox ou WebKit (exécutés aussi en CI)                                                  |
| `npm run measure:motif`                        | Coût du pavage forme par forme (Chromium, processeur ralenti) ; `-- --ecrire` met à jour `specs/004-visual-identity/revue/cout.md` |

`npm run check` construit avec des valeurs **fictives** (`test@example.invalid`,
`https://example.invalid`) : les tests ne dépendent jamais des vraies valeurs. Il faut les
navigateurs Playwright : `npx playwright install chromium` ; Firefox et WebKit (`npx playwright install
firefox webkit`) servent aux commandes `test:e2e:firefox` et `test:e2e:webkit`, lancées aussi par la CI.
L'INP n'est pas mesurable en laboratoire : le TBT sert d'approximation, l'INP réel se mesure après
déploiement.

### Contenu

Le texte du site est dans `src/content/*.yaml` (profil, messages clés, expertise, principes,
expériences, formation, projets et contributions, déclaration). Il est validé au build par des schémas Zod (`src/lib/schemas.ts`) : une erreur de contenu
fait échouer le build. Les couleurs sont des jetons dans `src/styles/tokens.css`, réglés
séparément pour les thèmes clair et sombre (`prefers-color-scheme`, sans bascule ni JavaScript).

### Design, accessibilité et sobriété

- La direction visuelle actuelle est « calque viridian » (spec 004) : papier teinté de vert, encre vert très sombre,
  accent vert profond, police Instrument Sans seule, pavage de Truchet animé à l'accueil, tuile reprise comme
  signature (glyphe de titre, plaques, bandeau teinté, frises en arcs concentriques). Elle est décrite dans
  `specs/004-visual-identity/` ; la direction précédente (plan d'architecte, Geist) reste consignée, avec une
  note datée, dans `specs/002-site-redesign/design-direction.md`.
- `scripts/check-budget.mjs` vérifie le budget de la page d'accueil : 150 Ko, 10 requêtes, aucun
  tiers, une police.
- Le site vise le RGAA niveau AA et le RGESN. La déclaration d'accessibilité et de sobriété est dans
  `src/content/declaration.yaml` et s'affiche dans les pages `/accessibilite/` et `/ecoconception/`, liées depuis le pied de page : le RGAA reste à
  `none` (« non conforme ») tant qu'aucun audit complet n'a été mené, comme le référentiel le demande, et un état ne
  passe à `total` qu'après la revue manuelle (clavier, lecteur d'écran, 200 %, contraste forcé).
- Le pavage de l'accueil est généré au build par `src/lib/truchet/` (graines fixes, dix formes : carré,
  hexagone, triangle). La page n'embarque que l'hexagone à 2 sections ; les neuf autres sont des fichiers
  statiques `dist/motif/<forme>.html`, dont **un seul** est chargé, tiré au hasard à chaque affichage.
  Les sources du banc d'essai qui a servi à les concevoir sont dans `specs/004-visual-identity/banc/`.
- Un seul script, en ligne et de 1 Ko au plus (`src/scripts/motif.js`, minifié au build par
  `src/lib/motif-script.ts`), gère le tirage de la forme, le cran au clic et l'indice au survol. C'est
  l'exception encadrée du principe I de la constitution (v1.4.0) : le contenu et la navigation n'en dépendent
  pas, il est inerte avec « réduire les animations » et `scripts/check-budget.mjs` le contrôle (taille, un
  seul fichier chargé, budget du pire cas). Sans lui, la forme par défaut s'affiche, complète.
- Mouvement : arrivée de moins de 5 secondes, puis mouvement seulement quand le visiteur agit (survol, clic,
  appui, défilement sur tactile). Tout est coupé avec « réduire les animations », arrivée comprise. Les
  tests du mouvement imposent la forme en remplaçant `Math.random` (`tests/e2e/motif.spec.ts`).

## Identité

Le nom public est « Maxime S. » (celui du profil LinkedIn, lui aussi publié). Ne doivent apparaître
nulle part : le nom de famille complet, un numéro de téléphone, une adresse postale, une photo.

- La liste des termes interdits n'est **jamais versionnée** : fichier local `.identity-denylist`
  (ignoré par git, un terme par ligne) et secret GitHub Actions `IDENTITY_DENYLIST`.
- Les noms des clients sous confidentialité vont dans cette même liste, en local et dans le secret.
- `scripts/check-identity.mjs` les cherche dans `dist/` (contenu, noms de fichiers, métadonnées
  d'images) et détecte aussi les numéros de téléphone. En CI, une liste absente ou vide fait échouer.
- L'identifiant GitHub `k1n0b0n` et les adresses de dépôts ne changent pas ; les commits utilisent
  l'adresse `…@users.noreply.github.com`.

## Contact

Pas de formulaire : un lien `mailto:` et l'adresse en clair. Utiliser un **alias dédié** sur le
domaine à toi (par exemple `contact@kobbo.fr`), redirigé vers la vraie boîte et remplaçable si
le spam devient gênant.

L'ouverture aux missions peut porter une date de fin (`validUntil` dans `offer.yaml`). Elle est évaluée au
build : une fois la date passée, relancer le workflow à la main (_Run workflow_) pour masquer la phrase.

Le bouton « Contactez-moi » ouvre un message déjà rédigé (objet et canevas de
`src/content/contact.yaml`). Offre, services, réalisations et canevas se modifient dans
`src/content/{offer,services,achievements,contact}.yaml` : aucun fait, chiffre ni client ne doit
y figurer sans avoir été vérifié (les clients sous confidentialité ne sont jamais nommés).

## Référencement

Titre, description et données structurées (`Person`, `WebSite`, `ProfilePage`) sont construits
depuis le contenu par `src/lib/seo.ts`. `/llms.txt` (synthèse pour assistants IA, `src/lib/llms.ts`),
`/robots.txt` (robots d'assistants autorisés), `public/favicon.svg` et le plan du site avec
`lastmod` sont générés au build. Le mot « freelance » n'est pas utilisé ; sa décision est consignée
dans `specs/003-prospect-contact/research.md` (D6).

## Hébergement : GitHub Pages (site utilisateur)

Le site est la page GitHub de `k1n0b0n` : le dépôt s'appelle `k1n0b0n.github.io` et le site est
servi à `https://k1n0b0n.github.io`, avec un certificat HTTPS fourni par GitHub. Aucun domaine
personnalisé, aucun DNS à configurer.

Le workflow `.github/workflows/deploy.yml` vérifie (`npm run check`, `npm run lhci`) puis déploie
`dist/` à chaque fusion sur `main`.

1. **Dépôt GitHub** : nommé `k1n0b0n.github.io`, public. Settings → Pages → _Source_ :
   **GitHub Actions**, sans domaine personnalisé.
2. **Variables** (Settings → Secrets and variables → Actions → _Variables_) : `SITE_URL`
   (`https://k1n0b0n.github.io`) et `PUBLIC_CONTACT_EMAIL`. **Secret** : `IDENTITY_DENYLIST`
   (`gh secret set IDENTITY_DENYLIST < .identity-denylist`).

Si `SITE_URL` ou `PUBLIC_CONTACT_EMAIL` manque, le build de déploiement échoue et rien n'est publié.

**Pas d'enregistrement DNS résiduel** : tout `CNAME` créé pour un essai de domaine personnalisé et
resté vers `k1n0b0n.github.io` doit être supprimé, sinon un tiers pourrait revendiquer ce
sous-domaine.

**Passer plus tard à un domaine personnalisé** : ajouter `public/CNAME`, renseigner le domaine dans
Settings → Pages, créer l'enregistrement DNS correspondant et changer la variable `SITE_URL`.

GitHub Pages ne permet ni en-têtes HTTP ni règles serveur : tout le comportement vient des fichiers
statiques.

## Spec Kit

Le projet suit le workflow [Spec Kit](https://github.com/github/spec-kit). Les skills
`.claude/skills/speckit-*` sont générés et non versionnés : ils se réinstallent après un clone.

Version utilisée : `1.4.6.dev0` (voir `.specify/init-options.json`).

```sh
uv tool install specify-cli --from git+https://github.com/github/spec-kit.git
specify init --here --integration claude
```

Workflow : `/speckit-constitution` → `/speckit-specify` → `/speckit-plan` → `/speckit-tasks` →
`/speckit-implement`.
