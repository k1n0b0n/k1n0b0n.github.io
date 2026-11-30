# Contrat : balisage et styles du pavage de l'accueil

**Spec**: [../spec.md](../spec.md) (FR-002, FR-004, FR-014, FR-023 à FR-027)

Ce contrat fixe ce que le build produit et ce que le CSS et le script attendent. Les tests E2E et unitaires s'appuient dessus.

## Conteneur

```html
<div class="motif" data-motif aria-hidden="true"
     data-formes="c2 c3 c4 h1 h2 h3 h4 t2 t4 t6" data-defaut="h2" data-source="/motif/">
  <figure class="fig" data-key="h2" data-n="174" style="…">…<span class="t …">…</span>…</figure>
</div>
<script>/* voir script-motif.md */</script>
```

- `aria-hidden="true"` et `data-motif` : obligatoires (décoration ; constitution et FR-014).
- `data-formes` : les dix identifiants, séparés par des espaces ; `data-defaut` : la forme déjà présente dans la page ; `data-source` : préfixe du chemin des variantes (même origine).
- `data-etat="attente"` : posé par le script uniquement, retiré à l'arrivée de la variante, en cas d'échec ou après 1 s.
- Le conteneur a un `aspect-ratio` fixe tiré de la variante (aucun décalage, CLS = 0) ; en dessous de 48 rem, hauteur réduite comme aujourd'hui.

## Pièce

```html
<span class="t k-hexa [v]" style="left:…%;top:…%;--d:…;--s:…;--len:…;--sens:1[;--w:…s;--r:60deg]">
  <svg viewBox="-1 -1 2 2" aria-hidden="true" focusable="false"><g><path d="…"/></g></svg>
</span>
```

| Élément | Contrat |
|---|---|
| `.t` | positionnée en absolu, largeur et hauteur par `--bw` et `--bh` de la figure ; découpée par `clip-path` (classe `k-carre`, `k-hexa`, `k-up` ou `k-down`) ; sert de cible de survol et de clic |
| `.v` | la pièce pivote pendant l'arrivée (`--w` délai, `--r` angle final) ; une vingtaine par variante, jamais deux `--w` égaux |
| `--d` | rang de la cascade d'arrivée (diagonale) |
| `--s`, `--len`, `--sens` | plage de défilement et sens (tactile) |
| `--n` | cran courant, posé par le script uniquement (absent = 0) |
| `--a` | angle d'un cran, posé sur la figure |
| `g` | porte le cran : `rotate(calc(var(--n, 0) * var(--a)))` avec transition de 0,9 s |
| `path` | porte l'indice : animation `ton` quand la pièce a la classe `i` |

Interdits (testés) : couleur écrite en dur dans le balisage ou le SVG ; texte, script, `href` ou `<image>` dans une variante ; `will-change` posé sur plus de pièces que celles qui bougent.

## CSS

- Les couleurs viennent de `--motif-1` (pièces) et `--motif-2` (fond).
- Toute animation et toute transition sont sous `@media (prefers-reduced-motion: no-preference)` ; en `reduce`, rien ne bouge et `cursor` reste par défaut.
- Arrivée : `.motif:not([data-etat='attente']) .t` (cascade, 0,48 s, retard `--d × 28 ms`) et `… .v svg` (pivot de 0,9 s, retard `--w`), terminées en moins de 5 s.
- Indice : `.t.i path { animation: ton .5s ease-in-out }` ; `ton` ne modifie que l'opacité.
- Défilement (tactile) : sous `@media (hover: none)` et `@supports (animation-timeline: scroll())`.
- Curseur `pointer` sur les pièces uniquement avec un pointeur précis (`@media (hover: hover)`) et sans mouvement réduit.
- En contraste forcé (`@media (forced-colors: active)`) : `.motif` est masqué (`display: none`).
- Propriétés animées : `transform` et `opacity` seulement (FR-004).
