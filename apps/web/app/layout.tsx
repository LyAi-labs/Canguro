import type { Metadata, Viewport } from 'next';
import Link from 'next/link';
import { Inter } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '../lib/auth';

// Fuente de marca. Se expone como variable CSS para Tailwind (font-sans).
const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Canguro · Canguros de confianza en Cataluña',
  description:
    'Encuentra canguros verificados cerca de ti. Identidad comprobada, certificado de antecedentes y reseñas reales. Cuidado infantil con la máxima confianza.',
  applicationName: 'Canguro',
};

export const viewport: Viewport = {
  themeColor: '#FF6B5E',
  width: 'device-width',
  initialScale: 1,
};

// ─── Enlaces de navegación principal ───
const NAV_LINKS = [
  { href: '/buscar', label: 'Buscar canguro' },
  { href: '/soy-canguro', label: 'Soy canguro' },
  { href: '/informes', label: 'Informes' },
  { href: '/entrar', label: 'Entrar' },
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={inter.variable}>
      <body className="flex min-h-screen flex-col bg-crema-100 font-sans text-ink-800">
        <AuthProvider>
          {/* Cabecera */}
          <header className="sticky top-0 z-40 border-b border-crema-300 bg-crema-100/90 backdrop-blur">
            <div className="container-app flex h-16 items-center justify-between">
              <Link
                href="/"
                className="flex items-center gap-1.5 text-lg font-extrabold text-coral-600"
              >
                <span>Canguro</span>
                <span aria-hidden>🧸</span>
              </Link>

              <nav aria-label="Principal">
                <ul className="flex items-center gap-1 sm:gap-2">
                  {NAV_LINKS.map((link) => {
                    const isCta = link.href === '/entrar';
                    return (
                      <li key={link.href}>
                        <Link
                          href={link.href}
                          className={
                            isCta
                              ? 'inline-flex h-9 items-center rounded-2xl bg-coral-500 px-4 text-sm font-semibold text-white transition-colors hover:bg-coral-600'
                              : 'inline-flex h-9 items-center rounded-2xl px-3 text-sm font-medium text-ink-600 transition-colors hover:bg-crema-200 hover:text-ink-800'
                          }
                        >
                          {link.label}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            </div>
          </header>

          {/* Contenido */}
          <main className="flex-1">{children}</main>

          {/* Pie con aviso de confianza/verificación */}
          <footer className="mt-16 border-t border-crema-300 bg-white">
            <div className="container-app py-10">
              <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
                <div className="max-w-md">
                  <div className="flex items-center gap-1.5 text-base font-extrabold text-coral-600">
                    <span>Canguro</span>
                    <span aria-hidden>🧸</span>
                  </div>
                  <p className="mt-3 flex items-start gap-2 text-sm text-ink-500">
                    <span aria-hidden className="text-teal-500">
                      🛡️
                    </span>
                    <span>
                      Todos los canguros pasan por verificación de identidad y
                      certificado de antecedentes. La confianza y la seguridad
                      infantil son el centro de Canguro.
                    </span>
                  </p>
                </div>

                <nav aria-label="Pie" className="text-sm">
                  <ul className="grid grid-cols-2 gap-x-10 gap-y-2 text-ink-500">
                    <li>
                      <Link href="/seguridad" className="hover:text-coral-600">
                        Cómo verificamos
                      </Link>
                    </li>
                    <li>
                      <Link href="/soy-canguro" className="hover:text-coral-600">
                        Ser canguro
                      </Link>
                    </li>
                    <li>
                      <Link href="/ayuda" className="hover:text-coral-600">
                        Ayuda
                      </Link>
                    </li>
                    <li>
                      <Link href="/legal" className="hover:text-coral-600">
                        Legal y privacidad
                      </Link>
                    </li>
                  </ul>
                </nav>
              </div>

              <p className="mt-8 text-xs text-ink-400">
                © {new Date().getFullYear()} Canguro · LyAi Labs. Hecho con 💛 en
                Cataluña.
              </p>
            </div>
          </footer>
        </AuthProvider>
      </body>
    </html>
  );
}
