# Contrat : variantes de pavage servies par le site

**Spec**: [../spec.md](../spec.md) (FR-003, FR-017, hypothèse « Forme différente à chaque affichage »)

## Point d'accès

- Source : `src/pages/motif/[forme].html.ts` (point d'accès statique d'Astro avec `getStaticPaths` sur les dix identifiants).
- Sortie : `dist/motif/<id>.html`, avec `<id>` ∈ `c2 c3 c4 h1 h2 h3 h4 t2 t4 t6`. Aucune autre adresse n'existe. Seules les formes retenues (data-model.md : `FormeDef.retenue`) sont émises : une forme écartée par la mesure du coût n'a pas de fichier et n'est pas dans `data-formes`.
- Méthode : `GET` seulement (fichier statique). Pas de paramètre.

## Réponse

| Aspect | Valeur |
|---|---|
| Type | `text/html` |
| Corps | fragment : la figure (`<figure class="fig" …>`) et ses `<span class="t …">` ; ni `<html>`, ni `<style>`, ni script |
| Déterminisme | octet pour octet identique d'un build à l'autre |
| Poids | ≤ 8 000 octets compressés (gzip niveau 9) ; ≤ 160 Ko bruts |
| Tiers | aucun (aucune URL absolue dans le fragment) |

## Consommation

- Un seul appel par affichage de l'accueil, fait par le script du motif, et seulement si la forme tirée n'est pas la forme par défaut.
- Délai maximal 1 s ; en cas d'échec (réseau, 404, délai dépassé), la forme par défaut reste affichée (aucune erreur visible).
- Aucun préchargement (le choix est aléatoire).

## Référencement et contrôles

- `robots.txt` : `Disallow: /motif/`. Les variantes ne figurent pas dans le plan du site.
- `scripts/check-budget.mjs` ajoute au pire cas le fragment compressé le plus lourd et une requête.
- `scripts/check-identity.mjs` parcourt `dist/` (variantes comprises).
