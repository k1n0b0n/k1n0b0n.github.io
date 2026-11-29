import type { Achievement, ContactBrief, Offer, Profile, Service } from './schemas';

export function buildLlmsTxt(options: {
  profile: Profile;
  offer: Offer;
  services: Service[];
  achievements: Achievement[];
  brief: ContactBrief;
  email: string | null;
  siteUrl?: string | undefined;
}): string {
  const { profile, offer, services, achievements, brief, email, siteUrl } = options;
  const lines = [
    `# ${profile.name}`,
    '',
    `> ${profile.identityLine}`,
    '',
    '## Offre',
    '',
    offer.headline,
    offer.openness,
    `Modes d’intervention : ${offer.modes.join(' ; ')}.`,
    '',
    '## Services',
    '',
    ...services.map((service) => `- ${service.title} : ${service.need}`),
    '',
    '## Réalisations',
    '',
    ...achievements.map(
      (item) =>
        `- ${item.title} (${item.client}, ${item.location}, ${item.start.slice(0, 4)}) : ${item.need} ${item.action}${item.result ? ` ${item.result}` : ''}${item.proof ? ` (${item.proof.url})` : ''}`,
    ),
    '',
    '## Compétences',
    '',
    profile.knowsAbout.join(', '),
    '',
    '## Liens',
    '',
    ...(siteUrl ? [`- Site : ${siteUrl}`] : []),
    ...profile.links.map((link) => `- ${link.label} : ${link.url}`),
    '',
    '## Contact',
    '',
    `Réponse : ${brief.responseTime.toLowerCase()}.`,
    ...(email ? [`E-mail : ${email}`] : []),
  ];
  return `${lines.join('\n')}\n`;
}
