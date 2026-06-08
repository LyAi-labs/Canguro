import type { Config } from 'tailwindcss';

/**
 * Sistema de diseño de Canguro.
 * Marca cálida y de confianza (tema canguro/infancia) con acabado profesional
 * tipo Airbnb/Rover. Paleta: coral primario, teal de acento, fondos crema,
 * texto slate. Bordes generosos y sombras suaves.
 */
const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './lib/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        // Primario — coral cálido (CTA, marca).
        coral: {
          50: '#FFF1EF',
          100: '#FFE0DC',
          200: '#FFC2BA',
          300: '#FF9D91',
          400: '#FF8174',
          500: '#FF6B5E', // base de marca
          600: '#ED5246',
          700: '#C73D33',
          800: '#9E332B',
          900: '#7E2E28',
        },
        // Acento — verde-azulado / teal (confianza, verificación).
        teal: {
          50: '#ECFBF8',
          100: '#CFF5EE',
          200: '#A2EADD',
          300: '#67D9C8',
          400: '#33C3B0',
          500: '#10B0A0', // base acento
          600: '#0A8E82',
          700: '#0C7269',
          800: '#0F5B55',
          900: '#114B47',
        },
        // Fondos crema.
        crema: {
          50: '#FFFCFA',
          100: '#FFF8F3', // fondo base de la app
          200: '#FCEEE3',
          300: '#F7E0CE',
        },
        // Texto / superficies neutras (slate cálido).
        ink: {
          50: '#F6F7F9',
          100: '#EBEEF2',
          200: '#D6DBE3',
          300: '#B3BCC9',
          400: '#7C889A',
          500: '#56627A',
          600: '#3D4759',
          700: '#2C3444',
          800: '#1D2330',
          900: '#121723',
        },
      },
      fontFamily: {
        // Inter inyectada vía next/font (variable CSS).
        sans: ['var(--font-inter)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
      boxShadow: {
        soft: '0 4px 20px -4px rgba(45, 30, 25, 0.10)',
        card: '0 2px 12px -2px rgba(45, 30, 25, 0.08)',
        lift: '0 12px 32px -8px rgba(255, 107, 94, 0.25)',
      },
    },
  },
  plugins: [],
};

export default config;
