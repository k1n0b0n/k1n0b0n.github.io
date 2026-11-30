# Banc d'essai du pavage (référence d'implémentation)

Ces fichiers sont les sources du banc qui a servi à choisir et valider le pavage, la grille, le mouvement et la règle de raccord (sessions du 2026-11-29 et du 2026-11-30). Ils ne sont pas exécutés par la chaîne de contrôle : l'extension `.txt` les garde hors du lint. Le code du site est écrit dans `src/lib/truchet/` (voir [../plan.md](../plan.md)) ; en cas de doute sur un algorithme, ces fichiers font foi jusqu'au premier test du port.

| Fichier | Contenu |
|---|---|
| `01-outils-et-geometrie.mjs.txt` | générateur pseudo-aléatoire, géométrie des pièces (carré, hexagone, triangle), accords de Bézier, faces à deux tons, tirage d'un appariement par nombres de Catalan |
| `02-polygones-de-decoupe.mjs.txt` | classes de découpe (survol limité à la pièce) et jeu de couleurs du banc |
| `03-formes-pieces-page-et-script.mjs.txt` | les dix formes, rotations valides, remplacement des pièces mortes, balisage d'une pièce, CSS de la page de banc, panneau et script de test |
| `04-spaghetti.mjs.txt` | second registre (arcs concentriques) |
| `05-test-survol-clic-reduire.js.txt` | test Playwright : indice au survol, clic, tactile, mouvement réduit |
| `06-test-aucun-deplacement.js.txt` | test Playwright : aucune translation pendant l'indice |

Pour exécuter le banc (hors dépôt) : copier les trois premiers fichiers en `.mjs`, les concaténer dans l'ordre `01`, `02`, `03` dans un fichier unique, puis l'exécuter avec Node ; il écrit `anim6.html` et un dossier `frag6/` (une page de banc et les dix fragments).
