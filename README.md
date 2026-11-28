# Kobbo

Portfolio et site professionnel d'ingénieur web (nom provisoire).

Les règles du projet sont dans [`.specify/memory/constitution.md`](.specify/memory/constitution.md).

## Spec Kit

Le projet suit le workflow [Spec Kit](https://github.com/github/spec-kit). Les skills
`.claude/skills/speckit-*` sont générés et non versionnés : ils se réinstallent après un clone.

Version utilisée : `1.4.6.dev0` (voir `.specify/init-options.json`).

```sh
uv tool install specify-cli --from git+https://github.com/github/spec-kit.git
specify init --here --integration claude
```

Workflow : `/speckit-constitution` → `/speckit-specify` → `/speckit-plan` → `/speckit-tasks` →
`/speckit-implement`.

## Développement

À compléter dès que la stack est choisie (principe VIII de la constitution) : lancement local,
build, tests, variables d'environnement.
