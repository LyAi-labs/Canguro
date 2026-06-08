import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { REPORTS, getReport } from '../reports.data';

interface Params {
  params: { slug: string };
}

/** Pre-genera una ruta estática por informe. */
export function generateStaticParams() {
  return REPORTS.map((r) => ({ slug: r.slug }));
}

export function generateMetadata({ params }: Params): Metadata {
  const report = getReport(params.slug);
  if (!report) return { title: 'Informe no encontrado · Canguro' };
  return {
    title: `${report.title} · Canguro`,
    description: report.desc,
    robots: { index: false, follow: false },
  };
}

/**
 * Render completo de un informe (acceso restringido por middleware Basic Auth).
 * El HTML proviene de reports.data.ts (generado con pandoc desde el .md) y se
 * estiliza con la clase .report-prose definida en globals.css.
 */
export default function InformePage({ params }: Params) {
  const report = getReport(params.slug);
  if (!report) notFound();

  return (
    <div className="container-app py-10 sm:py-14">
      {/* Migas + acciones */}
      <div className="mx-auto max-w-3xl">
        <Link
          href="/informes"
          className="inline-flex items-center gap-1 text-sm font-medium text-ink-500 transition-colors hover:text-coral-600"
        >
          ← Todos los informes
        </Link>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <a
            href={report.pdf}
            className="inline-flex h-9 items-center gap-1.5 rounded-2xl bg-coral-500 px-4 text-sm font-semibold text-white transition-colors hover:bg-coral-600"
            download
          >
            ⬇ Descargar PDF
          </a>
          <a
            href={report.md}
            className="inline-flex h-9 items-center gap-1.5 rounded-2xl border border-ink-200 bg-white px-3 text-sm font-medium text-ink-700 transition-colors hover:bg-crema-100"
            download
          >
            ⬇ Descargar Markdown
          </a>
          <span className="ml-auto text-xs text-ink-400">{report.date}</span>
        </div>
      </div>

      {/* Contenido del informe */}
      <article
        className="report-prose mx-auto mt-8 max-w-3xl"
        dangerouslySetInnerHTML={{ __html: report.html }}
      />
    </div>
  );
}
