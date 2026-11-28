// Enchaîne toutes les vérifications de qualité (constitution : Quality Gates).
// Le build de contrôle utilise des valeurs fictives : les vraies valeurs ne servent qu'au déploiement.
import { spawnSync } from 'node:child_process';

const env = {
  ...process.env,
  PUBLIC_CONTACT_EMAIL: 'test@example.invalid',
  SITE_URL: 'https://example.invalid',
};

const steps = [
  ['lint', ['npm', 'run', 'lint']],
  ['format', ['npm', 'run', 'format:check']],
  ['types', ['npm', 'run', 'typecheck']],
  ['tests unitaires', ['npm', 'test']],
  ['build', ['npm', 'run', 'build']],
  ['contrastes', ['node', 'scripts/check-contrast.mjs']],
  ['budget', ['node', 'scripts/check-budget.mjs']],
  ['images', ['node', 'scripts/check-images.mjs']],
  ['identité', ['node', 'scripts/check-identity.mjs']],
  ['tests E2E', ['npm', 'run', 'test:e2e']],
];

for (const [name, [command, ...args]] of steps) {
  console.log(`\n▶ ${name}`);
  const result = spawnSync(command, args, { stdio: 'inherit', env });
  if (result.status !== 0) {
    console.error(`\n✖ Échec à l'étape « ${name} ».`);
    process.exit(result.status ?? 1);
  }
}
console.log('\n✔ Toutes les vérifications sont passées.');
