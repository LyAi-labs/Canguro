/**
 * Etiquetas legibles (es) para los códigos del perfil de canguro.
 * Catalán quedará como i18n futuro; aquí centralizamos los microcopys.
 */

/** Rangos de edad — clave inferior del intervalo (ver AGE_GROUPS en @canguro/shared). */
export const AGE_GROUP_LABELS: Record<number, string> = {
  0: 'Bebés (menos de 1 año)',
  1: '1 – 2 años',
  3: '3 – 5 años',
  6: '6 – 11 años',
  12: '12 – 13 años',
};

/** Idiomas de perfil (PROFILE_LANGUAGES). */
export const LANGUAGE_LABELS: Record<string, string> = {
  ca: 'Català',
  es: 'Castellano',
  en: 'English',
  fr: 'Français',
  ar: 'العربية',
  it: 'Italiano',
};

/** Atributos de servicio (SITTER_ATTRIBUTES) con icono y texto. */
export const ATTRIBUTE_META: Record<string, { label: string; icon: string }> = {
  babies: { label: 'Experiencia con bebés', icon: '🍼' },
  school_pickup: { label: 'Recogida del cole', icon: '🎒' },
  homework: { label: 'Apoyo con deberes', icon: '📚' },
  driver: { label: 'Carnet de conducir', icon: '🚗' },
  non_smoker: { label: 'No fumador/a', icon: '🚭' },
  pets_ok: { label: 'Cómodo/a con mascotas', icon: '🐾' },
  special_needs: { label: 'Necesidades especiales', icon: '🤝' },
};

/** Días de la semana (0 = lunes ... 6 = domingo). */
export const WEEKDAYS = [
  'Lunes',
  'Martes',
  'Miércoles',
  'Jueves',
  'Viernes',
  'Sábado',
  'Domingo',
] as const;

export const WEEKDAYS_SHORT = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'] as const;

/** Convierte minutos desde medianoche a "HH:MM". */
export function minutesToHHMM(min: number): string {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}
