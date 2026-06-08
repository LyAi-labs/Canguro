/**
 * Trust Score 0–1000 (ver PRD §6). Lógica pura y testeable.
 * El certificado penal y el KYC pesan deliberadamente alto: la confianza en
 * seguridad infantil es la columna vertebral del producto.
 */

export interface TrustSignals {
  emailVerified: boolean;
  phoneVerified: boolean;
  identityVerified: boolean; // KYC DNI+selfie
  criminalRecordValid: boolean; // certificado de delitos sexuales vigente
  firstAid: boolean;
  referencesVerified: number; // 0..3
  meetGreetsCompleted: number;
  completedBookings: number;
  ratingAvg: number; // 0..5
  ratingCount: number;
  monthsActive: number;
  responseRate: number; // 0..1
  cancellations: number;
  noShows: number;
  reports: number;
}

export const TRUST_WEIGHTS = {
  email: 30,
  phone: 50,
  identity: 150,
  criminalRecord: 200,
  firstAid: 60,
  referencePer: 20, // máx 3 → 60
  meetGreet: 40,
  services: 150,
  rating: 200,
  tenure: 40,
  response: 40,
} as const;

const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));

/** Saturación logarítmica: crece rápido al principio y se aplana. */
function logSaturate(value: number, k: number): number {
  if (value <= 0) return 0;
  return Math.log10(1 + value) / Math.log10(1 + k);
}

export function computeTrustScore(s: TrustSignals): number {
  let score = 0;

  score += s.emailVerified ? TRUST_WEIGHTS.email : 0;
  score += s.phoneVerified ? TRUST_WEIGHTS.phone : 0;
  score += s.identityVerified ? TRUST_WEIGHTS.identity : 0;
  score += s.criminalRecordValid ? TRUST_WEIGHTS.criminalRecord : 0;
  score += s.firstAid ? TRUST_WEIGHTS.firstAid : 0;

  score += clamp(s.referencesVerified, 0, 3) * TRUST_WEIGHTS.referencePer;
  score += clamp(logSaturate(s.meetGreetsCompleted, 20), 0, 1) * TRUST_WEIGHTS.meetGreet;
  score += clamp(logSaturate(s.completedBookings, 100), 0, 1) * TRUST_WEIGHTS.services;

  // Valoración: requiere ≥3 reseñas para contar.
  if (s.ratingCount >= 3) {
    score += (clamp(s.ratingAvg, 0, 5) / 5) * TRUST_WEIGHTS.rating;
  }

  score += clamp(logSaturate(s.monthsActive, 24), 0, 1) * TRUST_WEIGHTS.tenure;
  score += clamp(s.responseRate, 0, 1) * TRUST_WEIGHTS.response;

  // Penalizaciones.
  score -= s.cancellations * 15;
  score -= s.noShows * 60;
  score -= s.reports * 80;

  return Math.round(clamp(score, 0, 1000));
}

export type TrustLevel = 'NEW' | 'VERIFIED' | 'TRUSTED' | 'SUPER';

export function trustLevel(score: number): TrustLevel {
  if (score >= 750) return 'SUPER';
  if (score >= 500) return 'TRUSTED';
  if (score >= 200) return 'VERIFIED';
  return 'NEW';
}

/** Etiqueta legible (es). */
export function trustLevelLabel(level: TrustLevel): string {
  return {
    NEW: 'Nuevo',
    VERIFIED: 'Verificado',
    TRUSTED: 'De confianza',
    SUPER: 'Súper Canguro',
  }[level];
}
