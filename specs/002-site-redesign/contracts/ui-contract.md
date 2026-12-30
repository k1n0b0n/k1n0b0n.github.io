# Contrat d'interface : structure de page, jetons et budgets

Le site n'expose aucune API. Ce document fixe le contrat visuel et structurel que le code et les tests
vérifient. Il complète [`../spec.md`](../spec.md).

## Structure de la page d'accueil

Ordre des sections et ancres (`id`) :

| Ordre | Zone                     | `id`            | Dans la navigation |
| ----- | ------------------------ | --------------- | ------------------ |
| 1     | En-tête fixe             | —               | —                  |
| 2     | Accueil (hero)           | `accueil`       | non                |
| 3     | Expertise et polyvalence | `expertise`     | oui                |
| 4     | Manière de travailler    | `methode`       | oui                |
| 5     | Parcours (chronologie)   | `parcours`      | oui                |
| 6     | Projets personnels       | `projets`       | oui                |
| 7     | Contributions open source| `contributions` | non                |
| 8     | Formation                | `formation`     | non                |
| 9     | Contact                  | `contact`       | oui (bouton)       |
| 10    | Pied de page, déclaration| `declaration`   | non                |

Repères de la page : un `<header>`, un `<nav aria-label>`, un `<main>`, un `<footer>`. Un seul
`<h1>` (pseudonyme). Chaque section est nommée par son titre (`aria-labelledby`).

## En-tête fixe

- Contient la marque, la navigation par ancres (masquée sous 64 rem ; 48 rem avant le 2026-12-30) et le bouton de contact `mailto:`.
- Le bouton de contact est visible à toute position de défilement et à toute largeur.
- `html { scroll-padding-top }` égal à la hauteur de l'en-tête : ni ancre ni focus ne passent dessous.
- Lien d'évitement vers `#contenu`, premier élément focalisable.

## Hero

- Grand titre (pseudonyme), titre professionnel, accroche, **trois messages clés**, bouton de contact.
- Localisation affichée en petit, avec `Profile.remoteNote`, sans mise en avant.
- Motif décoratif : `aria-hidden="true"`, aucun texte, masqué en `forced-colors: active`.

## Jetons de design (noms stables)

Chaque jeton existe dans les **deux** thèmes (valeurs distinctes, réglées séparément) :

| Jeton                | Usage                              |
| -------------------- | ---------------------------------- |
| `--fond`, `--surface`| fonds de page et de cartes         |
| `--texte`, `--texte-doux` | texte courant et atténué      |
| `--accent`, `--accent-texte` | actions, texte sur accent  |
| `--bordure`, `--bordure-forte` | séparations, bordures de composants |
| `--focus`            | contour de focus                   |
| `--motif-1`, `--motif-2` | couleurs du motif décoratif    |

Paires de contraste vérifiées par `check-contrast`, dans les deux thèmes :

| Paire                                | Seuil |
| ------------------------------------ | ----- |
| `--texte` / `--fond`, `--surface`    | 4,5:1 |
| `--texte-doux` / `--fond`, `--surface` | 4,5:1 |
| `--accent` / `--fond`, `--surface` (texte d'accent) | 4,5:1 |
| `--accent-texte` / `--accent`        | 4,5:1 |
| `--focus` / `--fond`, `--surface`    | 3:1   |
| `--bordure-forte` / `--fond`, `--surface` | 3:1 |

Aucune couleur écrite en dur hors de `tokens.css`.

## Mouvement

- Un seul moment : cascade des tuiles du motif au chargement, une fois, sous
  `prefers-reduced-motion: no-preference`, contenu visible sans animation.
- Aucune révélation par section, aucune boucle, aucun défilement détourné ; survol sur la couleur seulement.

## Budgets (chargement initial de `/`)

| Mesure                          | Limite          | Vérifié par                   |
| ------------------------------- | --------------- | ----------------------------- |
| Poids transféré (compressé)     | ≤ 150 Ko        | `check-budget`, Lighthouse    |
| Requêtes                        | ≤ 10            | `check-budget`                |
| Requêtes vers un tiers          | 0               | `check-budget`, E2E vie privée |
| Fichiers de police              | 1 (Geist), ≤ 90 Ko | `check-budget`             |
| Lighthouse (4 catégories)       | ≥ 95            | `npm run lhci`                |
| LCP / CLS / TBT                 | < 1,5 s / 0 / < 200 ms | `npm run lhci`         |
| JavaScript exécuté              | 0 octet         | E2E vie privée                |
