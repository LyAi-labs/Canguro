import clsx from 'clsx';
import { trustLevel, trustLevelLabel, type TrustLevel } from '@canguro/shared';

export interface TrustBadgeProps {
  /** Nivel ya calculado (preferente si llega del API). */
  level?: TrustLevel | string;
  /** Puntuación 0–1000; se usa para derivar el nivel si no se pasa `level`. */
  score?: number;
  showScore?: boolean;
  className?: string;
}

// Color por nivel de confianza.
const levelStyles: Record<TrustLevel, string> = {
  NEW: 'bg-ink-100 text-ink-600 ring-ink-200',
  VERIFIED: 'bg-teal-50 text-teal-700 ring-teal-200',
  TRUSTED: 'bg-teal-100 text-teal-800 ring-teal-300',
  SUPER: 'bg-coral-100 text-coral-700 ring-coral-300',
};

const levelIcon: Record<TrustLevel, string> = {
  NEW: '🌱',
  VERIFIED: '✓',
  TRUSTED: '🛡️',
  SUPER: '⭐',
};

function resolveLevel(
  level: TrustLevel | string | undefined,
  score: number | undefined,
): TrustLevel {
  if (level && level in levelStyles) return level as TrustLevel;
  return trustLevel(score ?? 0);
}

/** Distintivo de nivel de confianza con color según el trustLevel. */
export function TrustBadge({ level, score, showScore, className }: TrustBadgeProps) {
  const resolved = resolveLevel(level, score);
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset',
        levelStyles[resolved],
        className,
      )}
      title={`Nivel de confianza: ${trustLevelLabel(resolved)}`}
    >
      <span aria-hidden>{levelIcon[resolved]}</span>
      {trustLevelLabel(resolved)}
      {showScore && typeof score === 'number' && (
        <span className="font-normal opacity-70">· {score}</span>
      )}
    </span>
  );
}

export default TrustBadge;
