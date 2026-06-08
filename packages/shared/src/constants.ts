/** Constantes de negocio compartidas por API, web y móvil. */

export const LOCALES = ['ca', 'es'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'ca';

/** Comisiones por defecto (basis points). Configurables por entorno. */
export const PLATFORM_FEE_SITTER_BPS = 1500; // 15.00% al canguro
export const PLATFORM_FEE_FAMILY_BPS = 700; //  7.00% a la familia

/** Rangos de edad cubiertos (clave inferior del intervalo). */
export const AGE_GROUPS = [0, 1, 3, 6, 12] as const; // 0=bebés <1, 1=1-2, 3=3-5, 6=6-11, 12=12-13

/** Atributos de servicio del canguro. */
export const SITTER_ATTRIBUTES = [
  'babies', // experiencia con bebés <1
  'school_pickup', // recogida del cole
  'homework', // apoyo con deberes
  'driver', // carnet de conducir
  'non_smoker',
  'pets_ok',
  'special_needs',
] as const;
export type SitterAttribute = (typeof SITTER_ATTRIBUTES)[number];

/** Idiomas soportados en perfiles. */
export const PROFILE_LANGUAGES = ['ca', 'es', 'en', 'fr', 'ar', 'it'] as const;

/** Privacidad del mapa: tamaño de rejilla de difuminado en metros. */
export const GEO_BLUR_GRID_METERS = 400;

/** Ventana de reseñas double-blind (días). */
export const REVIEW_BLIND_WINDOW_DAYS = 14;

/** Horas tras finalizar el servicio antes de liberar el payout (ventana de disputa). */
export const PAYOUT_HOLD_HOURS = 24;

/** Vigencia máxima del certificado penal al subirlo (meses). */
export const CRIMINAL_RECORD_MAX_AGE_MONTHS = 3;

/** Badges disponibles. */
export const BADGE_CODES = [
  'verified',
  'identity',
  'criminal_clear',
  'first_aid',
  'super_sitter',
  'punctual',
  'hundred_services',
  'family_recommended',
  'babies',
  'speaks_catalan',
] as const;
export type BadgeCode = (typeof BADGE_CODES)[number];
