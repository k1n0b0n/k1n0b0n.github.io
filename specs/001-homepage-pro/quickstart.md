# Quickstart: valider la page d'accueil

Guide de validation de bout en bout. Les commandes sont celles prévues par ce plan ; elles
n'existeront qu'après l'implémentation.

## Prérequis

- Node.js ≥ 22 et npm.
- Spec Kit installé (voir `README.md`), uniquement pour le workflow de spécification.
- Une adresse e-mail de contact, pour la production.

## Installation

```sh
npm install
cp .env.example .env
```

Renseigner `PUBLIC_CONTACT_EMAIL` et `SITE_URL` dans `.env`, et créer `.identity-denylist` (ignoré par
git) avec les termes à ne jamais publier, un par ligne.

## Développement

```sh
npm run dev
```

Résultat attendu : la page s'ouvre sur `http://localhost:4321`. Sans adresse renseignée, un libellé
provisoire est affiché à la place du lien de contact.

## Validation complète

```sh
npm run check
```

Enchaîne le build de production, les contrôles de contraste et d'images, les tests unitaires et E2E.
Résultat attendu : code de sortie 0, aucun avertissement de build.

```sh
npm run lhci
```

Résultat attendu : score ≥ 95 sur les quatre catégories, LCP < 1,5 s, CLS = 0.

## Scénarios manuels

1. **Identité (US1)** : ouvrir la page sur un écran de 375 px puis de 1440 px ; « K1n0b0n », le titre, la
   localisation et l'accroche sont visibles sans défilement.
2. **Contact (US2)** : activer le bouton de contact en haut, puis en bas ; un nouveau message adressé
   à l'adresse configurée s'ouvre. L'adresse est visible en clair.
3. **Parcours (US3)** : retrouver expertise par domaines, expériences, formation, contributions open
   source ; vérifier que chaque lien externe s'ouvre.
4. **Accessibilité (US4)** : parcourir la page au clavier seul ; passer le système en thème sombre
   puis en mouvement réduit et vérifier le rendu.
5. **Sans JavaScript** : désactiver JavaScript ; tout le contenu et le lien de contact fonctionnent.
6. **Build sans adresse** : lancer le build de production sans `PUBLIC_CONTACT_EMAIL` ; il doit
   échouer avec un message explicite.
7. **Partage** : coller l'URL déployée dans un aperçu LinkedIn ; titre, description et image sont
   corrects.
8. **Vie privée** : dans les outils du navigateur, aucun cookie et aucune requête vers un domaine
   tiers.
9. **Pseudonymat (SC-008)** : `npm run check` exécute `check-identity` ; il doit échouer si l'un des
   termes de `.identity-denylist` est ajouté volontairement dans le contenu.
10. **Déploiement** : vérifier que `https://k1n0b0n.github.io` répond en HTTPS avec le bon contenu
    et que l'ancien sous-domaine `kinobo.kobbo.fr` ne résout plus vers GitHub Pages.

## Résultats de la validation locale (2026-11-28)

| Scénario | Résultat |
|----------|----------|
| 1. Identité | OK : test E2E `identity.spec.ts` (375, 1440 et 320 px) |
| 2. Contact | OK : `contact.spec.ts`, bouton en haut et en bas, adresse en clair |
| 3. Parcours | OK : `career.spec.ts`, liens en https, aucun profil révélant l'identité |
| 4. Accessibilité | OK : `accessibility.spec.ts` (axe clair et sombre, clavier, mouvement réduit) |
| 5. Sans JavaScript | OK : `contact.spec.ts` et `privacy.spec.ts` (aucun script chargé) |
| 6. Build sans adresse | OK : échec explicite sans `PUBLIC_CONTACT_EMAIL` ni `SITE_URL` |
| 7. Partage LinkedIn | À faire après déploiement (balises vérifiées par `seo.spec.ts`) |
| 8. Vie privée | OK : `privacy.spec.ts` (aucun cookie, aucune requête tierce) |
| 9. Pseudonymat | OK : `check-identity` échoue quand un terme interdit est injecté |
| 10. Déploiement | OK (2026-11-28) : `https://k1n0b0n.github.io` répond en HTTPS valide, canonique, Open Graph, sitemap et `robots.txt` sur cette adresse, contact `mailto:`, 404 correcte. Reste à supprimer l'ancien DNS `kinobo.kobbo.fr` |

Mesures Lighthouse (mobile) : performance 1, accessibilité 1, bonnes pratiques 0,96, SEO 1,
LCP ≈ 0,9 s, CLS 0, TBT 0 ms, 57 Ko. Bureau : mêmes scores, LCP ≈ 0,25 s.
