import { validateEmail } from './site';

const DEFAULT_SUBJECT = 'Prise de contact';

/** Corps du message : une ligne du canevas par paragraphe, à compléter par le prospect. */
export function buildBody(prompts: readonly string[]): string {
  return prompts.join('\n\n');
}

export function buildMailto(
  email: string,
  subject: string = DEFAULT_SUBJECT,
  body?: string,
): string {
  const address = validateEmail(email.trim());
  const query = [`subject=${encodeURIComponent(subject)}`];
  if (body !== undefined && body !== '') {
    query.push(`body=${encodeURIComponent(body)}`);
  }
  return `mailto:${address}?${query.join('&')}`;
}
