# Quickstart : valider la fonctionnalité

Guide de validation de bout en bout. Le détail des commandes de base est dans le
[quickstart de la première version](../001-homepage-pro/quickstart.md).

## Prérequis

- Node.js ≥ 22, dépendances installées (`npm install`), navigateur Playwright Chromium.
- `.identity-denylist` à jour : le terme du prénom retiré, le nom de famille complet conservé. Mettre à jour
  le secret CI (action de l'utilisateur) : `gh secret set IDENTITY_DENYLIST --repo k1n0b0n/k1n0b0n.github.io < .identity-denylist`.

## Étape 1 : vérifications automatisées

```sh
npm run check
npm run lhci
```

Attendu : code de sortie 0 ; `check-identity` valide « Maxime S. » et refuse le nom complet ; `check-budget`
indique ≤ 150 Ko, 5 requêtes et aucune référence tierce.

## Étape 2 : scénarios manuels

1. **Offre (US1)** : ouvrir l'accueil à 375 px et 1440 px ; l'offre, l'ouverture aux missions et les modes
   d'intervention sont visibles sans défilement ; le mot « freelance » n'apparaît pas.
2. **Services (US1)** : trois ou quatre types de projets décrits par le besoin résolu.
3. **Contact (US2)** : cliquer sur « Proposer une mission » ; le client de messagerie s'ouvre avec l'objet et
   le canevas ; le délai (48 h ouvrées), le déroulé et LinkedIn sont lisibles ; l'adresse en clair est copiable.
4. **Réalisations (US3)** : au moins trois, chacune avec besoin, action et résultat ; rien n'est inventé ;
   l'utilisateur a validé chaque texte.
5. **Partage et recherche (US4)** : titre, description, image et icône dans un aperçu de partage ; `/llms.txt`
   et `/robots.txt` répondent ; `/favicon.ico` n'est plus demandé ; le plan du site porte `lastmod`.
6. **Déclaration (US5)** : plus de formule provisoire après la revue manuelle (spec 002, T044), lien EcoIndex.
7. **Identité** : une recherche du nom complet, d'un téléphone ou d'une adresse dans `dist/` ne retourne
   rien ; « Maxime S. » est partout à la place de « K1n0b0n ».
8. **Accessibilité** : clavier, 200 %, contraste forcé, mouvement réduit, sans JavaScript ; deux liens de même
   intitulé mènent à la même destination.

## Étape 3 : après déploiement

Vérifier l'aperçu de partage (LinkedIn, messagerie), l'EcoIndex (classe A visée) et l'indexation de
`https://k1n0b0n.github.io` ; consigner la décision sur le mot « freelance » (research D6).
