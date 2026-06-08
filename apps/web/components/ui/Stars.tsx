import clsx from 'clsx';

export interface StarsProps {
  /** Valoración media 0–5. */
  value: number;
  /** Número de reseñas (opcional, se muestra entre paréntesis). */
  count?: number;
  size?: 'sm' | 'md';
  className?: string;
}

/** Estrellas con media de valoración y conteo de reseñas. */
export function Stars({ value, count, size = 'sm', className }: StarsProps) {
  const clamped = Math.max(0, Math.min(5, value));
  const dim = size === 'sm' ? 'text-sm' : 'text-base';

  return (
    <span
      className={clsx('inline-flex items-center gap-1', dim, className)}
      aria-label={`${clamped.toFixed(1)} de 5 estrellas${
        count ? `, ${count} reseñas` : ''
      }`}
    >
      {/* Pista gris con relleno coral recortado al porcentaje. */}
      <span className="relative inline-block leading-none" aria-hidden>
        <span className="text-ink-200">★★★★★</span>
        <span
          className="absolute inset-0 overflow-hidden text-coral-500"
          style={{ width: `${(clamped / 5) * 100}%` }}
        >
          ★★★★★
        </span>
      </span>
      <span className="font-semibold text-ink-700">{clamped.toFixed(1)}</span>
      {typeof count === 'number' && count > 0 && (
        <span className="text-ink-400">({count})</span>
      )}
    </span>
  );
}

export default Stars;
