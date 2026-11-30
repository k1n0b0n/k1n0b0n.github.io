# Contrat : script du motif (principe I v1.4.0, exception encadrée)

**Spec**: [../spec.md](../spec.md) (FR-005, FR-024, FR-025)

Un seul script classique, en ligne, placé juste après `.motif`. Source lisible : `src/scripts/motif.js` ; livré minifié par `src/lib/motif-script.ts`.

## Conditions de la constitution et vérification

| Condition (principe I) | Vérification |
|---|---|
| Propre au site, sans dépendance ni tiers | test : aucune `import`, aucune URL absolue |
| ≤ 1 Ko avant compression | test : taille de la chaîne livrée ≤ 1 024 octets (script livré : 855 octets minifiés) |
| Contenu et navigation identiques sans lui | E2E : JavaScript désactivé, la page est complète et la forme par défaut s'affiche |
| Inerte avec `prefers-reduced-motion` | E2E : `reducedMotion: 'reduce'`, aucun écouteur effectif, aucune requête de variante |
| Au plus un fichier supplémentaire | test : exactement un appel `fetch`, vers `data-source` + identifiant |
| Budget IX et seuils II respectés | `check-budget`, Lighthouse CI, mesure de coût (D18) |
| Coût mesuré et consigné | déclaration de sobriété |
| Aucun autre JavaScript de présentation | test : la page ne contient qu'un script en ligne exécutable (en plus du JSON-LD) |

## Comportement

1. **Garde** : si `matchMedia('(prefers-reduced-motion: reduce)').matches`, retourner sans rien faire.
2. **Tirage** : choisir un identifiant au hasard (`Math.random()`) dans `data-formes`. S'il diffère de `data-defaut` : poser `data-etat="attente"`, appeler `fetch(data-source + id + '.html')` avec `AbortSignal.timeout(1000)`, puis remplacer le contenu de `.motif` par le texte reçu ; dans tous les cas (succès, échec, délai), retirer `data-etat`.
3. **Clic** (délégué sur `.motif`) : trouver la pièce (`closest('.t')`) ; si elle existe, `--n = (--n || 0) + 1`.
4. **Indice** : `pointerenter` en capture, souris seulement (`pointerType === 'mouse'`), cible = une pièce (`classList.contains('t')`) → ajouter la classe `i`.
5. **Fin d'indice** : `animationend` délégué, seulement si `animationName === 'ton'` → retirer `i` de la pièce.

## Garanties

- Les écouteurs sont posés sur le conteneur actuel ; ils survivent au remplacement du contenu (la substitution ne change que les enfants).
- Un clic pendant l'indice incrémente le cran sans interrompre l'indice.
- Deux clics rapides font deux crans ; la rotation n'est jamais interrompue (transition CSS).
- Un échec du script ne laisse jamais le motif masqué (`data-etat` est toujours retiré).
- Le script ne lit ni n'écrit de cookie, de stockage, d'identifiant ou d'adresse.

## Test sans code de production

Les tests imposent la forme avec `page.addInitScript(() => { Math.random = () => v })` : `v` dans `[0, 1)` choisit l'indice `floor(v × 10)`.
