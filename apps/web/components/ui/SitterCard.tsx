import Link from 'next/link';
import clsx from 'clsx';
import { formatEuros } from '@canguro/shared';
import type { SitterSearchResult } from '../../lib/api';
import { Stars } from './Stars';
import { TrustBadge } from './TrustBadge';
import { VerificationBadge } from './Badge';

export interface SitterCardProps {
  sitter: SitterSearchResult;
  className?: string;
}

/** Formatea una distancia en metros a un texto humano (m / km). */
function formatDistance(meters: number): string {
  if (meters < 1000) return `${Math.round(meters)} m`;
  return `${(meters / 1000).toFixed(1)} km`.replace('.', ',');
}

/** Inicial para el avatar de respaldo cuando no hay foto. */
function initial(name: string): string {
  return (name?.trim()?.[0] ?? '🧸').toUpperCase();
}

/**
 * Tarjeta de canguro para los resultados de búsqueda.
 * Consume el shape de POST /search (SitterSearchResult).
 */
export function SitterCard({ sitter, className }: SitterCardProps) {
  const {
    sitterId,
    firstName,
    avatarUrl,
    headline,
    hourlyRate,
    trustScore,
    trustLevel,
    ratingAvg,
    ratingCount,
    badges,
    distanceMeters,
  } = sitter;

  // Mostramos como mucho 3 badges para no saturar la tarjeta.
  const visibleBadges = badges.slice(0, 3);
  const extraBadges = badges.length - visibleBadges.length;

  return (
    <Link
      href={`/canguro/${sitterId}`}
      className={clsx(
        'group block rounded-2xl border border-ink-100 bg-white p-4 shadow-card',
        'transition-all duration-150 hover:-translate-y-0.5 hover:shadow-soft',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral-400 focus-visible:ring-offset-2',
        className,
      )}
    >
      <div className="flex gap-4">
        {/* Foto o inicial */}
        <div className="shrink-0">
          {avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={avatarUrl}
              alt={`Foto de ${firstName}`}
              className="h-20 w-20 rounded-2xl object-cover"
              loading="lazy"
            />
          ) : (
            <div
              className="flex h-20 w-20 items-center justify-center rounded-2xl bg-coral-100 text-2xl font-bold text-coral-600"
              aria-hidden
            >
              {initial(firstName)}
            </div>
          )}
        </div>

        {/* Datos */}
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className="truncate text-base font-bold text-ink-800">
                {firstName}
              </h3>
              {headline && (
                <p className="mt-0.5 line-clamp-2 text-sm text-ink-500">
                  {headline}
                </p>
              )}
            </div>
            {/* Tarifa por hora */}
            <div className="shrink-0 text-right">
              <span className="block text-lg font-extrabold text-coral-600">
                {formatEuros(hourlyRate)}
              </span>
              <span className="block text-xs text-ink-400">/hora</span>
            </div>
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
            <Stars value={ratingAvg} count={ratingCount} />
            <span className="text-xs text-ink-400">
              · a {formatDistance(distanceMeters)}
            </span>
          </div>

          {/* Confianza + badges */}
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <TrustBadge level={trustLevel} score={trustScore} />
            {visibleBadges.map((code) => (
              <VerificationBadge key={code} code={code} />
            ))}
            {extraBadges > 0 && (
              <span className="text-xs font-medium text-ink-400">
                +{extraBadges}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}

export default SitterCard;
