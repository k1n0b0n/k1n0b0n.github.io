# Protocole de relecture (SC-001, SC-002)

**Spec**: [../spec.md](../spec.md) | **Tâches**: T001, T002, T054

Faute de relecteurs humains, la relecture est faite par **cinq relecteurs indépendants** (agents). La même procédure sert avant le travail (`depart.md`) et après (`final.md`).

## Règles

1. Chaque relecteur reçoit exactement la même consigne (ci-dessous) et les mêmes captures, et rien d'autre : ni contexte du projet, ni historique, ni les réponses des autres. Il travaille seul.
2. Les relecteurs ne voient que des **captures fixes**. Ils notent la composition, la hiérarchie, la typographie, la couleur et le caractère visuel ; ils ne jugent pas le mouvement (qu'une capture ne montre pas). Le mouvement est vérifié par les tests automatisés et la revue manuelle.
3. Les captures sont prises après l'arrivée du pavage (au moins 5 secondes après le chargement), en thèmes clair et sombre, à 1440 px et à 375 px de large. Le premier écran de l'accueil est jugé en premier (observation de 10 secondes).
4. Chaque réponse brute est conservée telle quelle dans le fichier de résultats.

## Consigne donnée à chaque relecteur

> Tu es un relecteur indépendant. Tu vois des captures d'écran de la page d'accueil d'un site professionnel de développeur indépendant (premier écran puis page entière, thèmes clair et sombre, ordinateur et mobile). Tu n'as aucun autre contexte. Imagine que tu as 10 secondes pour regarder le premier écran, puis le reste de la page.
>
> Réponds en français, dans ce format exact :
>
> 1. **Adjectif** : un seul adjectif qui décrit le site après 10 secondes.
> 2. **Note** : de 1 à 5, « ce site est distinctif et professionnel » (1 = banal ou peu soigné, 5 = reconnaissable et très professionnel).
> 3. **Ce que je retiens** : une phrase.
> 4. **Contact** : comment contacter l'auteur d'après ce que tu vois (ou « je ne sais pas »).
> 5. **Caractère visuel** : oui ou non : le site a-t-il un caractère visuel propre, ou ressemble-t-il à un CV propre ?
> 6. **Justification** : deux phrases au plus.

## Calcul

- Note du site = moyenne des cinq notes (SC-001 : après le travail, au moins 4 sur 5).
- SC-002 : au moins 4 relecteurs sur 5 répondent « oui » à la question 5 **et** indiquent un moyen correct de contacter l'auteur.
