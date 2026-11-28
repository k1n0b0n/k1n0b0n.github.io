// Lance Lighthouse CI sur la page d'accueil, avec les profils mobile puis bureau (SC-003, SC-004).
// L'INP n'est pas mesurable en laboratoire : le TBT sert d'approximation ; l'INP réel se mesure après déploiement.
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { chromium } from '@playwright/test';

const env = {
  ...process.env,
  PUBLIC_CONTACT_EMAIL: 'test@example.invalid',
  SITE_URL: 'https://example.invalid',
};
env.CHROME_PATH ||= chromium.executablePath();

if (!existsSync('dist')) {
  const build = spawnSync('npm', ['run', 'build'], { stdio: 'inherit', env });
  if (build.status !== 0) process.exit(build.status ?? 1);
}

let status = 0;
for (const preset of ['mobile', 'desktop']) {
  console.log(`\n▶ Lighthouse (${preset})`);
  const args = ['lhci', 'autorun'];
  if (preset === 'desktop') args.push('--collect.settings.preset=desktop');
  args.push(`--upload.outputDir=.lighthouseci/${preset}`);
  const result = spawnSync('npx', args, { stdio: 'inherit', env });
  if (result.status !== 0) status = result.status ?? 1;
}
process.exit(status);
