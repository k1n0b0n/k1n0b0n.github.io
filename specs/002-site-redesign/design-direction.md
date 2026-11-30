# Direction de design : refonte du site K1n0b0n

**Statut** : validée par l'utilisateur (T004), 7 questions acceptées sans changement.

Produit par l'audit `/unslop` (plugin `unslop@heydamir`, Damir Sokolovsky, CC BY 4.0) puis par le
skill `frontend-design:frontend-design`. Aucune image générée, aucune vidéo, aucune dépendance ajoutée.

## 0. Skills (T001)

- `/unslop` : disponible dans la session après `/reload-plugins`.
- `/design` : aucun skill de ce nom n'existe ; **`frontend-design:frontend-design`** a été utilisé.
  À confirmer par l'utilisateur (voir « Validation »).

## 1. Audit de la page actuelle (T002)

Mesures relevées sur `https://k1n0b0n.github.io` (1440 px, thème clair) et lecture des sources.

| # | Signe (unslop) | Où | Valeur actuelle | Correction visée |
|---|----------------|----|-----------------|------------------|
| 1 | Titre très gras, interlettrage serré | `Hero.astro` `.hero__nom` | 88 px, graisse 800, -3,5 px | graisse 500, -0,03em, 56 à 72 px |
| 2 | Étiquette en majuscules espacées | `Hero.astro` `.hero__titre-pro` | 14 px, `uppercase`, 0,08em | casse normale, plus d'étiquette au-dessus du titre |
| 3 | Titres de section gras | `global.css` `.section__titre` | graisse 700 | 500 |
| 4 | Look « gabarit » : Inter par défaut, accent indigo plein, aucune teinte du monde | `tokens.css` | `#2b35c9`, Inter | palette et famille choisies pour le sujet |
| 5 | Pilules partout | `Expertise.astro` `.domaine__competences li` | rayon 999 px | pas de pilules ; texte courant |
| 6 | Cartes identiques côte à côte | `Expertise.astro`, `OpenSource.astro` | 6 cartes de même poids | mise en page variée, filets au lieu de boîtes |
| 7 | Accueil mal composé : moitié droite vide, aucun visuel | `Hero.astro`, `index.astro` | zone morte à droite | découpage asymétrique avec visuel |
| 8 | Titre qui irait à n'importe quel développeur | `profile.yaml` accroche | « applications web durables » | propos propre à ce métier (sur-mesure, besoin) |
| 9 | En-tête sans contact ni état actif | `index.astro` | liens soulignés | en-tête fixe avec contact |
| 10 | Mouvement : survol qui déplace de 1 px | `ContactButton.astro` | `translateY(-1px)` | changement de couleur seulement |

**Absents (bon signe)** : aucun dégradé, aucune lueur, aucun emoji, aucune ombre colorée, aucune
animation en boucle, aucune affirmation invérifiable.

**Verdict** : peu de « slop » au sens strict, mais un fort effet de gabarit (point 4, 6, 7). Comme la
spec demande une refonte, on déroule la direction complète en gardant le contenu, les `data-testid` et
l'ordre des sections.

## 2. Direction (unslop)

- **Produit** : page professionnelle d'un ingénieur logiciel fullstack senior, pour des recruteurs et des
  clients qui cherchent des logiciels sur-mesure.
- **Caractère** : rigoureux, posé, chaleureux sans familiarité ; une structure visible.
- **Monde** : le plan d'architecte. Mode sombre : cyanotype, fond bleu nuit et traits clairs. Mode clair :
  papier calque, fond quasi blanc et encre bleue. Une pièce simple qui s'assemble en ensemble solide est
  l'image même de la clean architecture.
- **Moment** : le pavage géométrique de l'accueil (deux tons), seul endroit riche en couleur et en détail.
- **Signature** : le **cartouche**, bloc d'informations à filets fins comme dans le coin d'une planche
  (discipline, lieu, depuis). Il porte la localisation de façon discrète, et se retrouve en petit pour les
  métadonnées de projet et pour la déclaration du pied de page.

## 3. Plan du skill de design, avec revue contre les défauts

### Premier jet puis corrections (ce que j'ai changé et pourquoi)

| Premier jet | Défaut repéré | Correction retenue |
|-------------|---------------|--------------------|
| Fond crème chaud, accent cobalt | trait de la liste des tics (crème) | **encre et papier calque** : fond froid, un seul bleu |
| Geist + Geist Mono, étiquettes en mono | « mono pour petites étiquettes » est un tic | **Geist seul** ; chiffres tabulaires pour les dates ; mono écartée sauf besoin avéré |
| Révélation douce à chaque section, survol de cartes | « fade and slide-up » par section : tic | **aucune révélation par section** ; un seul moment orchestré au chargement |
| 6 cartes d'expertise identiques | « kit SaaS » | **index à filets** : domaine à gauche, compétences en texte courant à droite |
| Numérotation 01/02/03 des messages | numéroter sans suite réelle | **pas de numérotation** ; seule la chronologie du parcours est une vraie suite |
| Étiquette au-dessus du titre, points médians | tics | **aucune** ; métadonnées en lignes distinctes |

