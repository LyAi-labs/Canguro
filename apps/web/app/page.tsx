import Link from 'next/link';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Stars } from '../components/ui/Stars';

/**
 * Landing de Canguro.
 * Propuesta de valor: el canguro de confianza, verificado de verdad, en toda
 * Cataluña. Estructura: hero + CTA, pilares de confianza, cómo funciona en
 * 3 pasos y prueba social. Reutiliza los componentes ui del scaffold
 * (Button, Badge, Stars) y la paleta de marca (coral / teal / crema / ink).
 *
 * Mobile-first y accesible (estados hover/focus heredados de los componentes).
 */

// ─── Datos de contenido (estáticos, fáciles de mover a i18n catalán) ───

/** Pilares de confianza — el corazón diferencial del producto. */
const PILARES_CONFIANZA = [
  {
    icon: '🛡️',
    title: 'Certificado penal obligatorio',
    body: 'Cada canguro presenta el certificado de delitos sexuales vigente. Sin él, no puede activarse. Sin excepciones.',
  },
  {
    icon: '🪪',
    title: 'Identidad verificada (KYC)',
    body: 'Comprobamos el DNI y la identidad real de cada persona mediante verificación KYC antes de aceptarla.',
  },
  {
    icon: '🔒',
    title: 'Pago protegido',
    body: 'El pago se retiene de forma segura y solo se libera tras el servicio. Sin efectivo, sin sorpresas.',
  },
  {
    icon: '☕',
    title: 'Meet & Greet gratis',
    body: 'Conoce a tu canguro en persona antes de contratar, sin coste y sin compromiso. Tú decides.',
  },
] as const;

/** Cómo funciona, en 3 pasos. */
const PASOS = [
  {
    num: '1',
    icon: '🔍',
    title: 'Busca cerca de ti',
    body: 'Indica tu zona y horario. Te mostramos canguros verificados disponibles en toda Cataluña, ordenados por confianza.',
  },
  {
    num: '2',
    icon: '☕',
    title: 'Conócele gratis',
    body: 'Habla por chat y reserva un Meet & Greet sin coste. Revisa su perfil, reseñas y certificaciones con calma.',
  },
  {
    num: '3',
    icon: '💛',
    title: 'Reserva con tranquilidad',
    body: 'Confirma el servicio con pago protegido. Recibes recordatorios y soporte, y valoras al terminar.',
  },
] as const;

/** Métricas de confianza para el bloque de prueba social. */
const METRICAS = [
  { value: '100%', label: 'con certificado penal verificado' },
  { value: '4,9', label: 'valoración media de las familias' },
  { value: '8.000+', label: 'servicios completados' },
  { value: '24/7', label: 'soporte y pago protegido' },
] as const;

/** Testimonios reales de familias (prueba social). */
const TESTIMONIOS = [
  {
    quote:
      'Por fin una plataforma donde sé que la persona que cuida a mi hija tiene los antecedentes comprobados. El Meet & Greet me dio toda la confianza.',
    name: 'Marta',
    detail: 'Mamá de Júlia · Barcelona',
    rating: 5,
  },
  {
    quote:
      'Encontré canguro para una urgencia en menos de una hora. Verificada, puntual y encantadora. El pago protegido es un alivio.',
    name: 'David',
    detail: 'Papá de dos peques · Girona',
    rating: 5,
  },
  {
    quote:
      'Me encanta que sea todo transparente: reseñas reales, perfil verificado y nada de efectivo. Repetimos cada semana.',
    name: 'Núria',
    detail: 'Mamá de Pol · Sabadell',
    rating: 5,
  },
] as const;

