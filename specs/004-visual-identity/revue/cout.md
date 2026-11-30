# Coût du pavage par forme (T032, T033)

**Date**: 2026-11-30 | **Commande**: `npm run measure:motif` (Chromium, ralentissement du processeur ×4)

Seuils de la spec (hypothèse « Forme différente à chaque affichage ») : aucune tâche longue (plus de 50 ms) après l'arrivée et durée du clic inférieure à 100 ms (INP). Une forme qui dépasse ces seuils est écartée (`retenue: false`).

### ordinateur (1440 px), processeur ralenti ×4

| Forme | Pièces | Gz (o) | Nœuds | Calques | Script (ms) | Style (ms) | Mise en page (ms) | Tâche la + longue (ms) | TBT (ms) | Images lentes arrivée | Image p95 (ms) | Tâches longues après arrivée | Clic max (ms) | Défilement p95 (ms) | Verdict |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| c2 | 384 | 5796 | 3102 | n/d | 41 | 368 | 108 | 86 | 72 | 3 | 16.8 | 0 | 56 | - | ok |
| c3 | 216 | 5136 | 2430 | n/d | 27 | 229 | 82 | 112 | 62 | 1 | 16.8 | 0 | 48 | - | ok |
| c4 | 140 | 4035 | 2126 | n/d | 29 | 194 | 89 | 115 | 65 | 1 | 16.8 | 0 | 48 | - | ok |
| h1 | 215 | 3422 | 2426 | n/d | 40 | 271 | 93 | 110 | 60 | 1 | 16.7 | 0 | 48 | - | ok |
| h2 | 174 | 4196 | 2262 | n/d | 39 | 273 | 93 | 150 | 100 | 1 | 16.8 | 0 | 64 | - | ok |
| h3 | 115 | 4272 | 2026 | n/d | 41 | 231 | 94 | 127 | 77 | 1 | 16.7 | 0 | 48 | - | ok |
| h4 | 76 | 4262 | 1870 | n/d | 48 | 206 | 96 | 132 | 82 | 1 | 16.8 | 0 | 48 | - | ok |
| t2 | 284 | 4506 | 2702 | n/d | 34 | 379 | 104 | 133 | 83 | 2 | 16.8 | 0 | 48 | - | ok |
| t4 | 143 | 4158 | 2138 | n/d | 39 | 251 | 96 | 130 | 80 | 1 | 16.8 | 0 | 64 | - | ok |
| t6 | 83 | 4026 | 1898 | n/d | 37 | 218 | 94 | 130 | 80 | 1 | 16.8 | 0 | 64 | - | ok |

### mobile tactile (390 px), processeur ralenti ×4

| Forme | Pièces | Gz (o) | Nœuds | Calques | Script (ms) | Style (ms) | Mise en page (ms) | Tâche la + longue (ms) | TBT (ms) | Images lentes arrivée | Image p95 (ms) | Tâches longues après arrivée | Clic max (ms) | Défilement p95 (ms) | Verdict |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| c2 | 384 | 5796 | 3102 | n/d | 75 | 538 | 219 | 262 | 290 | 2 | 33.3 | 0 | 80 | 33.3 | ok |
| c3 | 216 | 5136 | 2430 | n/d | 55 | 408 | 207 | 255 | 228 | 2 | 16.7 | 0 | 64 | 16.7 | ok |
| c4 | 140 | 4035 | 2126 | n/d | 43 | 334 | 205 | 260 | 211 | 1 | 16.8 | 0 | 40 | 16.8 | ok |
| h1 | 215 | 3422 | 2426 | n/d | 50 | 416 | 209 | 256 | 231 | 2 | 16.8 | 0 | 64 | 16.7 | ok |
| h2 | 174 | 4196 | 2262 | n/d | 32 | 297 | 190 | 288 | 238 | 1 | 16.8 | 0 | 32 | 16.7 | ok |
| h3 | 115 | 4272 | 2026 | n/d | 18 | 162 | 158 | 206 | 156 | 1 | 16.8 | 0 | 32 | 16.7 | ok |
| h4 | 76 | 4262 | 1870 | n/d | 14 | 142 | 149 | 201 | 151 | 1 | 16.7 | 0 | 32 | 16.7 | ok |
| t2 | 284 | 4506 | 2702 | n/d | 26 | 308 | 163 | 204 | 176 | 2 | 16.8 | 0 | 48 | 16.7 | ok |
| t4 | 143 | 4158 | 2138 | n/d | 20 | 204 | 159 | 167 | 118 | 1 | 16.8 | 0 | 32 | 16.8 | ok |
| t6 | 83 | 4026 | 1898 | n/d | 16 | 144 | 149 | 202 | 152 | 1 | 16.7 | 0 | 40 | 16.7 | ok |

**Verdict global** : toutes les formes mesurées respectent les seuils.