### Couleurs (valeurs indicatives, validées au T008 par `check-contrast`)

| Rôle | Clair (calque) | Sombre (cyanotype) |
|------|----------------|--------------------|
| Fond | `#f5f7fa` | `#0b0d14` |
| Surface | `#ffffff` | `#11141c` |
| Surface relevée | `#eceff4` | `#1a1e28` |
| Texte | `#111827` | `#eef0f5` |
| Texte atténué | `#4b5565` | `#a3a9b8` |
| Accent (bleu de calque) | `#1f5fae` | `#8cc0ff` |

Filets : le texte à 8 % d'opacité. Pas de dégradé, pas de lueur, pas d'ombre. Le bleu couvre quelques
pourcents : bouton principal, état actif, traits du motif.

### Typographie

- **Geist** variable (≈ 29 Ko), seule famille, graisses 400 et 500, 600 rare. Chiffres tabulaires.
- Échelle : accueil 56 à 72 px (36 à 44 px sur mobile), titre de section 28 à 32, texte 16 à 17, petit 13 à 14.
- Lignes de moins de 70 caractères. Casse normale partout, aucun italique, aucune majuscule espacée.
- Budget : 29 Ko sur les 90 Ko alloués, donc de la marge pour le RGESN.

### Mise en page (alignement à gauche, grille de 12 colonnes, asymétrique)

```text
┌─────────────────────────────────────────────────────────────────────────┐
│ K1n0b0n        Expertise  Méthode  Parcours  Projets        [ Contact ] │ en-tête fixe
├─────────────────────────────────────────────────────────────────────────┤
│ K1n0b0n                                  ┌───────────────────────────┐  │
│ Des logiciels sur-mesure, centrés        │   pavage géométrique      │  │
│ sur le besoin, construits pour durer.    │   deux tons, plein cadre  │  │
│                                          │                           │  │
│ [ Me contacter par e-mail ]              ├───────────────────────────┤  │
│                                          │ Discipline   Ingénieur…   │  │ cartouche
│                                          │ Lieu         Bordeaux…    │  │
│                                          │ Depuis       2010         │  │
├────────────────────┬─────────────────────┴───────────────────────────┤
│ 15+ ans de métier  │ Un code qui dure    │ Pensé pour l'usage          │ trois messages, filets verticaux
└────────────────────┴─────────────────────┴─────────────────────────────┘
 Expertise    : index à filets (domaine | compétences en texte)
 Méthode      : 4 principes en 2 colonnes, filet en haut de chacun, sans boîtes
 Parcours     : chronologie (vraie suite) : période à gauche, poste et résumé à droite
 Projets      : un projet mis en avant, les autres en lignes
 Contributions, Formation : listes sobres
 Contact      : clôture, adresse en clair
 Pied de page : cartouche de la déclaration d'accessibilité et de sobriété
```

Sur mobile : titre, puis pavage raccourci, puis cartouche, puis messages, en une colonne.

### Détails (unslop)

- Rayons : contrôles 8 px, aucun rayon sur les blocs séparés par des filets, pas de pilules.
- Espacement sur la grille de 4 px ; sections 80 à 96 px sur grand écran, 48 à 64 sur mobile.
- Mouvement : une courbe `cubic-bezier(0.22, 1, 0.36, 1)` ; survol 120 à 180 ms sur couleur uniquement ;
  **un seul moment au chargement** : les tuiles du pavage se posent en cascade (≈ 700 ms, une fois, CSS pur),
  désactivé en mouvement réduit.
- Focus : anneau de 3 px, jamais masqué par l'en-tête fixe.
- Marque : le nom en texte, avec une petite tuile plate d'une couleur comme repère.

### Ce qui est volontairement écarté

Dégradés, lueurs, verre, grain, bento, pilules, photo, majuscules espacées, étiquettes au-dessus des
titres, numérotation sans suite, flèches `→`, points médians en séries, animations par section, vidéo,
image générée, motif dynamique (reporté à la spec 003), reprise de tout élément des sites de référence.

## 4. Textes proposés (à valider)

Aucune affirmation hors CV et indications de l'utilisateur.