export default function HomePage() {
  return (
    <div>
      {/* ─────────────────────────  HERO  ───────────────────────── */}
      <section className="relative overflow-hidden">
        {/* Manchas de color suaves de fondo (decorativas). */}
        <div
          aria-hidden
          className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-coral-100 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute top-40 -left-24 h-72 w-72 rounded-full bg-teal-100 blur-3xl"
        />

        <div className="container-app relative py-16 sm:py-24">
          <div className="mx-auto max-w-3xl text-center">
            <Badge tone="success" className="mb-6">
              🛡️ Verificación KYC + certificado penal obligatorio
            </Badge>

            <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-ink-800 sm:text-5xl md:text-6xl">
              El canguro de confianza,{' '}
              <span className="text-coral-600">verificado de verdad</span>
              <span className="block text-ink-800">
                — en toda{' '}
                <span className="text-teal-600">Cataluña</span>
              </span>
            </h1>

            <p className="mx-auto mt-6 max-w-xl text-lg text-ink-500 sm:text-xl">
              Identidad comprobada, antecedentes penales validados, pago
              protegido y un Meet&nbsp;&amp;&nbsp;Greet gratis antes de
              contratar. Cuidado infantil con la máxima tranquilidad.
            </p>

            <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link href="/buscar" className="w-full sm:w-auto">
                <Button size="lg" fullWidth className="sm:w-auto">
                  Buscar canguro
                </Button>
              </Link>
              <Link href="/soy-canguro" className="w-full sm:w-auto">
                <Button
                  size="lg"
                  variant="outline"
                  fullWidth
                  className="sm:w-auto"
                >
                  Quiero ser canguro
                </Button>
              </Link>
            </div>

            {/* Microprueba social bajo el CTA. */}
            <div className="mt-6 flex flex-col items-center justify-center gap-2 text-sm text-ink-400 sm:flex-row sm:gap-3">
              <Stars value={4.9} />
              <span className="hidden sm:inline" aria-hidden>
                ·
              </span>
              <span>Más de 8.000 servicios completados por familias de Cataluña</span>
            </div>
          </div>
        </div>
      </section>

      {/* ──────────────────  SECCIÓN DE CONFIANZA  ────────────────── */}
      <section className="container-app py-12 sm:py-16">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <h2 className="text-2xl font-extrabold tracking-tight text-ink-800 sm:text-3xl">
            La confianza no se promete, se verifica
          </h2>
          <p className="mt-3 text-ink-500">
            Cuatro garantías que aplicamos a todos los canguros antes de que
            puedan cuidar de tus peques.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PILARES_CONFIANZA.map((p) => (
            <div
              key={p.title}
              className="rounded-2xl border border-ink-100 bg-white p-6 shadow-card transition-shadow hover:shadow-soft"
            >
              <div
                className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 text-2xl"
                aria-hidden
              >
                {p.icon}
              </div>
              <h3 className="mt-4 font-bold text-ink-800">{p.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-500">
                {p.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ──────────────────  CÓMO FUNCIONA (3 PASOS)  ────────────────── */}
      <section className="border-y border-crema-300 bg-white py-14 sm:py-20">
        <div className="container-app">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <Badge tone="coral" className="mb-4">
              Sencillo y seguro
            </Badge>
            <h2 className="text-2xl font-extrabold tracking-tight text-ink-800 sm:text-3xl">
              Cómo funciona, en 3 pasos
            </h2>
            <p className="mt-3 text-ink-500">
              De la búsqueda a la primera tarde de cuidado, sin complicaciones.
            </p>
          </div>

          <ol className="mx-auto grid max-w-5xl gap-6 sm:grid-cols-3">
            {PASOS.map((paso) => (
              <li
                key={paso.num}
                className="relative rounded-2xl border border-crema-300 bg-crema-50 p-6 text-center"
              >
                {/* Número de paso */}
                <span
                  className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-coral-500 text-lg font-extrabold text-white shadow-soft"
                  aria-hidden
                >
                  {paso.num}
                </span>
                <div className="mt-4 text-3xl" aria-hidden>
                  {paso.icon}
                </div>
                <h3 className="mt-3 text-lg font-bold text-ink-800">
                  {paso.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-500">
                  {paso.body}
                </p>
              </li>
            ))}
          </ol>

          <div className="mt-10 text-center">
            <Link href="/buscar">
              <Button size="lg">Empezar a buscar</Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ──────────────────  PRUEBA SOCIAL  ────────────────── */}
      <section className="container-app py-14 sm:py-20">
        {/* Métricas */}
        <div className="grid grid-cols-2 gap-4 rounded-3xl bg-ink-800 p-8 text-center text-white shadow-soft sm:grid-cols-4 sm:p-10">
          {METRICAS.map((m) => (
            <div key={m.label}>
              <div className="text-3xl font-extrabold text-coral-300 sm:text-4xl">
                {m.value}
              </div>
              <div className="mt-1 text-xs text-ink-200 sm:text-sm">
                {m.label}
              </div>
            </div>
          ))}
        </div>

        {/* Testimonios */}
        <div className="mt-14">
          <div className="mx-auto mb-10 max-w-2xl text-center">
            <h2 className="text-2xl font-extrabold tracking-tight text-ink-800 sm:text-3xl">
              Lo que dicen las familias
            </h2>
            <p className="mt-3 text-ink-500">
              Reseñas reales de familias tras servicios completados.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {TESTIMONIOS.map((t) => (
              <figure
                key={t.name}
                className="flex flex-col rounded-2xl border border-ink-100 bg-white p-6 shadow-card"
              >
                <Stars value={t.rating} />
                <blockquote className="mt-3 flex-1 text-sm leading-relaxed text-ink-700">
                  “{t.quote}”
                </blockquote>
                <figcaption className="mt-4 flex items-center gap-3 border-t border-crema-300 pt-4">
                  <span
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-coral-100 font-bold text-coral-600"
                    aria-hidden
                  >
                    {t.name[0]}
                  </span>
                  <span className="text-sm">
                    <span className="block font-bold text-ink-800">
                      {t.name}
                    </span>
                    <span className="block text-ink-400">{t.detail}</span>
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* ──────────────────  CTA FINAL  ────────────────── */}
      <section className="container-app pb-16 sm:pb-24">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-coral-500 to-coral-600 px-6 py-12 text-center text-white shadow-lift sm:px-12 sm:py-16">
          <div
            aria-hidden
            className="pointer-events-none absolute -bottom-16 -right-10 h-56 w-56 rounded-full bg-white/10 blur-2xl"
          />
          <h2 className="relative text-2xl font-extrabold tracking-tight sm:text-3xl">
            Encuentra hoy tu canguro de confianza
          </h2>
          <p className="relative mx-auto mt-3 max-w-xl text-coral-50">
            Verificados de verdad, en toda Cataluña. El primer Meet&nbsp;&amp;
            Greet es gratis.
          </p>
          <div className="relative mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/buscar" className="w-full sm:w-auto">
              <Button
                size="lg"
                variant="outline"
                fullWidth
                className="border-transparent bg-white text-coral-600 hover:bg-crema-100 sm:w-auto"
              >
                Buscar canguro
              </Button>
            </Link>
            <Link href="/soy-canguro" className="w-full sm:w-auto">
              <Button
                size="lg"
                fullWidth
                className="border border-white/40 bg-coral-600/40 text-white hover:bg-coral-700/60 sm:w-auto"
              >
                Quiero ser canguro
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
