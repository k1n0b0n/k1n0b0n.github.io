# Contrat : jetons de l'identité et contrôle des contrastes

**Spec**: [../spec.md](../spec.md) (FR-013, FR-015, FR-022, SC-005)

Valeurs de départ (direction « calque viridian ») ; la valeur finale de chaque jeton est celle qui passe `scripts/check-contrast.mjs`, jamais l'inverse (aucun seuil n'est assoupli).

| Jeton | Clair | Sombre |
|---|---|---|
| `fond` | `#f2f5f1` | `#0a1512` |
| `surface` | `#ffffff` | `#101d19` |
| `surface-haute` | `#e6ede8` | `#17261f` |
| `texte` | `#10201c` | `#e8f0ec` |
| `texte-doux` | `#4a5a54` | `#9fb2aa` |
| `accent` | `#0b6e5d` | `#4fd1b0` |
| `accent-texte` | `#ffffff` | `#0a1512` |
| `teinte` | `#dcebe4` | `#10281f` |
| `bordure` | `#d9e2dc` | `#1d2e28` |
| `bordure-forte` | `#6a7b74` | `#6f8a80` |
| `focus` | `#0b6e5d` | `#4fd1b0` |
| `focus-sur-accent` | `#ffffff` | `#0a1512` |
| `motif-1` | `#0b6e5d` | `#4fd1b0` |
| `motif-2` | `#d6e6de` | `#13261f` |

## Paires contrôlées (premier plan, arrière-plan, seuil)

Existantes, inchangées : `texte/fond`, `texte/surface`, `texte/surface-haute`, `texte-doux/fond`, `texte-doux/surface`, `texte-doux/surface-haute`, `accent/fond`, `accent/surface`, `accent-texte/accent` (4,5 chacune) ; `focus/fond`, `focus/surface`, `bordure-forte/fond`, `bordure-forte/surface` (3).

Ajoutées : `texte/teinte`, `texte-doux/teinte`, `accent/teinte` (4,5) ; `focus/teinte`, `bordure-forte/teinte`, `focus-sur-accent/accent` (3).

## Ratios calculés pour ce plan (tous au-dessus du seuil)

| Paire | Clair | Sombre |
|---|---|---|
| `accent/fond` | 5,62 | 9,81 |
| `accent-texte/accent` | 6,17 | 9,81 |
| `texte-doux/teinte` | 5,92 | 7,00 |
| `accent/teinte` | 5,01 | 8,24 |
| `bordure-forte/fond` | 4,07 | 4,98 |
| `bordure-forte/teinte` | 3,63 | 4,18 |

À recalculer par le contrôle après la saisie des vraies valeurs de `texte`, `surface-haute` et `focus-sur-accent`.

## Règles

- Aucune couleur hexadécimale hors de `src/styles/tokens.css` (contrôlé).
- Noms de jetons en minuscules et tirets (pas de chiffre) pour être lus par le contrôle.
- `<meta name="theme-color">` : mêmes valeurs que `fond` (test unitaire).
- Le focus visible sur tous les fonds : `outline` de 2 px minimum en `focus` ; sur un fond d'accent, en `focus-sur-accent`.
