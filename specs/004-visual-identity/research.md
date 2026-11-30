# Recherche : Une identité visuelle affirmée

**Date**: 2026-11-30

**Spec**: [spec.md](./spec.md)

Aucune clarification n'est restée ouverte en entrée du plan. Cette recherche consigne les décisions techniques, leurs raisons et les solutions écartées. Les mesures citées viennent du banc d'essai conservé dans [banc/](./banc/README.md) (Chromium et Firefox).

## D1 — Le générateur du banc devient du TypeScript du site

- **Décision** : porter le banc (géométrie, appariements de Catalan, faces à deux tons, rotations valides, remplacement des pièces mortes, polygones de découpe) dans `src/lib/truchet/`, en TypeScript strict, sans dépendance.
- **Raison** : le banc est validé visuellement et par mesure ; le port garde les mêmes algorithmes et le même tirage (graine fixe par variante). La constitution impose `strict: true` et des tests unitaires.
- **Écarté** : conserver du JavaScript `.mjs` (contraire au principe IV) ; pré-générer des fichiers figés et versionnés (900 Ko de dérive possible, peu relisable).

## D2 — Une pièce = un élément découpé, avec son propre `svg`

- **Décision** : chaque pièce est un `<span>` positionné en absolu, découpé par `clip-path` (qui sert aussi de zone de survol et de clic), contenant un petit `svg` centré (`viewBox` centré) dont le `g` porte le cran et dont le `path` porte l'indice de survol.
- **Raison** : la découpe limite le survol à la pièce visée ; chaque pièce animée est une couche séparée (coût mesuré 5 à 8 fois plus faible qu'un seul SVG) ; l'origine de rotation par défaut tombe sur le centre de la pièce, sans calcul.
- **Écarté** : un seul SVG avec un `<g>` par pièce (zones de survol rectangulaires dans le cadre, redessins plus coûteux) ; un canevas (hors principe I).

## D3 — Dix variantes émises au build, une seule transférée

- **Décision** : `src/pages/motif/[forme].html.ts` (point d'accès statique) émet `/motif/<id>.html` pour les dix formes ; l'accueil embarque seulement la variante par défaut (hexagone 2 sections, `h2`). Les polygones de découpe (4 classes) sont dans le CSS global.
- **Raison** : les dix formes pèsent 876 Ko bruts et 48 Ko compressés ; les embarquer toutes ferait analyser 876 Ko par visite pour n'en montrer qu'un dixième. Une variante isolée pèse de 57 à 154 Ko bruts et de 4 à 7 Ko compressés.
- **Écarté** : dix `<template>` dans la page (poids et analyse HTML) ; du JSON reconstruit par script (plus de code, plus d'octets de script) ; un tirage au build seul (ne change pas à chaque affichage).
- **Formes retenues** : seules les formes dont le champ `retenue` est vrai sont émises et tirées ; la mesure du coût (D18) peut en écarter une.
- **À vérifier au premier build** : le nom `[forme].html.ts` produit bien `dist/motif/h2.html` malgré `trailingSlash: 'always'` (le précédent `llms.txt.ts` produit `llms.txt`).

## D4 — Tirage et substitution par un script en ligne placé juste après le motif

- **Décision** : un script classique en ligne, placé immédiatement après le conteneur `.motif`, lit `data-formes`, `data-defaut` et `data-source`, tire `Math.random()`, et si la forme tirée n'est pas la forme par défaut :
  1. pose `data-etat="attente"` sur `.motif` (le CSS masque les pièces et suspend l'arrivée) ;
  2. charge `<source><id>.html` avec un délai maximal de 1 seconde ;
  3. remplace le contenu du motif, retire `data-etat` (l'arrivée démarre alors), ou retire `data-etat` sans rien remplacer si le chargement échoue (la forme par défaut joue son arrivée à ce moment).
- **Raison** : un script classique en ligne s'exécute pendant l'analyse, avant la première image : pas de clignotement. Le conteneur a un `aspect-ratio` fixe : aucun décalage (CLS = 0). Le délai de 1 s protège le LCP (< 1,5 s) sur un réseau lent.
- **Conséquence** : l'animation d'arrivée est écrite sous `.motif:not([data-etat='attente'])`, donc elle démarre quand l'attribut disparaît.
- **Budget de temps (FR-006)** : attente de la variante 1 s au plus, plus arrivée 3,9 s au plus (cascade 1,04 s ; vingt pivots aux départs `0,8 s + k × 0,115 s`, durée 0,9 s) : 4,9 s au plus après le chargement. Au plus 8 pivots simultanés.
- **Écarté** : script de module ou différé (affiche d'abord la forme par défaut puis la remplace, avec arrivée jouée deux fois) ; `<script>` traité par Astro (fichier séparé, requête de plus, exécution différée).

## D5 — Script : source lisible, livraison minifiée, 1 Ko au plus

- **Décision** : source lisible dans `src/scripts/motif.js` ; `src/lib/motif-script.ts` la minifie au build avec `rolldown` (déjà installé via Vite 8, version 1.3.4, à déclarer en devDependency épinglée) ; le composant l'injecte dans `<script is:inline>`. Un test échoue au-delà de 1 024 octets et vérifie qu'il y a exactement un appel `fetch`.
- **Mesure** : un brouillon de 653 octets (clic, indice, tirage), 650 minifié par rolldown ; version livrée (avec la garde de mouvement réduit relue au moment du geste) : 855 octets minifiés.
- **Raison** : respecter la limite du principe I (1 Ko avant compression) sans écrire du code illisible. Prettier réécrirait un script en ligne écrit à la main au-delà de la limite.
- **Écarté** : script écrit compact à la main (illisible) ; ajouter `esbuild` (absent du graphe, Vite 8 utilise rolldown).

## D6 — Cran cumulatif : un compteur CSS lu par une transition

- **Décision** : le clic incrémente `--n` sur la pièce ; le CSS applique `transform: rotate(calc(var(--n) * var(--a)))` au `g` avec une transition de 0,9 s. `--a` (angle d'un cran) est posé sur la figure : 90° (carré, nombre pair de sections), 180° (carré impair), 60° (hexagone pair), 120° (hexagone impair, triangle).
- **Raison** : la transition va toujours à son terme (le cran « ne s'arrête jamais à mi-course »), même si le pointeur part ; `--n` croît sans réinitialisation, donc aucun à-coup après un tour complet (une rotation de 360° ramène le même dessin).
- **Mesure** : +1 cran par clic dans Chromium et Firefox ; deux clics rapides font deux crans.

## D7 — Indice au survol : changement de ton joué jusqu'au bout

- **Décision** : `pointerenter` (capture sur le conteneur, souris seulement, cible = la pièce) ajoute la classe `i` ; `animationend` la retire **uniquement pour l'animation `ton`** (filtre sur `animationName`, pour qu'une animation d'arrivée en cours ne coupe pas l'indice). Le CSS joue `ton` (opacité du `path` à 0,5 puis retour, 0,5 s).
- **Raison** : une rotation partielle casse le raccord avec les voisines (décalage d'environ 6 px à 9°, encoches de 2 px à 3°) ; l'opacité ne déplace rien (mesuré : position et angle inchangés dans Firefox et Chromium). En CSS pur, la sortie anticipée coupe l'animation net (saut de 8,6° mesuré sur l'oscillation) : l'exécuter jusqu'au bout demande ce petit écouteur.
- **Écarté** : oscillation 9° ou 3° ; indice en CSS pur ; `:hover` (coupe net).

## D8 — Défilement sur tactile : CSS pur, amélioration progressive

- **Décision** : `@media (hover: none)` + `@supports (animation-timeline: scroll())` + `prefers-reduced-motion: no-preference` : chaque pièce tourne sur sa propre plage de défilement (`--s`, `--len`, `--sens` posés par pièce), de façon à ce qu'au moins un tiers des pièces bougent en même temps.
- **Raison** : aucun script ; sans prise en charge, le pavage reste fixe (FR-008, FR-025). Firefox et WebKit n'implémentent pas forcément `animation-timeline` : `@supports` suffit.
- **Remarque** : le tactile garde l'appui qui incrémente `--n` (même écouteur de clic). Pas d'indice (pas de survol).

## D9 — « Réduire les animations » : tout coupé, y compris le script

- **Décision** : toutes les animations et transitions sont sous `@media (prefers-reduced-motion: no-preference)` ; le script retourne immédiatement si `prefers-reduced-motion: reduce` correspond. La variante par défaut s'affiche donc toujours dans cet état, dans son état final.
- **Raison** : décision du 2026-11-30 (« coupe tout »), et le principe I exige que le script soit inerte dans ce cas (la forme par défaut est le prix de cette règle).

## D10 — Règle de raccord et pièces « mortes »

- **Décision** : conserver la règle du banc : un nombre pair de points par côté autorise tous les crans (carré 90°, hexagone 60°, triangle 120°) ; un nombre impair n'autorise que les doubles pas (carré 180°, hexagone 120°) ; le triangle n'existe qu'avec un nombre pair de points. Toute pièce identique à elle-même pour toutes les rotations autorisées est remplacée au build par une pièce qui change (jusqu'à 1 000 tirages, sinon erreur de build).
- **Test (FR-026, FR-027, SC-010)** : pour chaque variante et chaque pièce, (a) la suite des tons aux points de la bordure est conservée par chaque rotation autorisée ; (b) au moins une rotation autorisée change le dessin ; (c) la variante est identique d'un build à l'autre (même graine).

## D11 — Identité : jetons, police et paires de contraste

- **Décision** : remplacer `tokens.css` par la palette « calque viridian » (clair : fond `#f2f5f1`, texte `#10201c`, accent `#0b6e5d` ; sombre : fond `#0a1512`, accent `#4fd1b0`) ; ajouter `--teinte` (bandeaux), `--focus-sur-accent`, et compléter `scripts/check-contrast.mjs` (sans modifier les seuils) avec : texte, texte-doux, accent et focus sur `teinte` ; `focus-sur-accent` sur `accent` (seuil 3).
- **Calcul fait pour ce plan** : toutes les paires passent. Accent sur fond 5,62:1 (clair) et 9,81:1 (sombre) ; accent-texte sur accent 6,17:1 et 9,81:1 ; texte-doux sur teinte 5,92:1 et 7,00:1 ; accent sur teinte 5,01:1 et 8,24:1 ; bordure-forte sur teinte 3,63:1 et 4,18:1.
- **Piège trouvé** : l'anneau de focus de la couleur d'accent est invisible (1,00:1) sur un fond d'accent, par exemple le bandeau d'appel à l'action : d'où `--focus-sur-accent` (la couleur du texte d'accent, 6,17:1 et 9,81:1 sur l'accent), utilisé dans les bandeaux à fond d'accent.
- **Contrainte du contrôle existant** : le script ne lit que les jetons dont le nom est en minuscules et tirets (pas de chiffre) ; les jetons à contrôler s'appellent donc `teinte`, `focus-sur-accent`, etc. ; `motif-1` et `motif-2` restent hors paires (décoratifs).

## D12 — Police Instrument Sans

- **Décision** : `@fontsource-variable/instrument-sans` 5.3.0, fichier latin à l'axe de graisse seul (30 092 o, contre 29 400 o pour Geist) ; retirer `@fontsource-variable/geist` des dépendances. Préchargement du fichier latin comme aujourd'hui ; une règle `@font-face` de repli à métriques ajustées (`size-adjust`, `ascent-override`…) pour garder CLS = 0.
- **Raison** : poids équivalent, une seule famille (FR-022, principe IX). Le fichier à l'axe de largeur (57 332 o) est inutile.

## D13 — Registre « Spaghetti » pour frises, vignettes et bandeau d'appel à l'action

- **Décision** : porter `spaghetti()` du banc (arcs concentriques, tuiles de 1×1 à 3×3, éventails, demi-cercles, cercles) dans `src/lib/truchet/spaghetti.ts`, sans animation de fond (FR-019). La continuité des lignes d'une tuile à l'autre reste une limite connue de cette version (clarification du 2026-11-29), consignée dans la déclaration de sobriété et le README.
- **Remplace** : `renderVignette` de `src/lib/motif.ts` (vignettes des réalisations).

## D14 — Glyphe de titre en `clip-path`, sans balisage

- **Décision** : un `::before` avec `clip-path` (triangle, puis quart de disque, comme la maquette validée) et `background-color: var(--accent)` devant chaque titre de section ; masqué en contraste forcé et à l'impression. (Révisé à l'implémentation : le masque en URI de données prévu au départ est inutile, le `clip-path` suffit et n'écrit aucune couleur.)
- **Raison** : zéro nœud DOM, aucune ressource, la couleur suit les jetons dans les deux thèmes ; l'élément est purement décoratif (aucun contenu, aucune accessibilité à gérer).
- **Écarté** : un `<svg>` en ligne par titre (une dizaine de nœuds de plus, `aria-hidden` et `data-motif` à répéter) ; un sprite `<use>` ; un masque CSS en URI de données.

## D15 — Plaques, bandeau et rythme : CSS dans les composants existants

- **Décision** : pas de nouvelle section ni de nouveau contenu. `Services.astro`, `Projects.astro`, `Highlights.astro`, `ContactCta.astro` et `global.css` reçoivent les plaques (cadre, filet d'accent en tête, en-tête graphique en Spaghetti), le bandeau pleine largeur teinté, l'alternance de fonds et l'échelle typographique plus marquée. Survol des plaques et liens : couleur ou bordure seulement (FR-007).

## D16 — Contrôle du budget : compter la variante tirée

- **Décision** : `scripts/check-budget.mjs` lit `data-source` et `data-formes` dans `dist/index.html`, ajoute au total la variante compressée la plus lourde (pire cas) et une requête ; il échoue si le script dépasse 1 024 octets ou s'il charge autre chose qu'un fichier du site. Les tests de `tests/unit/budget.test.ts` sont complétés.
- **Raison** : le contrôle actuel ne voit que les ressources du HTML ; la variante chargée par script lui échapperait.

## D17 — Tests : forcer la forme sans code de test en production

- **Décision** : les tests E2E remplacent `Math.random` avec `page.addInitScript` pour imposer chaque forme, sans paramètre d'URL ni code ajouté au site. Matrice : dix formes × deux thèmes (axe, débordement horizontal de 320 à 1920 px, contraste, focus) ; mouvement réduit (aucune animation, `document.getAnimations()` vide, aucun effet du survol ni du clic) ; survol (position et angle inchangés, ton qui revient) ; clic (cran exact, cumul, tour complet) ; contraste forcé (motif masqué) ; script bloqué (forme par défaut complète).
- **Navigateurs** : Chromium dans la chaîne (mobile et ordinateur) ; Firefox et WebKit derrière `E2E_FIREFOX` et `E2E_WEBKIT` (navigateurs à installer à part), avec un script `npm` dédié, et exécutés aussi dans l'intégration continue (`.github/workflows/deploy.yml`) pour les specs du motif, afin que l'exigence « Chromium, Firefox et WebKit » soit une barrière automatique. Firefox via le serveur Playwright MCP si l'installation locale manque.

## D18 — Mesure du coût du mouvement, par variante

- **Décision** : un script de mesure (Chromium, protocole DevTools) relève, par variante : durée de script, de calcul de style, de mise en page, de peinture pendant l'arrivée, nombre de calques, mémoire du DOM, et la plus longue tâche. Seuils : TBT inchangé (≤ 200 ms au Lighthouse existant), INP < 100 ms au clic, aucune tâche longue (> 50 ms) après l'arrivée. La plus lourde (`c2`, 384 pièces) est mesurée en premier, avec un ralentissement CPU ×4, sur ordinateur et à 375 px (bande recadrée). Les résultats sont consignés dans la déclaration de sobriété.
- **Raison** : le coût n'a pas été mesuré au banc, volontairement, avant le choix des formes ; il l'est ici sur les combinaisons retenues.

## D19 — Image de partage, icône et couleur d'interface

- **Décision** : `scripts/make-og-image.mjs` (police, couleurs) et `public/favicon.svg` (tuile du pavage, deux thèmes) suivent la nouvelle identité ; les `<meta name="theme-color">` de `BaseLayout.astro` reprennent les valeurs de `--fond` ; un test unitaire compare ces valeurs aux jetons.

## D20 — Les variantes ne sont pas des pages

- **Décision** : `robots.txt` interdit `/motif/` ; les variantes ne figurent pas dans le plan du site (l'intégration ne liste que les pages) ; `check-identity.mjs` les parcourt déjà (dossier `dist/`).

## D21 — Note de départ avant tout changement (SC-001)

- **Décision** : avant la première modification visuelle, cinq relecteurs indépendants (agents, faute de relecteurs humains) notent le site actuel avec le protocole de SC-001, sur captures claires et sombres de l'accueil ; le protocole et les notes sont consignés dans `specs/004-visual-identity/revue/`. La même relecture est refaite à la fin. Le texte visible des quatre pages est enregistré au même moment (`revue/texte-depart.json`) : c'est la base de comparaison de FR-018 et SC-008. Les relecteurs notent la composition et l'identité sur captures fixes (ils ne jugent pas le mouvement).

## D22 — Bande mobile : recadrer, jamais déformer

- **Décision** : sous 48 rem, `.motif` est une bande de 11 rem de haut (`overflow: hidden`) qui contient la figure à rapport 3:2, agrandie à 165 % de la largeur et centrée (recadrée en hauteur et en largeur). Les pièces, positionnées en pourcentage du cadre, gardent leurs proportions et sont plus grosses.
- **Raison** : forcer une hauteur sur le cadre lui-même écraserait les pièces. Une bande de 3,5 rem, puis de 7 rem, a été jugée « trop fine, sans effet » et « bruitée » par les cinq relecteurs du départ et de la fin ; 11 rem à 165 % garde l'essentiel du texte près du haut de page tout en donnant de la présence au pavage.
- **Coût** : des pièces hors de la bande restent animées ; le coût est mesuré à 390 px (D18, `revue/cout.md`).

## D23 — Impression

- **Décision** : `@media print { [data-motif] { display: none } }` dans `global.css` (toute décoration porte `data-motif`) et le glyphe de titre est masqué de la même façon (FR-028).
