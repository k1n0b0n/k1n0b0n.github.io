# Quickstart : valider la refonte

Guide de validation de bout en bout. Les commandes et scripts nouveaux (`check-budget`) n'existeront
qu'après l'implémentation. Le reste est décrit dans le
[quickstart de la première version](../001-homepage-pro/quickstart.md).

## Prérequis

- Node.js ≥ 22, dépendances installées (`npm install`), navigateur Playwright Chromium.
- Pour le processus de design : plugin `unslop@heydamir` (installé sur ce poste) rechargé dans la
  session (`/reload-plugins`) et skill `frontend-design:frontend-design`. Voir
  [plan.md](plan.md#skills-de-design-exigence-de-lutilisateur).

## Étape 1 : direction de design

1. Lancer `/unslop` sur la page actuelle (audit du « slop » et proposition de direction, **sans
   modifier le code**).
2. Utiliser le skill de design frontend pour affiner la direction ; consigner le résultat dans
   `specs/002-site-redesign/design-direction.md` (caractère, palettes clair et sombre, typographie,
   détail signature, ce qui est volontairement écarté).
3. Valider la direction avec l'utilisateur **avant** d'implémenter.

## Étape 2 : vérifications automatisées

```sh
npm run check
npm run lhci
```

Résultat attendu : code de sortie 0 ; en plus des contrôles existants, `check-budget` indique un
chargement ≤ 150 Ko, ≤ 10 requêtes et aucune requête externe ; `check-contrast` valide les deux
thèmes.

## Étape 3 : scénarios manuels

1. **Première impression (US1)** : ouvrir la page à 375 px et 1440 px ; titre, trois messages clés, motif
   et contact sont visibles sans défilement ; la localisation est discrète avec la mention full remote.
2. **Contact permanent (US2)** : défiler jusqu'en bas ; le bouton de contact reste visible dans
   l'en-tête, à toutes les largeurs.
3. **Contenu structuré (US3)** : retrouver expertise (dont DevOps et UX), manière de travailler,
   chronologie, projets personnels séparés des contributions.
4. **Thèmes (US4)** : passer le système en sombre puis en clair ; les deux rendus sont soignés
   (lisibilité, contrastes, motif).
5. **Clavier** : tabuler toute la page ; l'élément focalisé n'est jamais masqué par l'en-tête fixe ;
   les ancres arrivent sous l'en-tête.
6. **Mouvement réduit et sans JavaScript** : activer le mouvement réduit puis désactiver JavaScript ;
   rien n'est masqué et aucune animation ne tourne.
7. **Contraste forcé** : activer le mode ; texte, bordures et actions restent distincts, le motif
   disparaît.
8. **Agrandissement** : texte à 200 % et largeur de 320 px ; aucun contenu coupé, pas de défilement
   horizontal.
9. **Lecteur d'écran** (VoiceOver) : repères, titres, liens explicites, motif ignoré.
10. **Déclaration** : le pied de page affiche état de conformité RGAA et RGESN, date, méthode,
    limites, contact et voies de recours.
11. **Pseudonymat** : `check-identity` passe ; aucune photo, aucun nom réel, aucun téléphone.
12. **EcoIndex** : mesurer `https://k1n0b0n.github.io` avec l'outil en ligne après déploiement ;
    viser la classe A et reporter la lettre dans `declaration.yaml`.

## Étape 4 : revue finale du design

Relancer `/unslop` sur la page construite : aucun signe de « slop » non justifié (dégradés violets,
halos, emoji, copie criarde, espacements irréguliers). Noter les écarts assumés dans
`design-direction.md`.
