import { validateEmail } from './site';

const DEFAULT_SUBJECT = 'Prise de contact';

export function buildMailto(email: string, subject: string = DEFAULT_SUBJECT): string {
  const address = validateEmail(email.trim());
  return `mailto:${address}?subject=${encodeURIComponent(subject)}`;
}
