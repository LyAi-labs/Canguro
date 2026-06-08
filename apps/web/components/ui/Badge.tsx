import type { ReactNode } from 'react';
import clsx from 'clsx';
import type { BadgeCode } from '@canguro/shared';

type Tone = 'coral' | 'teal' | 'neutral' | 'success';

export interface BadgeProps {
  children: ReactNode;
  tone?: Tone;
  className?: string;
}

const tones: Record<Tone, string> = {
  coral: 'bg-coral-100 text-coral-700',
  teal: 'bg-teal-100 text-teal-700',
  neutral: 'bg-ink-100 text-ink-600',
  success: 'bg-teal-50 text-teal-700 ring-1 ring-inset ring-teal-200',
};

/** Etiqueta compacta (verificaciones, atributos, estado de confianza). */
export function Badge({ children, tone = 'neutral', className }: BadgeProps) {
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium',
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

// ─── Catálogo de badges del producto (espejo de BADGE_CODES en @canguro/shared) ───

interface BadgeMeta {
  label: string;
  icon: string;
  tone: Tone;
}

const BADGE_META: Record<BadgeCode, BadgeMeta> = {
  verified: { label: 'Verificado', icon: '✓', tone: 'success' },
  identity: { label: 'Identidad', icon: '🪪', tone: 'teal' },
  criminal_clear: { label: 'Sin antecedentes', icon: '🛡️', tone: 'success' },
  first_aid: { label: 'Primeros auxilios', icon: '➕', tone: 'teal' },
  super_sitter: { label: 'Súper Canguro', icon: '⭐', tone: 'coral' },
  punctual: { label: 'Puntual', icon: '⏱️', tone: 'neutral' },
  hundred_services: { label: '+100 servicios', icon: '🏅', tone: 'coral' },
  family_recommended: { label: 'Recomendado', icon: '💛', tone: 'coral' },
  babies: { label: 'Bebés', icon: '🍼', tone: 'teal' },
  speaks_catalan: { label: 'Català', icon: '💬', tone: 'neutral' },
};

/** Badge a partir de un código del API; ignora códigos desconocidos. */
export function VerificationBadge({ code }: { code: string }) {
  const meta = BADGE_META[code as BadgeCode];
  if (!meta) return null;
  return (
    <Badge tone={meta.tone}>
      <span aria-hidden>{meta.icon}</span>
      {meta.label}
    </Badge>
  );
}

export default Badge;
