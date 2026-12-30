# Feature Specification: Une identité visuelle affirmée

**Feature Branch**: `004-visual-identity`

**Created**: 2026-11-29

**Status**: Implemented (revue manuelle T053 et validation de l'auteur à faire)

**Input**: User description: "Donner au site un vrai parti pris visuel. Aujourd'hui le design est jugé « trop sobre, il manque de design » : il est propre, accessible et léger, mais il manque de caractère et de relief. Le contenu ne change pas. Pièce maîtresse : une animation procédurale « classe et stylée », sans JavaScript client."

## Contexte

La refonte (spec 002) a posé un « plan d'architecte » : papier et encre, accent cobalt, une seule police, un pavage géométrique à l'accueil, un en-tête fixe, deux thèmes. La spec 003 a rempli le site de contenu (offre, réalisations, contact). Le résultat est propre, accessible et léger, mais l'auteur le juge « trop sobre : il manque de design ». Seul le pavage de l'accueil porte le style ; le reste est une suite de sections à filets fins qui se ressemblent.

Cette spécification donne au site un parti pris visuel reconnaissable, dont la pièce maîtresse est une animation générée de façon procédurale à la construction du site : le navigateur ne calcule aucun dessin, et seul un petit script, encadré par la constitution, réagit aux gestes du visiteur et tire la forme affichée. Le contenu rédactionnel ne change pas : seule la forme évolue.

## Clarifications

### Session 2026-11-29

- Q: L'animation du pavage est-elle calculée à l'avance ou générée en direct dans le navigateur ? → A: Calculée à l'avance : même séquence à chaque visite, aucun code exécuté dans le navigateur. Le rendu en direct (hasard à chaque visite, réaction au curseur) reste une évolution possible, hors de cette spec. Précisé le 2026-11-30 : le dessin reste calculé à l'avance, mais la forme change à chaque affichage et le clic est géré par un petit script encadré par la constitution v1.4.0 (voir les hypothèses).
- Q: Le mouvement lent se termine-t-il de lui-même ou continue-t-il en boucle avec une pause ? → A: Il se termine de lui-même en moins de 5 secondes après le chargement (cascade, puis quelques pièces qui pivotent), puis l'accueil reste fixe ; aucun bouton de pause.
- Q: Garde-t-on l'identité actuelle ou change-t-on nettement de palette et de typographie ? → A: Changement net, direction « calque viridian » : fond papier calque teinté de vert, encre vert très sombre, accent vert profond (thème clair : fond #f2f5f1, encre #10201c, accent #0b6e5d ; thème sombre : fond #0a1512, accent #4fd1b0), police Instrument Sans (une seule famille). Le pavage actuel est jugé trop simple : il doit devenir plus sophistiqué.
- Q: Quel motif pour l'accueil, et lequel pour les frises, vignettes et bandeau d'appel à l'action ? → A: Accueil en « Flux » (tuiles de Truchet généralisées : courbes qui se prolongent d'une case à l'autre, deux tons) ; frises, vignettes et bandeau d'appel à l'action en « Spaghetti » (arcs concentriques fins, tuiles de 1×1 à 3×3), inspiré du projet Turtletoy « Spaghetti Turtellini ». Le Spaghetti est d'abord une version simplifiée : la continuité des lignes entre tuiles voisines est à construire.
- Q: Quel mouvement sur l'accueil, au-delà des 5 premières secondes ? → A: Option C, après essai sur banc d'essai : 5 secondes d'arrivée (cascade, puis vingt pièces qui pivotent à tour de rôle), puis le mouvement n'existe que si le visiteur agit. Sur appareil à pointeur (souris) : le survol d'une pièce ne fait qu'un indice (la pièce change brièvement de ton et revient seule en une demi-seconde, pour suggérer qu'un clic la fait bouger ; une oscillation de quelques degrés a été essayée et écartée parce qu'elle casse le raccord avec les pièces voisines) ; chaque clic la fait tourner d'un cran et elle reste dans sa nouvelle position, sans retour (décisions du 2026-11-30, remplacent « chaque survol fait un cran » et le cycle « pas, maintien, retour »). Sur appareil tactile : chaque appui la fait tourner d'un cran, et le mouvement est aussi lié au défilement, avec de nombreuses pièces en mouvement en même temps, par vagues qui se chevauchent. « Réduire les animations » : coupe tout, arrivée comprise ; la composition s'affiche directement dans son état final (décision du 2026-11-30, après avoir envisagé de garder les 5 secondes d'arrivée : celles-ci contiennent des rotations et des zooms). Tirage libre et pièces « identiques à toute rotation » remplacées (décisions du 2026-11-30). Chaque pièce animée est une couche séparée (coût mesuré 5 à 8 fois plus faible).
- Q: Un script minuscule (clic cumulatif, indice au survol joué jusqu'au bout) est-il acceptable malgré le principe I ? → A: Oui (2026-11-30) ; la constitution a été amendée pour ce cas (version 1.4.0, 2026-11-30), avec la justification de l'hypothèse « Mécanisme du clic et de l'indice au survol ».
- Q: Quelle finesse de grille pour le pavage de l'accueil ? → A: ×2 (deux fois plus de colonnes que la grille standard, quatre fois plus de cases), après essai de ×1 à ×8. Le coût du mouvement sera mesuré une fois la forme choisie, sur cette seule combinaison.

## User Scenarios & Testing _(mandatory)_

### User Story 1 - Une première impression forte à l'accueil (Priority: P1)

Un client potentiel ou un recruteur ouvre l'accueil. En quelques secondes il doit sentir un site « dessiné » par quelqu'un qui a un regard : une composition affirmée, une hiérarchie nette entre le titre, l'accroche et l'invitation à écrire, et un pavage animé qui donne de la vie sans détourner de l'essentiel.

**Why this priority**: c'est le premier écran ; il décide en quelques secondes si le visiteur lit la suite. C'est aussi l'endroit où le reproche « trop sobre » se voit le plus.

**Independent Test**: faire regarder l'accueil pendant 10 secondes à un relecteur qui n'a jamais vu le site, puis lui demander un adjectif et ce qu'il retient ; il évoque le caractère visuel (et non « un CV propre ») et sait dire comment contacter l'auteur (SC-001, SC-002).

**Acceptance Scenarios**:

1. **Given** un visiteur qui arrive sur l'accueil, **When** la page s'affiche, **Then** les pièces du pavage se posent en cascade puis quelques pièces bougent lentement et sans à-coup, pendant que le titre, l'accroche et le bouton de contact restent lisibles à tout instant.
2. **Given** deux affichages successifs qui tirent la même forme, **When** l'accueil s'affiche, **Then** la séquence est identique (mêmes pièces, mêmes moments) ; **Given** deux affichages successifs, **Then** la forme du pavage peut différer (tirage parmi dix formes) alors que le contenu et la mise en page autour sont identiques.
3. **Given** un visiteur qui préfère limiter les animations, **When** l'accueil s'affiche, **Then** le pavage apparaît fixe, dans son état final, sans aucun mouvement.
4. **Given** un visiteur en contraste forcé, **When** l'accueil s'affiche, **Then** la décoration est masquée et tout le contenu reste lisible et utilisable.

---

### User Story 2 - Un mouvement maîtrisé, qui n'abîme rien (Priority: P1)

Le mouvement donne du relief mais ne gêne jamais : il n'empêche pas de lire, ne consomme pas inutilement la batterie, ne décale pas la page et peut être arrêté.

**Why this priority**: sans ces garde-fous, l'animation contredirait l'accessibilité et la sobriété que le site revendique (RGAA, RGESN). Elle est indissociable de la pièce maîtresse.

**Independent Test**: vérifier, avec les préférences du système et des mesures automatisées, que le mouvement respecte la préférence de mouvement réduit, se termine de lui-même, n'anime que des propriétés bon marché et ne provoque aucun décalage de mise en page (SC-003, SC-004).

**Acceptance Scenarios**:

1. **Given** la préférence « réduire les animations », **When** n'importe quelle page s'affiche, **Then** aucune animation n'est jouée : l'accueil s'affiche directement dans son état final et rien ne bouge, ni à l'arrivée, ni au survol, ni au clic, ni au défilement.
2. **Given** l'accueil qui vient de se charger, **When** 5 secondes se sont écoulées, **Then** tout mouvement est terminé et la page reste fixe, sans bouton ni action requise du visiteur.
3. **Given** l'animation en cours, **When** la page est mesurée, **Then** le décalage cumulé de mise en page reste nul et seules des propriétés sans recalcul de mise en page changent.
4. **Given** un petit appareil ou un mode économie d'énergie, **When** la page s'affiche, **Then** le nombre de pièces animées en même temps reste faible et le contenu est utilisable sans attendre la fin du mouvement.
5. **Given** un visiteur à la souris, **When** son pointeur passe sur une pièce, **Then** la pièce s'éclaircit brièvement puis revient seule à son ton en une demi-seconde (indice qu'un clic la fait bouger), sans à-coup même si le pointeur est parti entre-temps, et sans rien déplacer ; **When** il clique, **Then** elle tourne d'un cran et y reste, et un clic suivant la fait avancer d'un cran de plus (FR-024).
6. **Given** un visiteur sur téléphone ou tablette, **When** il fait défiler l'accueil, **Then** de nombreuses pièces pivotent en même temps, par vagues qui se chevauchent ; **When** il appuie sur une pièce, **Then** elle tourne d'un cran et y reste ; la page reste lisible et complète sans ces effets (FR-025).

