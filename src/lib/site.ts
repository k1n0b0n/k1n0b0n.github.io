export interface ContactConfig {
  email: string | null;
  siteUrl: string | null;
}

export type BuildMode = 'production' | 'development';
type Env = Record<string, string | undefined>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function clean(value: string | undefined): string | null {
  const trimmed = value?.trim();
  return trimmed === undefined || trimmed === '' ? null : trimmed;
}

export function validateEmail(email: string): string {
  if (!EMAIL_PATTERN.test(email)) {
    throw new Error(`PUBLIC_CONTACT_EMAIL n’est pas une adresse valide : « ${email} ».`);
  }
  return email;
}

function validateSiteUrl(raw: string, mode: BuildMode): string {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new Error(`SITE_URL n’est pas une URL valide : « ${raw} ».`);
  }
  const isLocal = url.hostname === 'localhost' || url.hostname === '127.0.0.1';
  const allowed = url.protocol === 'https:' || (mode === 'development' && isLocal);
  if (!allowed) {
    throw new Error(`SITE_URL doit utiliser https:// : « ${raw} ».`);
  }
  return raw;
}

export function readContactConfig(env: Env, mode: BuildMode): ContactConfig {
  const email = clean(env['PUBLIC_CONTACT_EMAIL']);
  const siteUrl = clean(env['SITE_URL']);

  if (mode === 'production') {
    if (email === null) {
      throw new Error('PUBLIC_CONTACT_EMAIL est obligatoire pour un build de production.');
    }
    if (siteUrl === null) {
      throw new Error('SITE_URL est obligatoire pour un build de production.');
    }
  }

  return {
    email: email === null ? null : validateEmail(email),
    siteUrl: siteUrl === null ? null : validateSiteUrl(siteUrl, mode),
  };
}

export function getContactConfig(): ContactConfig {
  const mode: BuildMode = import.meta.env.PROD ? 'production' : 'development';
  return readContactConfig(
    {
      PUBLIC_CONTACT_EMAIL: import.meta.env['PUBLIC_CONTACT_EMAIL'],
      SITE_URL: process.env['SITE_URL'] ?? import.meta.env['SITE_URL'],
    },
    mode,
  );
}
