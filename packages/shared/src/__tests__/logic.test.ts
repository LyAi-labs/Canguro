import { describe, expect, it } from 'vitest';
import { computeTrustScore, trustLevel } from '../trust-score.js';
import { computePrice } from '../pricing.js';
import { rankCandidates, type MatchCandidate, type MatchQuery } from '../matching.js';
import { blurToGrid, haversine, BARCELONA } from '../geo.js';

describe('trust-score', () => {
  it('un canguro sin verificar puntúa bajo', () => {
    const score = computeTrustScore({
      emailVerified: false,
      phoneVerified: false,
      identityVerified: false,
      criminalRecordValid: false,
      firstAid: false,
      referencesVerified: 0,
      meetGreetsCompleted: 0,
      completedBookings: 0,
      ratingAvg: 0,
      ratingCount: 0,
      monthsActive: 0,
      responseRate: 0,
      cancellations: 0,
      noShows: 0,
      reports: 0,
    });
    expect(score).toBe(0);
    expect(trustLevel(score)).toBe('NEW');
  });

  it('verificación completa + buen historial → Súper Canguro', () => {
    const score = computeTrustScore({
      emailVerified: true,
      phoneVerified: true,
      identityVerified: true,
      criminalRecordValid: true,
      firstAid: true,
      referencesVerified: 3,
      meetGreetsCompleted: 20,
      completedBookings: 100,
      ratingAvg: 4.9,
      ratingCount: 80,
      monthsActive: 24,
      responseRate: 0.98,
      cancellations: 0,
      noShows: 0,
      reports: 0,
    });
    expect(score).toBeGreaterThanOrEqual(750);
    expect(trustLevel(score)).toBe('SUPER');
  });

  it('el certificado penal pesa 200 puntos', () => {
    const base = {
      emailVerified: false, phoneVerified: false, identityVerified: false,
      criminalRecordValid: false, firstAid: false, referencesVerified: 0,
      meetGreetsCompleted: 0, completedBookings: 0, ratingAvg: 0, ratingCount: 0,
      monthsActive: 0, responseRate: 0, cancellations: 0, noShows: 0, reports: 0,
    };
    const withCert = computeTrustScore({ ...base, criminalRecordValid: true });
    expect(withCert).toBe(200);
  });
});

describe('pricing', () => {
  it('calcula comisión doble correctamente', () => {
    const start = new Date('2026-06-10T18:00:00Z');
    const end = new Date('2026-06-10T23:00:00Z'); // 5h
    const p = computePrice(1040, start, end); // 10,40 €/h (Barcelona)
    expect(p.hours).toBe(5);
    expect(p.subtotal).toBe(5200);
    expect(p.familyFee).toBe(364); // 7%
    expect(p.sitterFee).toBe(780); // 15%
    expect(p.total).toBe(5564);
    expect(p.sitterPayout).toBe(4420);
    expect(p.platformRevenue).toBe(1144);
  });
});

describe('matching', () => {
  const query: MatchQuery = {
    ageGroups: [3],
    languages: ['ca'],
    budgetMaxPerHour: 1200,
    maxRadiusMeters: 5000,
    requestedSlotAvailable: true,
  };
  const base: MatchCandidate = {
    sitterId: 'a', distanceMeters: 1000, trustScore: 600, experienceYears: 5,
    ageGroups: [3, 6], languages: ['ca', 'es'], hourlyRate: 1000, available: true,
    affinity: 0, criminalRecordValid: true,
  };

  it('excluye a quien no tiene certificado penal', () => {
    const ranked = rankCandidates(
      [{ ...base, sitterId: 'no-cert', criminalRecordValid: false }],
      query,
    );
    expect(ranked).toHaveLength(0);
  });

  it('ordena por score y prioriza cercanía + confianza', () => {
    const far = { ...base, sitterId: 'far', distanceMeters: 4800, trustScore: 600 };
    const near = { ...base, sitterId: 'near', distanceMeters: 200, trustScore: 600 };
    const ranked = rankCandidates([far, near], query);
    expect(ranked[0]!.sitterId).toBe('near');
  });
});

describe('geo', () => {
  it('difumina a la rejilla', () => {
    const blurred = blurToGrid(BARCELONA, 400);
    expect(haversine(BARCELONA, blurred)).toBeLessThan(400);
  });
});
