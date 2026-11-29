import type { Education, Profile } from './schemas';

const MAIN_TECHNOLOGIES = ['Laravel', 'Symfony', 'Vue.js'];

function city(profile: Profile): string {
  return profile.location.split(',')[0]?.trim() ?? profile.location;
}

function mainTechnologies(profile: Profile): string[] {
  return MAIN_TECHNOLOGIES.filter((tech) => profile.knowsAbout.includes(tech));
}

function formatList(items: string[]): string {
  return items.length < 2
    ? items.join('')
    : `${items.slice(0, -1).join(', ')} et ${items[items.length - 1]}`;
}

/** Titre : nom public, métier, lieu et technologies principales (≤ 70 caractères). */
export function buildTitle(profile: Profile): string {
  return `${profile.name}, développeur fullstack à ${city(profile)} : ${mainTechnologies(profile).join(', ')}`;
}

/** Description : métier, zone, ouverture aux missions et technologies (120 à 160 caractères). */
export function buildDescription(profile: Profile): string {
  return `Développeur fullstack à ${city(profile)} ou à distance, ouvert à des missions : logiciels sur-mesure en ${formatList(mainTechnologies(profile))}, clean architecture, depuis ${profile.since}.`;
}

export function buildJsonLd(options: {
  profile: Profile;
  education: Education[];
  siteUrl?: string | undefined;
}): Record<string, unknown> {
  const { profile, education, siteUrl } = options;
  const personId = siteUrl ? `${siteUrl}#personne` : undefined;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        ...(personId && { '@id': personId }),
        name: profile.name,
        jobTitle: profile.title,
        description: profile.identityLine,
        ...(siteUrl && { url: siteUrl }),
        knowsAbout: profile.knowsAbout,
        homeLocation: {
          '@type': 'Place',
          address: {
            '@type': 'PostalAddress',
            addressLocality: city(profile),
            addressCountry: 'FR',
          },
        },
        alumniOf: education.map((item) => ({
          '@type': 'EducationalOrganization',
          name: item.institution,
        })),
        sameAs: profile.links.map((link) => link.url),
      },
      {
        '@type': 'WebSite',
        name: profile.name,
        inLanguage: 'fr',
        ...(siteUrl && { url: siteUrl }),
      },
      {
        '@type': 'ProfilePage',
        name: buildTitle(profile),
        inLanguage: 'fr',
        ...(siteUrl && { url: siteUrl }),
        ...(personId && { mainEntity: { '@id': personId } }),
      },
    ],
  };
}
