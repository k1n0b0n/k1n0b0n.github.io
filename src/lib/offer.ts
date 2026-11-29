import type { Offer } from './schemas';

/** L'ouverture aux missions n'est plus affichée une fois sa date de validité passée. */
export function isOpennessVisible(offer: Offer, today: Date = new Date()): boolean {
  if (offer.validUntil === undefined) {
    return true;
  }
  return offer.validUntil >= today.toISOString().slice(0, 10);
}
