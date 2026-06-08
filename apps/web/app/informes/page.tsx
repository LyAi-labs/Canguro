import Link from 'next/link';
import type { Metadata } from 'next';
import { Badge } from '../../components/ui/Badge';
import { REPORTS } from './reports.data';

export const metadata: Metadata = {
  title: 'Informes · Canguro',
  description:
    'Inteligencia de mercado del proyecto Canguro: análisis de competencia, go-to-market, validación de datos y unit economics.',
  robots: { index: false, follow: false },
};

/**
 * Índice de la sección Informes (acceso restringido por middleware Basic Auth).
 * Lista los informes estratégicos con acceso a la lectura online y descarga en
 * PDF y Markdown. El contenido vive en reports.data.ts (generado desde los .md).
 */
export default function InformesPage() {
  return (
    <div className="container-app py-12 sm:py-16">
      {/* Cabecera */}
      <div className="mx-auto max-w-3xl text-center">
        <Badge tone="coral" className="mb-4">
          📊 Inteligencia de mercado
        </Badge>
        <h1 className="text-3xl font-extrabold tracking-tight text-ink-800 sm:text-4xl">
          Informes estratégicos
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-ink-500">
          Documentación de mercado del proyecto Canguro: análisis competitivo,
          go-to-market, validación de datos y modelo financiero. Lectura online o
          descarga en PDF y Markdown.
        </p>
      </div>

      {/* Tarjetas de informes */}
      <div className="mx-auto mt-12 grid max-w-5xl gap-5 sm:grid-cols-2">
        {REPORTS.map((r) => (
          <article
            key={r.slug}
            className="flex flex-col rounded-2xl border border-ink-100 bg-white p-6 shadow-card transition-shadow hover:shadow-soft"
          >
            <div className="flex items-start gap-3">
              <span
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-teal-50 text-2xl"
                aria-hidden
              >
                {r.icon}
              </span>
              <div>
                <Badge tone="neutral" className="mb-1.5">
                  {r.tag}
                </Badge>
                <h2 className="font-bold leading-tight text-ink-800">
                  {r.title}
                </h2>
              </div>
            </div>

            <p className="mt-3 flex-1 text-sm leading-relaxed text-ink-500">
              {r.desc}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              <Link
                href={`/informes/${r.slug}`}
                className="inline-flex h-9 items-center rounded-2xl bg-coral-500 px-4 text-sm font-semibold text-white transition-colors hover:bg-coral-600"
              >
                Leer online
              </Link>
              <a
                href={r.pdf}
                className="inline-flex h-9 items-center gap-1.5 rounded-2xl border border-ink-200 bg-white px-3 text-sm font-medium text-ink-700 transition-colors hover:bg-crema-100"
                download
              >
                ⬇ PDF
              </a>
              <a
                href={r.md}
                className="inline-flex h-9 items-center gap-1.5 rounded-2xl border border-ink-200 bg-white px-3 text-sm font-medium text-ink-700 transition-colors hover:bg-crema-100"
                download
              >
                ⬇ Markdown
              </a>
              <span className="ml-auto text-xs text-ink-400">{r.date}</span>
            </div>
          </article>
        ))}
      </div>

      <p className="mx-auto mt-10 max-w-2xl text-center text-xs text-ink-400">
        Documentos de trabajo de LyAi Labs. Las cifras marcadas como estimación
        son benchmarks de sector, no datos auditados.
      </p>
    </div>
  );
}