- **Accroche** : « Des logiciels sur-mesure, centrés sur le besoin, construits pour durer »
- **Messages clés** (titre ≤ 40 caractères, texte ≤ 160) :
  1. « Plus de quinze ans de métier » : « Concevoir, livrer et faire évoluer des applications web en production, du backend au frontend. »
  2. « Un code qui dure » : « Clean code et clean architecture : revues de code, analyse statique, tests, principes SOLID. »
  3. « Pensé pour l'usage » : « Le besoin fonctionnel d'abord, pour des logiciels sur-mesure vraiment adaptés aux utilisateurs. »
- **Cartouche** : Discipline « Ingénieur logiciel fullstack » ; Lieu « Bordeaux, full remote possible » ; Depuis « 2010 ».
- **Polyvalence** (expertise) : développement, ingénierie logicielle, architecture, DevOps et administration système,
  relation utilisateur, UX design.

## 5. Conséquences sur le plan et les tâches (si validé)

| Élément | Changement |
|---------|-----------|
| `research.md` D4, T037 | **supprimer** la révélation au défilement ; remplacer par la cascade des tuiles au chargement |
| `research.md` D5, T010 | Geist seul (≈ 29 Ko), au lieu d'une seconde police |
| T008, tokens | palette encre et papier calque ci-dessus (et non chaude) |
| T029 Expertise, T031 Projets, T025 | index à filets et mise en avant d'un projet, au lieu de cartes identiques |
| Nouveau composant | `Cartouche.astro` (accueil, métadonnées de projet, déclaration) |
| T018 `HeroMotif` | porte aussi l'animation d'assemblage, désactivée en mouvement réduit |
| Spec FR-012 | inchangée (« apparition douce » reste permise) |

## 6. Validation (T004)

À répondre avant d'écrire du code :

1. `/design` désigne-t-il bien `frontend-design` ?
2. Univers « plan d'architecte » (cyanotype en sombre, calque en clair) : validé ?
3. Palette et accent bleu : validés ?
4. Geist seul, sans police à chasse fixe : validé ?
5. Pas de cartes : index à filets, un projet mis en avant : validé ?
6. Un seul mouvement (cascade des tuiles), plus de révélation par section : validé ?
7. Textes de la section 4 : validés, ou à reformuler ?

## 7. Revue finale (T043)

Relecture de la page construite (1440 px et 375 px, thèmes clair et sombre), avec `/unslop` :

- Aucun dégradé, halo, emoji, ombre, pilule, majuscule espacée, révélation par section ni numérotation.
- Un seul moment riche : le pavage ; le reste est neutre, accent bleu rare.
- Écarts assumés : le pavage occupe beaucoup de place sur grand écran (voulu : c'est le seul visuel) ;
  sur mobile il est réduit à une bande pour garder les trois messages dans le premier écran ;
  la mise en avant de projet est `ajat-mairie` (premier de la collection, ordre alphabétique de l'identifiant).
- Aucun texte, image ni élément des deux sites de référence n'est repris.
- Mesures : 39,7 Ko, 4 requêtes, 1 police (Geist), Lighthouse ≥ 95 sur les 4 catégories.


## 8. Note du 2026-11-30 : nouvelle identité visuelle (spec 004)

Cette note complète le document sans en modifier l'historique : les sections 1 à 7 décrivent la direction
livrée par la spec 002 (« plan d'architecte », cobalt, Geist).

- **Règle « sans cartes ni pilules » levée.** Le site était jugé « trop sobre : il manque de design ». Les
  services et les projets passent sur des **plaques** (cadre arrondi au rayon des boutons, sans ombre, filet
  d'accent en tête, en-tête graphique) ; les trois points forts occupent un **bandeau pleine largeur teinté** ;
  les sections alternent deux fonds. Les pilules et les ombres restent écartées.
- **Palette et police.** Direction « calque viridian » : fond `#f2f5f1`, encre `#10201c`, accent `#0b6e5d`
  (thème sombre : fond `#0a1512`, accent `#4fd1b0`), police Instrument Sans seule. Les valeurs sont des jetons
  contrôlés par `scripts/check-contrast.mjs` (nouvelles paires pour le bandeau et le focus sur fond d'accent).
- **Pavage.** Il devient un pavage de Truchet généralisé (dix formes, une tirée à chaque affichage) animé à
  l'arrivée puis seulement sur geste ; la tuile sert de signature (glyphe de titre, frises et vignettes en arcs
  concentriques). La mention « motif dynamique (reporté à la spec 003) » de la section 3 est remplacée par cette
  mise en œuvre.
- **JavaScript.** Un script de 1 Ko au plus est admis pour ce seul usage (constitution v1.4.0, principe I).
- **Références.** `specs/004-visual-identity/spec.md` (décisions), `plan.md`, `research.md`, et
  `revue/depart.md` pour la note de départ du site avant cette refonte.
