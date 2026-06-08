/**
 * Algoritmo de matching (ver PRD §7). Lógica pura.
 * Filtros duros (sin certificado penal, fuera de radio, no disponible) se aplican
 * ANTES; aquí se puntúa y ordena a los candidatos válidos.
 */

export interface MatchWeights {
  dist: number;
  avail: number;
  trust: number;
  exp: number;
  price: number;
  lang: number;
  aff: number;
}

export const DEFAULT_MATCH_WEIGHTS: MatchWeights = {
  dist: 0.25,
  avail: 0.25,
  trust: 0.2,
  exp: 0.12,
  price: 0.08,
  lang: 0.06,
  aff: 0.04,
};

export interface MatchQuery {
  ageGroups: number[];
  languages: string[];
  budgetMaxPerHour?: number; // céntimos
  maxRadiusMeters: number;
  requestedSlotAvailable: boolean; // ya calculado por disponibilidad
}

export interface MatchCandidate {
  sitterId: string;
  distanceMeters: number;
  trustScore: number; // 0..1000
  experienceYears: number;
  ageGroups: number[];
  languages: string[];
  hourlyRate: number; // céntimos
  available: boolean;
  affinity: number; // 0..1 (repetición/favoritos/conexiones)
  criminalRecordValid: boolean;
}

const clamp01 = (n: number) => Math.max(0, Math.min(1, n));

function proximityScore(distanceMeters: number, maxRadiusMeters: number): number {
  if (distanceMeters >= maxRadiusMeters) return 0;
  // Decaimiento lineal suave.
  return clamp01(1 - distanceMeters / maxRadiusMeters);
}

function experienceScore(candidate: MatchCandidate, query: MatchQuery): number {
  const covers = query.ageGroups.every((g) => candidate.ageGroups.includes(g));
  const base = covers ? 1 : 0.4;
  const expBoost = clamp01(candidate.experienceYears / 8); // satura a 8 años
  return clamp01(base * 0.7 + expBoost * 0.3);
}

function priceScore(candidate: MatchCandidate, query: MatchQuery): number {
  if (!query.budgetMaxPerHour) return 0.7; // sin presupuesto → neutro-positivo
  if (candidate.hourlyRate <= query.budgetMaxPerHour) return 1;
  const over = (candidate.hourlyRate - query.budgetMaxPerHour) / query.budgetMaxPerHour;
  return clamp01(1 - over); // penaliza por encima del presupuesto
}

function languageScore(candidate: MatchCandidate, query: MatchQuery): number {
  if (query.languages.length === 0) return 0.5;
  const matches = query.languages.filter((l) => candidate.languages.includes(l)).length;
  return clamp01(matches / query.languages.length);
}

/** Devuelve 0..1. Si el candidato no es válido (filtro duro), devuelve null. */
export function matchScore(
  candidate: MatchCandidate,
  query: MatchQuery,
  weights: MatchWeights = DEFAULT_MATCH_WEIGHTS,
): number | null {
  // Filtros duros.
  if (!candidate.criminalRecordValid) return null;
  if (candidate.distanceMeters > query.maxRadiusMeters) return null;

  const s =
    weights.dist * proximityScore(candidate.distanceMeters, query.maxRadiusMeters) +
    weights.avail * (candidate.available ? 1 : 0.05) +
    weights.trust * clamp01(candidate.trustScore / 1000) +
    weights.exp * experienceScore(candidate, query) +
    weights.price * priceScore(candidate, query) +
    weights.lang * languageScore(candidate, query) +
    weights.aff * clamp01(candidate.affinity);

  return clamp01(s);
}

export interface RankedCandidate extends MatchCandidate {
  score: number;
}

/** Filtra inválidos, puntúa y ordena de mejor a peor. */
export function rankCandidates(
  candidates: MatchCandidate[],
  query: MatchQuery,
  weights: MatchWeights = DEFAULT_MATCH_WEIGHTS,
): RankedCandidate[] {
  return candidates
    .map((c) => ({ candidate: c, score: matchScore(c, query, weights) }))
    .filter((x): x is { candidate: MatchCandidate; score: number } => x.score !== null)
    .map((x) => ({ ...x.candidate, score: x.score }))
    .sort((a, b) => b.score - a.score);
}
