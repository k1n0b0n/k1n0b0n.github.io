# Kinobo

Site professionnel d'ingénieur logiciel : une page d'accueil statique en français, publiée sous le
pseudonyme « Kinobo » sur GitHub Pages (`kinobo.kobbo.fr`, puis `kinobo.dev`).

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

| Commande           | Effet                                                                                           |
| ------------------ | ----------------------------------------------------------------------------------------------- |
| `npm run dev`      | Serveur de développement                                                                        |
| `npm run build`    | Build de production dans `dist/`                                                                |
| `npm run check`    | Toutes les vérifications : lint, format, types, tests, build, contrastes, images, identité, E2E |
| `npm test`         | Tests unitaires (Vitest)                                                                        |
| `npm run test:e2e` | Tests E2E (Playwright) sur `dist/` déjà construit                                               |
| `npm run lhci`     | Lighthouse CI mobile et bureau (seuil 0,95, LCP, CLS, TBT, poids)                               |

`npm run check` construit avec des valeurs **fictives** (`test@example.invalid`,
`https://example.invalid`) : les tests ne dépendent jamais des vraies valeurs. Il faut les
navigateurs Playwright : `npx playwright install chromium` (Firefox en option avec `E2E_FIREFOX=1`).
L'INP n'est pas mesurable en laboratoire : le TBT sert d'approximation, l'INP réel se mesure après
déploiement.

### Contenu

Le texte du site est dans `src/content/*.yaml` (profil, expertise, expériences, formation, open
source). Il est validé au build par des schémas Zod (`src/lib/schemas.ts`) : une erreur de contenu
fait échouer le build. Les couleurs sont des jetons dans `src/styles/tokens.css`.

## Pseudonymat

Le nom réel ne doit apparaître nulle part : ni dans le code, ni dans les fichiers publiés, ni dans
l'adresse e-mail, ni dans le domaine, ni dans les liens, ni dans l'historique git.

- La liste des termes interdits n'est **jamais versionnée** : fichier local `.identity-denylist`
  (ignoré par git, un terme par ligne) et secret GitHub Actions `IDENTITY_DENYLIST`.
- `scripts/check-identity.mjs` les cherche dans `dist/` (contenu, noms de fichiers, métadonnées
  d'images) et détecte aussi les numéros de téléphone. En CI, une liste absente ou vide fait échouer.
- Les commits utilisent l'identité GitHub pseudonyme (`…@users.noreply.github.com`).

## Contact

Pas de formulaire : un lien `mailto:` et l'adresse en clair. Utiliser un **alias dédié** sur le
domaine du site (par exemple `contact@kobbo.fr`), redirigé vers la vraie boîte et remplaçable si
le spam devient gênant.

## Hébergement : GitHub Pages et domaine personnalisé

Le workflow `.github/workflows/deploy.yml` vérifie (`npm run check`, `npm run lhci`) puis déploie
`dist/` à chaque fusion sur `main`.

Domaine actuel : `kinobo.kobbo.fr`. Le domaine visé à terme est `kinobo.dev`, pas encore acheté.

1. **Dépôt GitHub** : Settings → Pages → _Source_ : **GitHub Actions**.
2. **Variables** (Settings → Secrets and variables → Actions → _Variables_) : `SITE_URL`
   (`https://kinobo.kobbo.fr`) et `PUBLIC_CONTACT_EMAIL`. **Secret** : `IDENTITY_DENYLIST`
   (`gh secret set IDENTITY_DENYLIST < .identity-denylist`).
3. **Domaine** : Settings → Pages → _Custom domain_ : `kinobo.kobbo.fr`.
4. **DNS** : un enregistrement `CNAME` `kinobo` vers `k1n0b0n.github.io.` dans la zone `kobbo.fr`
   (même principe que `ajat.kobbo.fr`).
5. **HTTPS** : une fois le certificat émis, cocher _Enforce HTTPS_.
6. **Redirection** : vérifier que `k1n0b0n.github.io/<dépôt>` redirige vers le domaine
   personnalisé (comportement de GitHub Pages quand il est actif).

Tant que le domaine n'est pas configuré et que `PUBLIC_CONTACT_EMAIL` n'est pas défini, le build de
déploiement échoue et rien n'est publié.

**Passer à `kinobo.dev`** : changer `public/CNAME` et la variable `SITE_URL`, puis, pour un domaine
apex, créer les enregistrements `A` (`185.199.108.153`, `185.199.109.153`, `185.199.110.153`,
`185.199.111.153`) et `AAAA` (`2606:50c0:8000::153` à `2606:50c0:8003::153`) à vérifier dans la
[documentation GitHub](https://docs.github.com/pages/configuring-a-custom-domain-for-your-github-pages-site).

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
