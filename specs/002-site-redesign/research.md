# Research: Refonte visuelle moderne et sobre

Aucune ligne `NEEDS CLARIFICATION` ne subsistait. Les décisions fixent les choix ouverts du plan.

## D1. Processus de design et skills imposés

- **Decision**: trois temps. (1) Audit de la page actuelle avec `/unslop`, puis direction avec le skill
  de design frontend (`frontend-design:frontend-design`, interprétation de « `/design` »), consignée
  dans `design-direction.md` et validée par l'utilisateur. (2) Implémentation par passes : espacement,
  couleur, typographie, mise en page, détails, motif, mouvement. (3) Revue finale avec `/unslop`.
- **Rationale**: demande explicite de l'utilisateur. `unslop` sait repérer les défauts d'une interface
  « générique » et propose une direction avant d'éditer, ce qui laisse un point de validation. Les deux
  sites de référence sont des inspirations de style, pas des modèles à copier.
- **Constats vérifiés**: `unslop@heydamir` est installé mais absent de la liste de skills de la session
  courante (recharger les plugins) ; aucun skill nommé `design` n'est installé, `frontend-design`
  est le plus proche.
- **Alternatives considered**: design sans skill (écarté, demandé par l'utilisateur) ; génération
  d'images par un service externe, fonction optionnelle d'`unslop` (écartée : payant, poids, RGESN) ;
  vidéo « story » (hors objet).

## D2. Motif géométrique statique, généré au build

- **Decision**: un module TypeScript pur `motif.ts` produit un pavage de Truchet seedé (quarts de
  cercle ou diagonales aléatoires sur une grille), rendu en SVG inline par `HeroMotif.astro`, avec les
  couleurs de jetons CSS (`currentColor`/variables). La graine est une valeur de configuration fixe :
  le build est reproductible.
- **Rationale**: aucun JavaScript client (principe I), poids faible (SVG ≤ 15 Ko), couleurs de thème
  sans calcul côté navigateur, testable en unitaire (même graine → même sortie ; cases dans la grille).
  Le même module pourra servir de repli et de générateur côté client dans la spec 003.
- **Alternatives considered**: CSS pur (dégradés et grille) : plus léger mais peu distinctif ; image
  PNG/WebP générée : plus lourde et non thémable ; canvas JavaScript : reporté à la spec 003 ;
  fractale (arbre, Sierpinski) : plus délicate à régler sans gêner le texte.

## D3. En-tête fixe et navigation sans JavaScript

- **Decision**: en-tête `position: sticky`, contenant la marque, la navigation par ancres et le bouton
  de contact. Sur petit écran, l'en-tête garde la marque et le contact, et masque la liste d'ancres.
  `scroll-padding-top` égal à sa hauteur sur `html` pour que ni les ancres ni le focus clavier ne
  passent sous lui.
- **Rationale**: contact visible à toute position (SC-002), aucun JavaScript, focus non masqué
  (FR-017). Une seule page : le critère RGAA des systèmes de navigation multiples ne s'applique pas ; le
  lien d'évitement reste présent.
- **Alternatives considered**: menu hamburger avec `<details>` (ne se referme pas après un clic sur une
  ancre sans JavaScript) ; liste d'ancres défilante sur mobile (encombre l'en-tête fixe).

## D4. Révélation au défilement en CSS

- **Decision**: animations liées au défilement (`animation-timeline: view()`) uniquement sous
  `@supports` et `prefers-reduced-motion: no-preference`. Amplitude faible (léger décalage vertical et
  opacité de 0,6 à 1). Sans support ou en mouvement réduit : aucune animation, contenu visible.
- **Rationale**: effet « moderne » sans JavaScript ; le contenu n'est jamais masqué en l'absence
  d'animation (FR-012) ; RGESN : pas de boucle ni de calcul permanent.
- **Alternatives considered**: IntersectionObserver (JavaScript, écarté) ; animations toujours actives
  (contraire au mouvement réduit).

## D5. Typographie et poids