---

### User Story 3 - Un langage visuel cohérent sur toute la page (Priority: P2)

Le visiteur qui descend dans la page retrouve la même signature visuelle : la tuile du pavage reprise comme élément de marque (devant les titres de section, en frises, en vignettes, sur le bandeau d'appel à l'action), des « plaques » pour les services et les projets, un bandeau teinté pour les trois points forts, et un rythme plus marqué entre les sections.

**Why this priority**: une animation forte à l'accueil suivie de sections identiques donnerait l'impression de deux sites collés. La cohérence transforme un effet en identité.

**Independent Test**: parcourir la page de haut en bas et vérifier que chaque section reprend la même famille de formes et de couleurs, sans ajouter une seule ligne de contenu (SC-002, SC-007).

**Acceptance Scenarios**:

1. **Given** les sections de la page, **When** le visiteur défile, **Then** chaque titre de section, le bandeau d'appel à l'action et les vignettes partagent la même signature (formes de la tuile, couleurs de l'accent).
2. **Given** les services et les projets, **When** ils s'affichent, **Then** ils sont présentés sur des plaques distinctes, lisibles et alignées, avec un en-tête graphique.
3. **Given** les trois points forts, **When** ils s'affichent, **Then** ils occupent un bandeau pleine largeur de couleur distincte, avec une typographie plus grande que le texte courant.
4. **Given** le survol d'une plaque ou d'un lien, **When** le pointeur passe dessus, **Then** seule la couleur ou la bordure change, sans déplacement.
5. **Given** les thèmes clair et sombre, **When** la page s'affiche dans chacun, **Then** les deux rendus ont le même soin et les mêmes contrastes.

---

### User Story 4 - Le site reste léger, accessible et honnête (Priority: P2)

Le design ne coûte rien aux engagements du site : budget de chargement, accessibilité, écoconception, thèmes, et déclarations qui disent la vérité.

**Why this priority**: ces engagements sont la crédibilité du site auprès d'un client sensible à l'accessibilité ou à la sobriété ; un design qui les casse se retournerait contre l'auteur.

**Independent Test**: lancer les contrôles automatisés existants, sans en assouplir aucun, et relire les déclarations d'accessibilité et d'écoconception (SC-004, SC-005, SC-008).

**Acceptance Scenarios**:

1. **Given** le site refondu, **When** les contrôles existants s'exécutent, **Then** ils passent tous sans modification des seuils ni suppression de test.
2. **Given** les nouvelles couleurs, **When** le contrôle de contraste s'exécute, **Then** chaque nouvelle paire texte/fond est couverte et respecte le seuil.
3. **Given** l'animation et la décoration ajoutées, **When** les déclarations sont relues, **Then** elles décrivent exactement ce que fait le site (poids, mouvement, limites).
4. **Given** la documentation de direction du design, **When** la refonte est livrée, **Then** elle est à jour (règle « sans cartes ni pilules » levée, note datée, README).

---

### Edge Cases

- Préférence de mouvement réduit, contraste forcé, impression : la page reste complète et lisible, sans mouvement ni décoration obligatoire (à l'impression, toutes les décorations sont masquées : FR-028). Le mode économie d'énergie des appareils n'expose aucune préférence standard : il est couvert par le petit nombre de pièces animées (FR-004) et par « réduire les animations » (FR-005).
- Écran étroit (moins de 48 rem) : le pavage est affiché dans une bande de hauteur réduite obtenue en recadrant au centre un cadre 3:2, jamais en déformant les pièces (FR-001).
- Navigateur sans prise en charge des effets liés au défilement : la page est identique, sans l'effet.
- Très petit écran (320 px) et très grand écran (1920 px et plus) : aucune décoration ne fait déborder la page ni ne masque du texte ; le titre garde sa lisibilité.
- Zoom du texte à 200 % et espacement du texte modifié : plaques et bandeaux ne coupent aucun texte.
- Thème sombre : la décoration et le bandeau teinté gardent un contraste suffisant ; aucun effet ne dépend d'une couleur seule pour porter l'information.
- Focus clavier sur fond d'accent (bandeau d'appel à l'action) ou sur une plaque : le contour reste visible.
- Titre de section très long : le motif de signature n'écrase ni ne chevauche le texte.
- Pages secondaires (déclarations, page d'erreur) : elles reprennent la même identité sans animation lourde.
- Pour une forme donnée, pavage et séquence sont identiques à chaque affichage : un changement de contenu ne modifie pas la séquence existante ; un changement volontaire de graine est documenté.
- Variante tirée introuvable, en échec ou trop lente à charger : la forme par défaut s'affiche, sans erreur visible ni décalage de mise en page.
- Script inactif (désactivé, bloqué, en échec) : la forme par défaut s'affiche, complète, sans clic ni indice.

## Requirements _(mandatory)_

### Functional Requirements

- **FR-001**: L'accueil MUST présenter une composition affirmée où la hiérarchie entre le titre, l'accroche, l'ouverture et le bouton de contact est immédiatement lisible, sur mobile comme sur ordinateur ; sur écran étroit, le pavage est recadré dans une bande de hauteur réduite sans déformer les pièces.
- **FR-002**: Le pavage de l'accueil MUST être animé : les pièces se posent en cascade au chargement, puis vingt pièces pivotent à tour de rôle (départs échelonnés de 0,115 s entre 0,8 s et 3,0 s après le début de l'arrivée, jamais deux au même instant), le tout dans les 5 secondes qui suivent le chargement (FR-006).
- **FR-003**: Chacune des variantes retenues du pavage (dix au départ ; la mesure du coût peut en écarter, voir l'hypothèse « Forme différente à chaque affichage ») et sa séquence MUST être entièrement calculées avant la mise en ligne à partir d'une graine fixe : pour une forme donnée, le dessin et la séquence sont identiques à chaque affichage. Le navigateur ne calcule aucun dessin ; la forme affichée est tirée au hasard parmi les variantes retenues à chaque affichage (hypothèse « Forme différente à chaque affichage »).
- **FR-004**: Le mouvement MUST ne modifier que des propriétés qui ne provoquent ni recalcul de mise en page ni décalage, : seules la rotation, l'échelle et l'opacité sont animées, chaque pièce animée formant une couche séparée. Le mouvement qui démarre seul MUST rester limité à 8 pièces en mouvement simultané au plus ; le mouvement déclenché par le visiteur (FR-024, FR-025) peut en concerner davantage, dans la limite d'un coût mesuré et documenté.
- **FR-005**: Lorsque la préférence « réduire les animations » est active, le site MUST ne jouer aucune animation (ni arrivée, ni indice au survol, ni clic, ni appui, ni défilement, ni mouvement lent) : la composition s'affiche directement dans son état final et le pavage ne réagit ni au survol ni au clic.
- **FR-006**: Tout mouvement qui démarre seul MUST se terminer de lui-même en moins de 5 secondes après le chargement, y compris lorsque l'accueil attend la variante tirée (attente de 1 seconde au plus, puis arrivée de 3,9 secondes au plus) ; la page reste ensuite fixe, sans boucle ni bouton de pause.
- **FR-007**: Au survol, les éléments interactifs et les plaques MUST ne changer que de couleur ou de bordure, sans déplacement ni agrandissement. Le pavage décoratif de l'accueil fait exception (FR-024).
- **FR-008**: Les effets liés au défilement (FR-025) MUST être une amélioration optionnelle : en leur absence, la page MUST rester complète et identique en contenu.
- **FR-009**: La tuile du pavage MUST servir de signature à toute la page : devant les titres de section, en frises, en vignettes et sur le bandeau d'appel à l'action, avec les mêmes formes et couleurs.
- **FR-010**: Les services et les projets MUST être présentés sur des plaques (cadre, filet d'accent en tête, en-tête graphique) à la place des simples filets.
- **FR-011**: Les trois points forts MUST occuper un bandeau pleine largeur de teinte distincte, avec une typographie plus grande que le texte courant.
- **FR-012**: La page MUST avoir un rythme visuel plus marqué entre les sections (alternance de fonds, échelle typographique et titres plus affirmés) sans modifier l'ordre ni le contenu des sections.
- **FR-013**: Les thèmes clair et sombre MUST recevoir le même soin ; chaque nouvelle paire de couleurs texte/fond MUST être déclarée dans les jetons de couleur et couverte par le contrôle de contraste.
- **FR-014**: Toute décoration (pavage, frises, vignettes, glyphes) MUST être ignorée par les technologies d'assistance, MUST être masquée en contraste forcé, et ne MUST jamais porter une information absente du texte.
- **FR-015**: Le focus clavier MUST rester visible sur tous les fonds, y compris sur fond d'accent et sur les plaques.
- **FR-016**: Aucune page ne MUST déborder horizontalement de 320 à 1920 px, avec zoom du texte à 200 % et textes longs.
- **FR-017**: La page d'accueil MUST rester sous 150 Ko et 10 requêtes, avec une seule police, aucune ressource tierce, aucun cookie, aucun JavaScript pour le contenu et, pour la présentation, uniquement le script encadré par le principe I (au plus 1 Ko, contenu complet sans lui).
- **FR-018**: Les textes du site (offre, réalisations, contact, déclarations) MUST rester identiques à ceux livrés par la spec 003, à l'exception de la date, de la méthode, des limites et des lignes de mesure des déclarations, mises à jour selon FR-021 ; aucune section n'est ajoutée ni retirée.
- **FR-019**: Les pages secondaires (déclarations d'accessibilité et d'écoconception, page d'erreur) MUST reprendre la même identité visuelle, sans animation de fond.
- **FR-020**: Les contrôles existants (qualité du code, tests, contraste, budget, images, identité, audits automatisés) MUST tous continuer de passer, sans assouplissement.
- **FR-021**: La documentation MUST être mise à jour : note datée dans le document de direction de la refonte (règle « sans cartes ni pilules » levée), README, et déclaration d'écoconception si le bilan change.
- **FR-022**: Le site MUST adopter la direction « calque viridian » (palette et police) dans les deux thèmes, et l'image de partage, l'icône du site et la couleur d'interface des navigateurs MUST suivre la nouvelle identité ; l'ancien accent et l'ancienne police ne MUST plus apparaître.
- **FR-023**: Le pavage de l'accueil MUST être plus sophistiqué qu'un assemblage de pièces simples : chaque case porte une tuile à plusieurs points de raccord, de sorte que les courbes se prolongent d'une case à l'autre en formes fluides à deux tons ; les frises, vignettes et le bandeau d'appel à l'action MUST utiliser un second registre, fait d'arcs concentriques fins. Les deux registres partagent la même palette.
- **FR-024**: Sur appareil à pointeur, le survol d'une pièce du pavage de l'accueil MUST jouer un indice qui ne déplace rien : la pièce s'éclaircit (opacité ramenée à environ la moitié) puis revient seule à son ton en 0,5 seconde environ. L'indice va jusqu'au bout, sans saut, même si le pointeur quitte la pièce avant la fin ; il ne se rejoue qu'après être sorti de la pièce puis revenu. Le survol ne fait jamais avancer la pièce. Un clic MUST faire tourner la pièce d'un cran (un quart de tour pour le carré, 60° ou 120° pour l'hexagone et le triangle, ce qui reste un assemblage valide) : la pièce reste dans sa nouvelle position, sans retour à l'état initial, les rotations s'additionnent d'un clic à l'autre et, après un tour complet, la pièce retrouve son dessin d'origine sans à-coup. Le cran dure environ 0,9 seconde ; deux clics rapides font deux crans. Le geste équivalent au toucher (appui) fait avancer la pièce du même cran ; sans pointeur, il n'y a pas d'indice.
- **FR-025**: Sur appareil tactile, chaque appui sur une pièce MUST la faire tourner d'un cran (FR-024) et le mouvement du pavage de l'accueil MUST aussi être lié au défilement de la page : de nombreuses pièces (au moins un tiers) sont en mouvement en même temps à certains moments, chacune sur sa propre plage de défilement décalée. Sans prise en charge de ce mécanisme, le pavage reste fixe après les 5 secondes d'arrivée.
- **FR-026**: Les pièces du pavage MUST respecter la règle de raccord : toute rotation appliquée à une pièce (par le mouvement de départ, le survol ou le défilement) MUST aboutir à une pièce dont les deux tons se raccordent à ceux de ses voisines.
- **FR-027**: Tout mouvement d'une pièce MUST faire changer visiblement son dessin : une pièce dont le dessin reste identique quelle que soit la rotation autorisée pour sa forme (et non pas seulement à 180°) ne MUST ni être tirée dans le pavage, ni être choisie pour le mouvement de départ, ni rester sans effet au clic ou au défilement. Mécanisme retenu : ces pièces sont remplacées, à la génération, par une pièce dont le dessin change ; le fondu vers une autre pièce est écarté.
- **FR-028**: À l'impression, toutes les décorations (pavage, frises, vignettes, glyphes, motifs des bandeaux) MUST être masquées et le texte MUST rester lisible, sans fond coloré.

### Key Entities

- **Pavage animé** : ensemble de pièces (forme, position, couleur) dérivé d'une graine fixe ; chaque pièce porte ses propres paramètres de mouvement (moment de départ, durée, sens, teinte d'arrivée).
- **Variante de pavage** : l'une des dix formes (carré, hexagone ou triangle, avec son nombre de sections), avec sa graine fixe, ses pièces et sa séquence ; l'hexagone 2 sections est la variante par défaut.
- **Séquence de mouvement** : enchaînement propre à une variante, identique à chaque affichage de cette variante (cascade d'arrivée, puis mouvements lents espacés), qui se termine en moins de 5 secondes.
- **Signature visuelle** : jeu de formes dérivé de la tuile (glyphe de titre, frise, vignette, motif du bandeau d'appel à l'action).
- **Plaque** : unité de présentation d'un service ou d'un projet (cadre, filet d'accent, en-tête graphique, corps de texte).
- **Bandeau** : zone pleine largeur de teinte distincte (points forts, appel à l'action).

## Success Criteria _(mandatory)_

### Measurable Outcomes

- **SC-001**: Une relecture critique indépendante (cinq relecteurs, faute de relecteurs humains) note le site « distinctif et professionnel » à 4 sur 5 au moins, contre une note de départ mesurée avant le travail et consignée.
- **SC-002**: Après 10 secondes d'observation de l'accueil, au moins 4 relecteurs sur 5 décrivent un caractère visuel (et non un simple CV propre) et savent dire comment contacter l'auteur.
- **SC-003**: Avec la préférence « réduire les animations », 0 élément animé dès le chargement (arrivée comprise) sur toutes les pages, même si le visiteur survole, clique, appuie ou fait défiler ; sans elle, 0 élément animé 5 secondes après le chargement tant que le visiteur n'agit pas (survol, clic, appui ou défilement).
- **SC-010**: Pour chaque pièce du pavage, la pièce obtenue après son mouvement a un dessin différent de celle d'avant (0 pièce « sans effet », vérifié sur toutes les pièces tirées).
- **SC-009**: Un clic fait pivoter une pièce d'un cran exactement (angle atteint = angle prévu, vérifié par test) et elle y reste ; n clics successifs donnent n crans, et un tour complet de crans ramène le dessin d'origine ; le survol éclaircit la pièce puis la ramène exactement à son ton en une demi-seconde, sans aucun déplacement (position et angle inchangés, vérifié par test), sans saut même si le pointeur part avant la fin, et sans jamais avancer la pièce ; au défilement, au moins un tiers des pièces sont en mouvement simultané à un moment donné.
- **SC-004**: Le décalage cumulé de mise en page reste à 0 ; la page d'accueil reste sous 150 Ko et 10 requêtes, avec 0 requête tierce, 0 octet de JavaScript pour le contenu et au plus 1 Ko de script pour le motif ; Lighthouse ≥ 95 sur les 4 catégories.
- **SC-005**: Aucune violation d'accessibilité automatisée sur les 3 pages en thèmes clair et sombre ; 100 % des paires texte/fond respectent le seuil de contraste ; focus visible sur tous les fonds.
- **SC-006**: Pour une forme imposée, deux chargements successifs de l'accueil produisent la même séquence (mêmes pièces aux mêmes instants) ; chacune des formes retenues s'affiche et respecte tous les critères de cette spec, dans les deux thèmes.
- **SC-007**: Chaque section de la page reprend la signature visuelle (vérifiée section par section) sans ajout de contenu.
- **SC-008**: 0 débordement horizontal de 320 à 1920 px ; les textes visibles du site sont identiques avant et après (0 différence rédactionnelle) ; tous les contrôles existants passent sans seuil assoupli.

## Assumptions

- **Animation** : la forme des pièces et leurs mouvements sont calculés à l'avance (clarification du 2026-11-29) ; le navigateur ne calcule aucun dessin. Seul un script minuscule, encadré par le principe I (version 1.4.0), réagit au clic, joue l'indice jusqu'au bout et tire la forme affichée (voir « Mécanisme du clic et de l'indice au survol »).
- **« Jamais deux en même temps »** est compris comme : aucune paire de pièces ne démarre à l'instant, et, pour le mouvement qui démarre seul, le nombre de pièces en mouvement simultané reste faible. Le mouvement déclenché par le visiteur n'est pas concerné (FR-024, FR-025).
- **Durée du mouvement** : le mouvement se termine de lui-même en moins de 5 secondes après le chargement (clarification du 2026-11-29) ; une boucle continue avec pause native est écartée.
- **Identité** : changement net validé le 2026-11-29 (direction « calque viridian », police Instrument Sans). L'ancien accent cobalt et la police Geist sont remplacés dans les deux thèmes ; les nouvelles valeurs de couleur sont des jetons contrôlés (contrastes AA vérifiés : accent 5,6:1 en clair, 9,8:1 en sombre).
- **Finesse de la grille** : tranchée le 2026-11-29 après essai sur banc d'essai (de ×1 à ×8) : **×2**, soit deux fois plus de colonnes que la grille standard et quatre fois plus de cases (carré 2 sections : 24 colonnes ; carré 3 sections : 18 ; hexagone 1 section : 16 ; hexagone 2 sections : 14 ; triangle : 12).
- **Rotations autorisées** : un nombre pair de sections par côté garde les tons raccordés à chaque pas de rotation (carré : 4 rotations de 90° ; hexagone : 6 rotations de 60° ; triangle : 3 rotations de 120°). Un nombre impair inverse les tons à chaque pas : seuls les doubles pas restent valides (carré : 2 rotations de 180° ; hexagone : 3 rotations de 120°). Le triangle n'existe qu'avec un nombre pair de sections (3 côtés × nombre impair = nombre de points impair, aucun appariement possible).
- **Navigateurs** : le mouvement MUST être vérifié dans Chromium, Firefox et WebKit. Constat du 2026-11-29 : le maintien par transition sur propriété personnalisée (valeur discrète) et le retour par transition chaînée ne fonctionnent pas dans Firefox, navigateur de l'auteur. Constat du 2026-11-30 : Firefox synthétise un mouvement de souris quand un élément apparaît sous un pointeur immobile, et ses événements pointeur ne renseignent pas `relatedTarget` de la même façon que Chromium ; le suivi de la pièce courante remplace donc ce test. Tout est vérifié dans Chromium et Firefox ; WebKit : vérifié le 2026-11-30 par les tests du pavage (Playwright WebKit 27.2), qui tournent aussi en intégration continue. Firefox ajoute la rotation fixe de l'élément svg à l'angle lu par `getCTM` : les tests mesurent donc des écarts relatifs.
- **Forme de tuile** : tranchée le 2026-11-30 : les dix formes du banc (carré à 2, 3 ou 4 sections ; hexagone de 1 à 4 ; triangle à 2, 4 ou 6) sont toutes conservées et tirées au hasard à chaque affichage ; l'hexagone 2 sections est la forme par défaut. Le principe reste fixé par FR-023 ; les hexagones et triangles demandent des pièces tournées de 60° ou 120° seulement (carré : 90°).
- **Plaques** : à angles arrondis comme les boutons, sans ombre portée (retenu au plan, sans clarification : la présentation peut être revue à la relecture).
- **Tirage** : libre (toutes les pièces possibles), décidé le 2026-11-30 ; le tirage « régulier » est abandonné.
- **Mécanisme du clic et de l'indice au survol (validé le 2026-11-30 ; constitution amendée en version 1.4.0 le même jour)** : un compteur de crans alimenté par le clic n'est pas réalisable de façon fiable en CSS seul (il faut mémoriser un état). L'indice au survol serait possible en CSS pur, mais il est coupé net quand le pointeur quitte la pièce avant la fin (mesuré sur l'oscillation essayée : saut de 8,6° pour une sortie à 150 ms), ce qui arrive à chaque balayage rapide ; l'exécuter jusqu'au bout demande un peu de script. Version essayée au banc : un script en ligne de moins de 1 Ko (environ 0,65 Ko avec le tirage de la forme), vérifié dans Chromium et Firefox ; le contenu reste complet sans lui et « réduire les animations » l'inactive. Le principe I a été amendé pour ce cas (exception encadrée : script propre au site, au plus 1 Ko, contenu complet sans lui, inerte en mouvement réduit, au plus un fichier supplémentaire, budget respecté, coût consigné dans la déclaration de sobriété). Repli écarté : indice en CSS pur et pas de clic cumulatif. Un clic cumulatif en SVG animé reste envisageable mais environ 5 fois plus lourd (hexagone 2 sections : 462 Ko bruts et 21 Ko compressés, contre 96 Ko et 5 Ko avec le script ; mesuré sur l'ancienne version à survol cumulatif, version à clic non reconstruite).
- **Forme de l'indice au survol (retenue par défaut le 2026-11-30 : changement de ton)** : une oscillation de 9° casse le raccord avec les pièces voisines (décalage d'environ 6 px au bord, traits tronqués ; aucun déplacement du centre, mesuré dans Firefox et Chromium), puisqu'une pièce ne se raccorde qu'à un cran complet. Variantes essayées au banc : oscillation de 3° (encoches d'environ 2 px), changement de ton seul (aucun défaut de raccord, retenu), ton avec oscillation de 3°. Le visiteur-auteur peut encore préférer un mouvement : dans ce cas, reprendre FR-024 et SC-009 avec « ton avec oscillation de 3° ».
- **Forme différente à chaque affichage (confirmée le 2026-11-30 : les dix formes, chargées une à la fois, hexagone 2 sections par défaut)** : impossible sans script sur un site statique (un tirage par affichage ne peut pas se faire au build) ; elle lève le compromis « séquence identique à chaque visite ». Les dix formes du banc pèsent 876 Ko bruts et 48 Ko compressés au total (de 4 à 7 Ko compressés chacune) : les embarquer toutes dans la page ferait analyser 876 Ko de HTML à chaque visite pour n'en montrer qu'un dixième (coût CPU et énergie, RGESN) et laisserait peu de marge sous 150 Ko. Mécanisme retenu : l'accueil contient une forme par défaut (hexagone 2 sections) ; le script tire une forme au hasard, et si ce n'est pas la forme par défaut, charge un fichier séparé (une requête en plus, de l'ordre de 5 Ko compressés) et le substitue avant l'arrivée ; sans script, la forme par défaut s'affiche. Avec « réduire les animations », le script est inerte (principe I) : la forme par défaut s'affiche aussi. Conséquences : une requête de plus (budget de 10), un court délai avant l'arrivée, des tests qui doivent pouvoir imposer une forme et couvrir toutes les formes dans les deux thèmes, et une mesure de coût sur la plus lourde (carré 2 sections : 384 pièces). Une forme dont la mesure dépasse les seuils (tâche longue après l'arrivée, INP de 100 ms ou plus) est écartée : elle n'est plus émise ni tirée, et la décision est consignée ici. Mesure du 2026-11-30 (`revue/cout.md`, Chromium, processeur ralenti quatre fois, ordinateur et mobile tactile) : les dix formes respectent les seuils, aucune n'est écartée ; le carré à 2 sections (384 pièces, 2 589 nœuds) est la plus coûteuse.
- **Bande mobile** (précisé à l'implémentation, d'après la relecture) : sous 48 rem, le pavage est une bande de 11 rem dont le cadre 3:2 est agrandi à 165 % de la largeur et recadré au centre, pour des pièces plus grosses et moins de bruit ; une bande de 3,5 rem, puis de 7 rem, avait été jugée « trop fine » par les cinq relecteurs.
- **Titres de section** (précisé à l'implémentation) : le glyphe de titre est un triangle puis un quart de disque en `clip-path` (comme la maquette validée), non un masque ; la colonne des titres fait 16 rem et les titres de section vont jusqu'à 2,25 rem, pour qu'aucun mot ne se coupe.
- **Images** : seules des vignettes générées illustrent les réalisations ; de vraies captures clients ne sont pas requises.
- **Contenu** : aucun texte, aucune section ni aucun ordre de sections ne change ; l'identité du site (nom public, liens) est inchangée.
- **Note de départ** : la note « distinctif et professionnel » est mesurée avant le travail avec le même protocole qu'après. Le texte visible des quatre pages est aussi enregistré avant le travail, pour vérifier FR-018 et SC-008 (0 différence rédactionnelle). Contrôle fait à la livraison (2026-11-30), puis retiré des tests le 2026-12-30 : il aurait bloqué toute évolution ultérieure des textes.
- **Hors périmètre** : réécriture des textes, nouvelles sections ou fonctionnalités, images de stock ou produites par un service externe, bascule manuelle de thème.

## Dépendances

- Spec 002 (refonte visuelle) et spec 003 (contenu et contact) livrées et déployées.
- Constitution v1.4.0 : principe I (exception encadrée pour le script du motif), II (performance), III (accessibilité), IX (écoconception).
- Revue manuelle RGAA et RGESN (tâche T039 de la spec 003) pour la déclaration finale, indépendante de ce chantier.
