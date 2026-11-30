# Modèle de données : Une identité visuelle affirmée

**Date**: 2026-11-30

**Spec**: [spec.md](./spec.md)

Le site n'a pas de base de données : ces entités vivent au moment de la construction (types TypeScript de `src/lib/truchet/`) et, pour l'état d'une pièce, dans le navigateur (attributs et propriétés CSS). Aucun contenu rédactionnel n'est ajouté ni modifié (FR-018).

## FormeDef (une des dix formes)

Constante dans `src/lib/truchet/forms.ts`.

| Champ | Type | Règle |
|---|---|---|
| `id` | `'c2' \| 'c3' \| 'c4' \| 'h1' \| 'h2' \| 'h3' \| 'h4' \| 't2' \| 't4' \| 't6'` | unique ; sert de nom de fichier (`/motif/<id>.html`) |
| `kind` | `'carre' \| 'hexa' \| 'tri'` | forme de la pièce |
| `m` | entier ≥ 1 | points par côté (« sections » moins une subdivision) |
| `cols` | entier > 0 | colonnes, grille ×2 : c2 24, c3 18, c4 14, h1 16, h2 14, h3 11, h4 9, t2 12, t4 8, t6 6 |
| `seed` | entier | graine fixe de la variante (changement volontaire documenté) |
| `defaut` | booléen | vrai pour une seule forme : `h2` |
| `retenue` | booléen | vrai au départ pour les dix formes ; faux si la mesure du coût écarte la forme (elle n'est alors ni émise ni tirée ; `h2` ne peut pas être écartée) |

Règles dérivées (FR-026) :

- nombre de côtés `n` : carré 4, hexagone 6, triangle 3 ;
- pas de rotation `a` : carré et hexagone, `m` pair → 360 / n (90° ou 60°), `m` impair → 720 / n (180° ou 120°) ; triangle → 120° (`m` pair obligatoire) ;
- nombre de rotations `tours` = 360 / a ;
- le triangle avec `m` impair est interdit (`n × m` impair : aucun appariement possible).

## Piece (une pièce du pavage)

| Champ | Type | Règle |
|---|---|---|
| `cx`, `cy` | nombres | centre dans le repère de la grille |
| `up` | booléen | triangle : pointe en haut ou en bas |
| `appariement` | tableau de `n × m` entiers | appariement sans croisement des points de bordure (tirage uniforme par nombres de Catalan) |
| `faces` | chemins | faces à deux tons ; seule la face du ton 1 est dessinée, le ton 2 est le fond |
| `vivante` | booléen (toujours vrai après construction) | au moins une rotation autorisée change le dessin (FR-027) |
| `d` | entier ≥ 0 | rang de la cascade d'arrivée (diagonale, 0 à 20) |
| `s`, `len` | nombres | début et longueur de la plage de défilement (tactile) |
| `sens` | `-1 \| 1` | sens du mouvement au défilement |
| `w`, `r` | durée, angle | présents sur les vingt pièces qui pivotent à l'arrivée : délai `w_k = 0,8 s + k × 0,115 s` (k de 0 à 19) et angle final `r` = un cran de la forme |

Contraintes : exactement vingt pièces pivotent à l'arrivée, `w` distincts deux à deux ; dernier départ à 2,985 s, arrivée terminée 3,885 s au plus après son début (3,9 s), donc 4,9 s au plus après le chargement avec l'attente de la variante (FR-006) ; au plus 8 pivots simultanés (FR-004) ; les pièces dont le centre est hors du cadre sont rendues (bords) mais ne pivotent pas.

## Variante (sortie du build pour une forme)

| Champ | Type | Règle |
|---|---|---|
| `forme` | `FormeDef` | |
| `ratio` | largeur / hauteur | cadre à rapport fixe (aucun décalage de mise en page) |
| `pieces` | `Piece[]` | de 76 (h4) à 384 (c2) |
| `html` | chaîne | fragment : uniquement les `<span class="t …">` |
| `remplacees` | entier | pièces mortes remplacées (statistique, consignée par le test) |
| `octetsGz` | entier | ≤ 8 000 (plafond testé) ; le pire cas connu est c2 à environ 6 700 |

Invariants testés : identique d'un build à l'autre (même graine) ; aucune couleur écrite en dur ; ni texte, ni script, ni `href` ; chaque `svg` est `aria-hidden` ; chaque variante respecte FR-026 et FR-027 (SC-010).

## Cran (état d'une pièce côté navigateur)

| Élément | Support | Règle |
|---|---|---|
| `n` | propriété CSS `--n` sur la pièce (entier ≥ 0, absent = 0) | incrémenté de 1 par clic (souris) ou appui (tactile) ; jamais décrémenté ni réinitialisé |
| angle | `n × a` | rotation du `g` ; `n` multiple de `tours` → dessin d'origine |
| indice | classe `i` sur la pièce | posée à l'entrée de la souris, retirée à la fin de l'animation `ton` |

Transitions d'état :

```text
repos(n) --pointerenter (souris)--> indice(n) --animationend ton--> repos(n)
repos(n) --clic ou appui----------> repos(n+1)   (transition de 0,9 s, jamais interrompue)
indice(n) --clic------------------> indice(n+1)
mouvement réduit : aucune transition ; le script est inerte
```

## Spaghetti (second registre)

| Champ | Type | Règle |
|---|---|---|
| `x`, `y` | entiers | coin de la tuile dans la grille |
| `n` | `1 \| 2 \| 3` | taille de la tuile ; un recouvrement est interdit ; les cases restantes sont des tuiles 1×1 |
| `motif` | éventail, double éventail, demi-cercles, cercles, éventail + masque | tiré selon des seuils fixes |
| `rot` | 0, 90, 180 ou 270 | rotation de la tuile |

Usages : frises (16 × 2), vignettes (8 × 4, graine tirée du titre de la réalisation), bandeau d'appel à l'action. Pas d'animation de fond.

## Jeu de jetons (identité)

Défini dans `src/styles/tokens.css`, thèmes clair et sombre, contrôlé par `scripts/check-contrast.mjs`.

| Jeton | Rôle |
|---|---|
| `fond`, `surface`, `surface-haute` | fonds de page, plaques, zones creuses |
| `texte`, `texte-doux` | texte courant et secondaire |
| `accent`, `accent-texte` | actions, filets, texte sur accent |
| `teinte` | bandeaux (points forts) ; texte, accent, bordure et focus contrôlés dessus |
| `bordure`, `bordure-forte` | filets décoratifs, composants d'interface (≥ 3:1) |
| `focus`, `focus-sur-accent` | anneau de focus sur fonds ordinaires, sur fonds d'accent (≥ 3:1) |
| `motif-1`, `motif-2` | tons du pavage (décoratifs, hors contrôle) |
| `police` | `'Instrument Sans Variable'` puis repli ajusté |

Règle : aucune couleur hexadécimale hors de `tokens.css` (déjà contrôlé) ; nom de jeton en minuscules et tirets pour être lu par le contrôle.

## Plaque et bandeau (unités de présentation)

Pas de donnée nouvelle : une plaque enveloppe un service ou un projet existant (cadre arrondi au rayon des boutons, sans ombre, filet d'accent en tête, en-tête Spaghetti) ; un bandeau enveloppe les trois points forts ou l'appel à l'action (pleine largeur, `teinte` ou `accent`).
