# Validation du guide (T056)

**Date**: 2026-11-30 | **Guide**: [../quickstart.md](../quickstart.md)

| Étape | Résultat |
|---|---|
| 0. Note de départ (SC-001) | Faite avant tout changement : [depart.md](./depart.md), [texte-depart.json](./texte-depart.json), [captures/](./captures/). Cinq relecteurs, moyenne 4,0. |
| 1. Chaîne complète | `npm run check` vert : lint, format, types, 290 tests unitaires, build, 38 couples de contraste, budget, images, identité, 268 tests E2E (Chromium, mobile et ordinateur). `npm run lhci` vert, mobile et bureau : 100 sur les quatre catégories, LCP 1,05 s (mobile) et 0,28 s (bureau), CLS 0, TBT 0, 62 Ko transférés. |
| 2. Dix variantes | `dist/motif/` contient exactement `c2 c3 c4 h1 h2 h3 h4 t2 t4 t6`.html ; de 3,4 à 5,8 Ko compressés ; les tests unitaires du générateur vérifient déterminisme, raccord des tons pour chaque rotation autorisée (FR-026), aucune pièce sans effet (FR-027, SC-010), plafond de 8 000 octets. |
| 3. Parcours de l'accueil | Vérifié par les tests automatisés, dans les trois navigateurs : tirage de la forme (forme imposée par `Math.random`), indice au survol sans déplacement et joué jusqu'au bout, clic exact et cumulatif sur quatre formes (60°, 90°, 120°, 180°), appui tactile, défilement tactile (au moins un tiers des pièces en mouvement), « réduire les animations » (rien ne bouge, aucune requête de variante), JavaScript désactivé (hexagone 2 sections complet), contraste forcé et impression (décorations masquées), bande mobile sans déformation. **Reste à faire par l'auteur : le regard dans Firefox, sur le vrai écran** (rechargements répétés, ressenti du survol et du clic). Trois tirages réels observés dans les mesures Lighthouse : t2, h2 (défaut), t4. |
| 4. Tests ciblés | `tests/e2e/motif.spec.ts` et `tests/e2e/motif-mouvement.spec.ts` : 38 tests verts dans Firefox, 38 dans WebKit (Playwright WebKit 27.2) ; exécutés aussi par l'intégration continue. |
| 5. Budget et coût | `node scripts/check-budget.mjs` : 97 077 o (dont 5 796 o pour la variante la plus lourde), 8 requêtes sur 10. Mesure du coût sur machine au repos : [cout.md](./cout.md), dix formes sur deux profils, aucune tâche longue après l'arrivée, clic de 80 ms au plus (seuil 100 ms). |
| 6. Identité et documents | Contrastes verts dans les deux thèmes (dont le focus sur fond d'accent) ; aucune trace de Geist ni de l'ancien accent dans `src/`, `public/`, `package.json`, `tests/` ; image de partage, icône et `theme-color` à la nouvelle identité ; README, `design-direction.md` (note du 2026-11-30) et déclarations à jour. |
| 7. Relecture finale | [final.md](./final.md) : 4,0 sur 5 et 5 relecteurs sur 5 (comme au départ) ; comparaison côte à côte : nouveau plus distinctif 5 fois sur 5, ancien plus professionnel 5 fois sur 5. |

## Non fait, et pourquoi

- **T053, volet manuel** : lecture avec VoiceOver et relevé EcoIndex en ligne (lecteur d'écran réel et service externe). Le volet clavier est automatisé et vert.
- **Regard de l'auteur dans Firefox** (étape 3).
