/**
 * Botones de acceso social (Google / Apple) — PLACEHOLDER.
 * Aún no integrados con OAuth; quedan deshabilitados con un aviso accesible
 * para mantener el layout final del formulario de auth.
 */

interface SocialAuthButtonsProps {
  /** Verbo del CTA: "Continuar" (login) o "Registrarte" (alta). */
  action?: string;
}

export function SocialAuthButtons({ action = 'Continuar' }: SocialAuthButtonsProps) {
  return (
    <div className="space-y-3">
      <button
        type="button"
        disabled
        aria-disabled="true"
        title="Disponible próximamente"
        className="flex h-11 w-full items-center justify-center gap-2 rounded-2xl border border-ink-200 bg-white text-sm font-semibold text-ink-700 transition-colors hover:bg-crema-100 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <span aria-hidden className="text-base">
          🔵
        </span>
        {action} con Google
      </button>
      <button
        type="button"
        disabled
        aria-disabled="true"
        title="Disponible próximamente"
        className="flex h-11 w-full items-center justify-center gap-2 rounded-2xl border border-ink-200 bg-white text-sm font-semibold text-ink-700 transition-colors hover:bg-crema-100 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <span aria-hidden className="text-base"></span>
        {action} con Apple
      </button>
      <p className="text-center text-xs text-ink-400">Acceso social próximamente</p>
    </div>
  );
}

export default SocialAuthButtons;
