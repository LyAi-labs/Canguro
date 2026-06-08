/**
 * Perfil público de un canguro · /canguro/[id]
 *
 * Server Component: obtiene el perfil con getSitter(id) en el servidor (SSR),
 * lo que da buen SEO y una primera pintura rápida. Las reseñas se cargan en
 * cliente dentro de <ReviewsSection> para no bloquear el render del perfil.
 *
 * CTA principal "Solicitar" y secundaria "Meet & Greet gratis" llevan a
 * /reserva/[id] (la pantalla de reserva resuelve el tipo de servicio).
 */
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { formatEuros } from '@canguro/shared';
import { getSitter, ApiError, type SitterProfile } from '../../../lib/api';
import { Stars } from '../../../components/ui/Stars';
import { TrustBadge } from '../../../components/ui/TrustBadge';
import { VerificationBadge } from '../../../components/ui/Badge';
import { Verifications } from '../../../components/profile/Verifications';
import { AvailabilitySummary } from '../../../components/profile/AvailabilitySummary';
import { ReviewsSection } from '../../../components/profile/ReviewsSection';
import {
  AGE_GROUP_LABELS,
  LANGUAGE_LABELS,
  ATTRIBUTE_META,
} from '../../../components/profile/profileLabels';

// El perfil puede cambiar (disponibilidad, badges): revalidamos a menudo.
export const revalidate = 60;

interface PageProps {
  params: { id: string };
}

/** Inicial para el avatar de respaldo cuando no hay foto. */
function initial(name: string): string {
  return (name?.trim()?.[0] ?? '🧸').toUpperCase();
}

/** Carga el perfil tolerando el 404 → notFound(); el resto de errores se relanzan. */
async function loadSitter(id: string): Promise<SitterProfile> {
  try {
    return await getSitter(id);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) notFound();
    throw err;
  }
}

// ─── SEO dinámico ───
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  try {
    const s = await getSitter(params.id);
    const place = s.neighborhood ?? s.city ?? 'Cataluña';
    return {
      title: `${s.firstName} · Canguro en ${place}`,
      description:
        s.headline ??
        s.bio?.slice(0, 150) ??
        `Conoce a ${s.firstName}, canguro verificado en ${place}.`,
    };
  } catch {
    return { title: 'Perfil de canguro · Canguro' };
  }
}

