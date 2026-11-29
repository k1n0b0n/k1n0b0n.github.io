/** Mois abrégés à la française (« sept. 2024 »), avec une espace insécable avant l'année. */
const MONTHS = [
  'janv.',
  'févr.',
  'mars',
  'avr.',
  'mai',
  'juin',
  'juil.',
  'août',
  'sept.',
  'oct.',
  'nov.',
  'déc.',
] as const;

export function formatMonth(value: string): string {
  const [year, month] = value.split('-');
  const name = MONTHS[Number(month) - 1];
  if (year === undefined || name === undefined) {
    throw new Error(`Mois invalide : « ${value} ».`);
  }
  return `${name}\u00a0${year}`;
}

export function formatPeriod(start: string, end?: string): string {
  return end === undefined
    ? `depuis ${formatMonth(start)}`
    : `${formatMonth(start)} – ${formatMonth(end)}`;
}