- **Decision**: au plus deux fichiers de police auto-hébergés, au plus 90 Ko au total. Départ :
  la police variable actuelle pour le texte ; une police d'affichage ou à chasse fixe pour les titres
  et étiquettes uniquement si la direction de design la justifie, en sous-ensemble latin. Une seule
  précharge, celle de la police du titre.
- **Rationale**: RGESN (peu de polices et de graisses), LCP, budget de 150 Ko. Les références utilisent
  trois ou quatre familles, ce qui dépasserait le budget.
- **Alternatives considered**: polices système seules (le plus léger, moins distinctif) ; polices
  tierces (requête externe, interdit).

## D6. Thèmes clair et sombre de même soin

- **Decision**: deux palettes complètes définies dans `tokens.css` (jetons sémantiques :
  fond, surface, texte, texte atténué, accent, accent sur fond, bordure, focus, motif). Le thème suit
  `prefers-color-scheme` ; `check-contrast` vérifie chaque paire dans les deux thèmes (texte 4,5:1,
  composants 3:1). `forced-colors` : le motif est masqué, bordures conservées.
- **Rationale**: FR-010 et FR-017. Un thème n'est pas une inversion de l'autre : chaque palette est
  réglée à l'œil puis validée par le script.
- **Alternatives considered**: bascule manuelle (écartée en clarification) ; thème unique.

## D7. Évolution des contenus

- **Decision**: trois collections (`highlights`, `principles`, `declaration`), deux domaines
  d'expertise supplémentaires (DevOps et systèmes, relation utilisateur et UX), un champ `kind` et des
  `technologies` sur les projets, une mention de télétravail dans le profil. Tout vient du CV et des
  indications de l'utilisateur ; les textes d'accroche et du résumé sont reformulés pour porter les
  trois messages, après validation.
- **Rationale**: FR-001, FR-005, FR-007, FR-008, FR-019 ; validation Zod au build (principe IV).
- **Alternatives considered**: textes en dur dans les composants (contraire à la séparation
  contenu et présentation).

## D8. Vérification RGAA

- **Decision**: trois niveaux. (1) axe en E2E dans les deux thèmes. (2) Tests ciblés : focus non masqué
  par l'en-tête fixe, contraste forcé, agrandissement à 200 %, 320 px, espacement du texte
  modifié, lien d'évitement. (3) Revue manuelle consignée dans `quickstart.md` (clavier, lecteur
  d'écran) et reportée dans la déclaration du pied de page (état, date, limites).
- **Rationale**: l'automatisation ne couvre qu'une partie des critères RGAA ; la déclaration reste
  honnête (auto-évaluation, FR-019).
- **Alternatives considered**: audit externe (hors budget) ; axe seul (insuffisant).

## D9. Vérification RGESN et budget

- **Decision**: `check-budget.mjs` calcule, depuis `dist/`, le poids compressé et le nombre de
  requêtes du chargement initial et échoue au-delà de 150 Ko ou 10 requêtes, ou à la moindre
  référence externe. Un test de vie privée existant couvre l'absence de tiers. L'EcoIndex est mesuré
  à la main après déploiement (outil en ligne) et consigné dans la déclaration.
- **Rationale**: FR-018 et SC-008 ; le budget devient un garde-fou en CI.
- **Alternatives considered**: mesure par navigateur réel en CI (plus fidèle, plus lente ; Lighthouse
  complète déjà avec `total-byte-weight`).

## D10. Tests E2E adaptés

- **Decision**: adapter les tests existants à la nouvelle structure (identifiants stables
  `data-testid` conservés) ; ajouter `layout.spec.ts` : en-tête fixe avec contact visible à plusieurs
  positions de défilement, ancres non masquées, mise en page sans débordement de 320 à 1920 px,
  messages clés et mention de la localisation discrète.
- **Rationale**: SC-002, SC-009, FR-003, FR-013.
- **Alternatives considered**: tests visuels par comparaison d'images (fragiles, hors périmètre).