export default async function SitterProfilePage({ params }: PageProps) {
  const s = await loadSitter(params.id);

  // "Identidad verificada": el API no expone un flag directo, lo derivamos de
  // los badges/nivel de confianza (cualquiera de estos implica identidad ok).
  const identityVerified =
    s.badges.includes('identity') ||
    s.badges.includes('verified') ||
    s.trustLevel !== 'NEW';

  const place = [s.neighborhood, s.city].filter(Boolean).join(', ');
  const reserveHref = `/reserva/${encodeURIComponent(s.id)}`;

  return (
    <div className="container-app py-6 sm:py-10">
      {/* Migas / volver */}
      <Link
        href="/buscar"
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-ink-500 hover:text-coral-600"
      >
        <span aria-hidden>←</span> Volver a la búsqueda
      </Link>

      <div className="grid gap-6 lg:grid-cols-[1fr_22rem] lg:items-start">
        {/* ─── Columna principal ─── */}
        <div className="space-y-6">
          {/* Cabecera */}
          <header className="rounded-2xl border border-ink-100 bg-white p-6 shadow-card">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
              {/* Foto o inicial */}
              <div className="shrink-0">
                {s.avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={s.avatarUrl}
                    alt={`Foto de ${s.firstName}`}
                    className="h-28 w-28 rounded-3xl object-cover sm:h-32 sm:w-32"
                  />
                ) : (
                  <div
                    className="flex h-28 w-28 items-center justify-center rounded-3xl bg-coral-100 text-4xl font-bold text-coral-600 sm:h-32 sm:w-32"
                    aria-hidden
                  >
                    {initial(s.firstName)}
                  </div>
                )}
              </div>

              {/* Datos */}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-3">
                  <h1 className="text-2xl font-extrabold text-ink-800">
                    {s.firstName}
                  </h1>
                  <TrustBadge level={s.trustLevel} score={s.trustScore} />
                </div>

                {s.headline && (
                  <p className="mt-1 text-base text-ink-600">{s.headline}</p>
                )}

                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                  <Stars value={s.ratingAvg} count={s.ratingCount} size="md" />
                  {place && <span className="text-ink-400">· 📍 {place}</span>}
                  {s.completedBookings > 0 && (
                    <span className="text-ink-400">
                      · {s.completedBookings} servicios
                    </span>
                  )}
                </div>

                {/* Badges */}
                {s.badges.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {s.badges.map((code) => (
                      <VerificationBadge key={code} code={code} />
                    ))}
                  </div>
                )}

                {/* Tarifa */}
                <div className="mt-4 inline-flex items-baseline gap-1 rounded-2xl bg-crema-100 px-4 py-2">
                  <span className="text-2xl font-extrabold text-coral-600">
                    {formatEuros(s.hourlyRate)}
                  </span>
                  <span className="text-sm text-ink-400">/hora</span>
                </div>
              </div>
            </div>
          </header>

          {/* Sobre mí */}
          {s.bio && (
            <section
              aria-labelledby="about-heading"
              className="rounded-2xl border border-ink-100 bg-white p-6 shadow-card"
            >
              <h2 id="about-heading" className="text-lg font-bold text-ink-800">
                Sobre mí
              </h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-ink-600">
                {s.bio}
              </p>
            </section>
          )}

          {/* Experiencia */}
          <section
            aria-labelledby="experience-heading"
            className="rounded-2xl border border-ink-100 bg-white p-6 shadow-card"
          >
            <h2
              id="experience-heading"
              className="text-lg font-bold text-ink-800"
            >
              Experiencia
            </h2>
            <dl className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-2xl bg-crema-100 px-4 py-3">
                <dt className="text-xs font-medium uppercase tracking-wide text-ink-400">
                  Años de experiencia
                </dt>
                <dd className="mt-0.5 text-base font-semibold text-ink-800">
                  {s.experienceYears > 0
                    ? `${s.experienceYears} ${
                        s.experienceYears === 1 ? 'año' : 'años'
                      }`
                    : 'Empezando'}
                </dd>
              </div>
              {s.education && (
                <div className="rounded-2xl bg-crema-100 px-4 py-3">
                  <dt className="text-xs font-medium uppercase tracking-wide text-ink-400">
                    Formación
                  </dt>
                  <dd className="mt-0.5 text-base font-semibold text-ink-800">
                    {s.education}
                  </dd>
                </div>
              )}
            </dl>

            {/* Rangos de edad que cubre */}
            {s.ageGroups.length > 0 && (
              <div className="mt-4">
                <p className="text-sm font-semibold text-ink-700">
                  Cuida niños de:
                </p>
                <ul className="mt-2 flex flex-wrap gap-1.5">
                  {s.ageGroups.map((g) => (
                    <li
                      key={g}
                      className="rounded-full bg-teal-50 px-3 py-1 text-xs font-medium text-teal-700 ring-1 ring-inset ring-teal-100"
                    >
                      {AGE_GROUP_LABELS[g] ?? `${g}+ años`}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>

          {/* Idiomas + Atributos */}
          {(s.languages.length > 0 || s.attributes.length > 0) && (
            <section
              aria-labelledby="skills-heading"
              className="rounded-2xl border border-ink-100 bg-white p-6 shadow-card"
            >
              <h2 id="skills-heading" className="sr-only">
                Idiomas y características
              </h2>

              {s.languages.length > 0 && (
                <div>
                  <h3 className="text-sm font-bold text-ink-800">Idiomas</h3>
                  <ul className="mt-2 flex flex-wrap gap-1.5">
                    {s.languages.map((code) => (
                      <li
                        key={code}
                        className="rounded-full bg-crema-100 px-3 py-1 text-xs font-medium text-ink-600"
                      >
                        {LANGUAGE_LABELS[code] ?? code.toUpperCase()}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {s.attributes.length > 0 && (
                <div className={s.languages.length > 0 ? 'mt-5' : ''}>
                  <h3 className="text-sm font-bold text-ink-800">
                    Características
                  </h3>
                  <ul className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {s.attributes.map((code) => {
                      const meta = ATTRIBUTE_META[code];
                      return (
                        <li
                          key={code}
                          className="flex items-center gap-2 rounded-2xl bg-crema-100 px-3 py-2 text-sm text-ink-700"
                        >
                          <span aria-hidden>{meta?.icon ?? '✓'}</span>
                          {meta?.label ?? code}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </section>
          )}

          {/* Verificaciones */}
          <Verifications
            identity={identityVerified}
            criminalRecord={s.criminalRecordValid}
            firstAid={s.hasFirstAid}
          />

          {/* Disponibilidad */}
          <AvailabilitySummary slots={s.availability} />

          {/* Reseñas (carga en cliente) */}
          <ReviewsSection
            sitterId={s.id}
            firstName={s.firstName}
            ratingAvg={s.ratingAvg}
            ratingCount={s.ratingCount}
          />
        </div>

        {/* ─── Panel de acción (sticky en desktop) ─── */}
        <aside className="lg:sticky lg:top-20">
          <div className="rounded-2xl border border-ink-100 bg-white p-6 shadow-soft">
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-extrabold text-coral-600">
                {formatEuros(s.hourlyRate)}
              </span>
              <span className="text-sm text-ink-400">/hora</span>
            </div>

            <div className="mt-4 space-y-2.5">
              {/* CTA principal */}
              <Link
                href={reserveHref}
                className="flex h-12 w-full items-center justify-center rounded-2xl bg-coral-500 px-6 text-base font-semibold text-white shadow-soft transition-colors hover:bg-coral-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral-400 focus-visible:ring-offset-2 focus-visible:ring-offset-white"
              >
                Solicitar a {s.firstName}
              </Link>

              {/* CTA secundaria: Meet & Greet gratis */}
              <Link
                href={`${reserveHref}?tipo=meet-greet`}
                className="flex h-12 w-full items-center justify-center gap-1.5 rounded-2xl border border-teal-200 bg-teal-50 px-6 text-base font-semibold text-teal-700 transition-colors hover:bg-teal-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 focus-visible:ring-offset-2 focus-visible:ring-offset-white"
              >
                <span aria-hidden>☕</span> Meet &amp; Greet gratis
              </Link>
            </div>

            <p className="mt-4 flex items-start gap-2 text-xs text-ink-400">
              <span aria-hidden className="text-teal-500">
                🛡️
              </span>
              <span>
                El Meet &amp; Greet es una primera toma de contacto sin
                compromiso. No se cobra nada hasta que confirmes un servicio.
              </span>
            </p>
          </div>
        </aside>
      </div>

      {/* ─── Barra de acción fija en móvil ─── */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-crema-300 bg-white/95 p-3 backdrop-blur lg:hidden">
        <div className="container-app flex items-center gap-3">
          <div className="shrink-0 leading-tight">
            <span className="block text-lg font-extrabold text-coral-600">
              {formatEuros(s.hourlyRate)}
            </span>
            <span className="block text-[11px] text-ink-400">/hora</span>
          </div>
          <Link
            href={`${reserveHref}?tipo=meet-greet`}
            className="flex h-11 flex-1 items-center justify-center rounded-2xl border border-teal-200 bg-teal-50 text-sm font-semibold text-teal-700 transition-colors hover:bg-teal-100"
          >
            Meet &amp; Greet
          </Link>
          <Link
            href={reserveHref}
            className="flex h-11 flex-1 items-center justify-center rounded-2xl bg-coral-500 text-sm font-semibold text-white shadow-soft transition-colors hover:bg-coral-600"
          >
            Solicitar
          </Link>
        </div>
      </div>

      {/* Espaciador para que la barra fija no tape el contenido en móvil. */}
      <div className="h-20 lg:hidden" aria-hidden />
    </div>
  );
}
