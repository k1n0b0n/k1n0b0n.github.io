import { describe, expect, it } from 'vitest';
import { isOpennessVisible } from '../../src/lib/offer';

const offer = { headline: 'h', openness: 'o', modes: ['m'] };
const today = new Date('2027-01-15T10:00:00Z');

describe('isOpennessVisible', () => {
  it('reste affichée sans date de validité', () => {
    expect(isOpennessVisible(offer, today)).toBe(true);
  });
  it('reste affichée jusqu’au jour de validité inclus', () => {
    expect(isOpennessVisible({ ...offer, validUntil: '2027-01-15' }, today)).toBe(true);
    expect(isOpennessVisible({ ...offer, validUntil: '2027-06-01' }, today)).toBe(true);
  });
  it('est masquée une fois la date passée', () => {
    expect(isOpennessVisible({ ...offer, validUntil: '2027-01-14' }, today)).toBe(false);
  });
});
