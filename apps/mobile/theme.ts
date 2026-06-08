/**
 * Paleta de marca Canguro — coral / teal / crema.
 * Centralizada para que web y móvil compartan el mismo lenguaje visual.
 * TODO: extraer a @canguro/shared cuando estabilicemos los design tokens.
 */
export const colors = {
  coral: '#FF6F61', // primario (CTA, acentos)
  coralDark: '#E85C50',
  teal: '#2BA9A4', // secundario (familia / confianza)
  tealDark: '#1F827E',
  cream: '#FFF6EC', // fondo
  ink: '#2A2724', // texto principal
  muted: '#8A8178', // texto secundario
  card: '#FFFFFF',
  border: '#EEE3D6',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

export const radius = {
  sm: 8,
  md: 14,
  lg: 22,
  pill: 999,
} as const;
