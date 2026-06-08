/**
 * Cálculo de precios y comisiones (ver PRD §3). Todo en céntimos de euro.
 * Modelo doble (Rover): comisión al canguro + fee de servicio a la familia.
 * Propinas: 0% de comisión.
 */
import { PLATFORM_FEE_FAMILY_BPS, PLATFORM_FEE_SITTER_BPS } from './constants.js';

export interface PriceBreakdown {
  hours: number;
  hourlyRate: number; // céntimos
  subtotal: number; // rate * hours
  familyFee: number; // fee de servicio a la familia (~7%)
  sitterFee: number; // comisión al canguro (~15%)
  total: number; // lo que paga la familia = subtotal + familyFee
  sitterPayout: number; // lo que cobra el canguro = subtotal - sitterFee
  platformRevenue: number; // familyFee + sitterFee
}

const bps = (amount: number, basisPoints: number) => Math.round((amount * basisPoints) / 10000);

export function diffHours(startAt: Date, endAt: Date): number {
  const ms = endAt.getTime() - startAt.getTime();
  if (ms <= 0) return 0;
  return Math.round((ms / 3_600_000) * 100) / 100; // 2 decimales
}

export function computePrice(
  hourlyRate: number,
  startAt: Date,
  endAt: Date,
  opts?: { sitterBps?: number; familyBps?: number },
): PriceBreakdown {
  const hours = diffHours(startAt, endAt);
  const subtotal = Math.round(hourlyRate * hours);
  const familyFee = bps(subtotal, opts?.familyBps ?? PLATFORM_FEE_FAMILY_BPS);
  const sitterFee = bps(subtotal, opts?.sitterBps ?? PLATFORM_FEE_SITTER_BPS);

  return {
    hours,
    hourlyRate,
    subtotal,
    familyFee,
    sitterFee,
    total: subtotal + familyFee,
    sitterPayout: subtotal - sitterFee,
    platformRevenue: familyFee + sitterFee,
  };
}

/** Formatea céntimos a string €. */
export function formatEuros(cents: number): string {
  return new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(
    cents / 100,
  );
}
