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
indique ≤ 150 Ko (81 Ko mesurés), 7 requêtes (2 captures WebP) et aucune référence tierce.

## Étape 2 : scénarios manuels

1. **Accueil (US1)** : à 375 px et 1440 px, « Je suis Maxime S. », l'accroche, l'ouverture (mission, échange ou
   poste) et « Contactez-moi » sont visibles sans défilement ; pas de tableau de synthèse ; le mot « freelance »
   n'apparaît pas.
2. **Ce que je fais (US1)** : quatre services, dont « Conception responsable » (RGPD, RGAA, RGESN).
3. **Appel à l'action (US2)** : le bandeau d'accent donne envie de cliquer ; « Contactez-moi » ouvre le client de
   messagerie avec l'objet et le canevas ; délai (48 h ouvrées), modes et déroulé sont lisibles ; le focus clavier
   reste visible sur le bandeau.
4. **Réalisations (US3)** : douze réalisations avec client nommé, dates et vignette ; un client final sous
   confidentialité n'est pas nommé ; rien n'est inventé ; l'auteur a validé chaque texte.
5. **Projets et open source** : une seule section, avec ajat-mairie et les-profondeurs (captures, démos) puis les
   contributions ; plus de section Formation.
6. **Contacts et pied de page** : e-mail en clair, LinkedIn et GitHub ; icônes nommées dans le pied de page ;
   liens Accessibilité et Écoconception vers `/accessibilite/` et `/ecoconception/`.
7. **Partage et recherche (US4)** : titre « Maxime S. conception de logiciels en ligne », description avec Bordeaux
   et les technologies, image et icône dans un aperçu ; `/llms.txt` et `/robots.txt` répondent ; le plan du site
   porte `lastmod` et les deux pages de déclaration.
8. **Identité** : une recherche du nom complet, d'un téléphone ou d'une adresse dans `dist/` ne retourne
   rien ; « Maxime S. » est partout à la place de « K1n0b0n ».
9. **Accessibilité** : clavier, 200 %, contraste forcé, mouvement réduit, sans JavaScript ; deux liens de même
   intitulé mènent à la même destination.

## Étape 3 : après déploiement

Vérifier l'aperçu de partage (LinkedIn, messagerie), l'EcoIndex (classe A visée) et l'indexation de
`https://k1n0b0n.github.io` ; consigner la décision sur le mot « freelance » (research D6).

## Revue `/unslop` des nouvelles sections (T043, 2026-11-29)

Mode polish : peu de défauts, direction de la spec 002 inchangée (plan d'architecte, Geist seule, ink/paper, sans cartes ni pilules). Captures desktop clair et sombre, mobile 375 px.

**Corrigé**

- Services : les livrables, joints par des points médians (signe de gabarit), deviennent une liste.
- Accueil : le mot orphelin de la ligne d'ouverture est supprimé (`text-wrap: balance`), idem dans le contact.
- Cartouche : la ligne « Missions » tient sur une ligne (« À distance ; Sur site à Bordeaux »).
- Contact : « Vous préférez LinkedIn ? Profil LinkedIn » devient « Vous préférez un autre canal ? Profil LinkedIn ».

**Écarts assumés**

- La phrase d'identité sous les trois messages répète « plus de quinze ans » : elle est conservée pour le référencement et les assistants IA (FR-011), en petit et en texte secondaire.
- Deux boutons d'accent visibles dans le premier écran (« Me contacter » en en-tête, « Proposer une mission ») : voulu (FR-021, accès au contact à tout niveau de défilement).
- Aucune réalisation ne porte de chiffre : aucun n'a été fourni ni vérifié (FR-015). À compléter par l'auteur.

**Suggestions non appliquées** (hors périmètre du mode polish)

- Un chiffre vérifié par réalisation donnerait un « moment » de contenu plus fort que le motif seul.
