const MONTHS = [
  'janvier',
  'février',
  'mars',
  'avril',
  'mai',
  'juin',
  'juillet',
  'août',
  'septembre',
  'octobre',
  'novembre',
  'décembre',
] as const;

export function formatMonth(value: string): string {
  const [year, month] = value.split('-');
  const name = MONTHS[Number(month) - 1];
  if (year === undefined || name === undefined) {
    throw new Error(`Mois invalide : « ${value} ».`);
  }
  return `${name} ${year}`;
}

export function formatPeriod(start: string, end?: string): string {
  return end === undefined
    ? `depuis ${formatMonth(start)}`
    : `${formatMonth(start)} – ${formatMonth(end)}`;
}
