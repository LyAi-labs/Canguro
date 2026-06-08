'use client';

/**
 * Sección de reseñas del perfil. Carga GET /reviews/sitter/:id en cliente
 * (no bloquea el render del perfil) y degrada a un placeholder elegante cuando
 * todavía no hay reseñas o el endpoint no está disponible.
 */
import { useEffect, useState } from 'react';
import { Stars } from '../ui/Stars';
import { getSitterReviews, type SitterReview } from '../../lib/reviews';

export interface ReviewsSectionProps {
  sitterId: string;
  firstName: string;
  /** Media y conteo del perfil — para encabezar la sección aunque no haya texto. */
  ratingAvg: number;
  ratingCount: number;
}

/** Inicial del autor para el avatar de respaldo. */
function initial(name: string): string {
  return (name?.trim()?.[0] ?? '·').toUpperCase();
}

/** Formatea una fecha ISO a "mes año" en castellano. */
function formatMonth(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return new Intl.DateTimeFormat('es-ES', {
    month: 'long',
    year: 'numeric',
  }).format(d);
}

export function ReviewsSection({
  sitterId,
  firstName,
  ratingAvg,
  ratingCount,
}: ReviewsSectionProps) {
  const [reviews, setReviews] = useState<SitterReview[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const ctrl = new AbortController();
    let active = true;
    setLoading(true);
    getSitterReviews(sitterId, ctrl.signal).then((list) => {
      if (active) {
        setReviews(list);
        setLoading(false);
      }
    });
    return () => {
      active = false;
      ctrl.abort();
    };
  }, [sitterId]);

  return (
    <section
      aria-labelledby="reviews-heading"
      className="rounded-2xl border border-ink-100 bg-white p-6 shadow-card"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="reviews-heading" className="text-lg font-bold text-ink-800">
          Reseñas
        </h2>
        {ratingCount > 0 && <Stars value={ratingAvg} count={ratingCount} size="md" />}
      </div>

      {/* Cargando */}
      {loading && (
        <ul className="mt-5 space-y-4" aria-hidden>
          {[0, 1].map((i) => (
            <li key={i} className="animate-pulse rounded-2xl bg-crema-100 p-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-crema-300" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 w-1/3 rounded bg-crema-300" />
                  <div className="h-3 w-1/4 rounded bg-crema-200" />
                </div>
              </div>
              <div className="mt-3 h-3 w-full rounded bg-crema-200" />
              <div className="mt-2 h-3 w-2/3 rounded bg-crema-200" />
            </li>
          ))}
        </ul>
      )}

      {/* Lista de reseñas */}
      {!loading && reviews.length > 0 && (
        <ul className="mt-5 space-y-4">
          {reviews.map((r) => (
            <li
              key={r.id}
              className="rounded-2xl border border-crema-300 bg-crema-50 p-4"
            >
              <div className="flex items-center gap-3">
                {r.author.avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={r.author.avatarUrl}
                    alt={`Foto de ${r.author.firstName}`}
                    className="h-10 w-10 rounded-full object-cover"
                    loading="lazy"
                  />
                ) : (
                  <div
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-teal-100 text-sm font-bold text-teal-700"
                    aria-hidden
                  >
                    {initial(r.author.firstName)}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-ink-800">
                    {r.author.firstName}
                  </p>
                  <p className="text-xs text-ink-400">{formatMonth(r.createdAt)}</p>
                </div>
                <div className="ml-auto">
                  <Stars value={r.rating} />
                </div>
              </div>
              {r.comment && (
                <p className="mt-3 text-sm leading-relaxed text-ink-600">
                  {r.comment}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}

      {/* Estado vacío (placeholder) */}
      {!loading && reviews.length === 0 && (
        <div className="mt-5 rounded-2xl border border-dashed border-crema-300 bg-crema-50 p-6 text-center">
          <span className="text-2xl" aria-hidden>
            💬
          </span>
          <p className="mt-2 text-sm font-medium text-ink-700">
            {firstName} todavía no tiene reseñas
          </p>
          <p className="mt-1 text-sm text-ink-400">
            Sé la primera familia en compartir tu experiencia tras un Meet &amp;
            Greet o un servicio.
          </p>
        </div>
      )}
    </section>
  );
}

export default ReviewsSection;
