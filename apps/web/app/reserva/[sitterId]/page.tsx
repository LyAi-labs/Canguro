'use client';

/**
 * Flujo de reserva en < 1 minuto (PRD §4).
 * Un único formulario mobile-first: fecha, franja horaria, nº de niños, edades y
 * dirección. El desglose de precio se calcula EN VIVO con computePrice de
 * '@canguro/shared' (subtotal, fee de la familia, total y payout del canguro).
 * Al confirmar se llama a createBooking (POST /bookings, requiere sesión).
 */
import { useEffect, useMemo, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import {
  AGE_GROUPS,
  computePrice,
  formatEuros,
  type CreateBookingDto,
} from '@canguro/shared';
import { api, ApiError, type SitterProfile } from '../../../lib/api';
import { useAuth } from '../../../lib/auth';
import { Button } from '../../../components/ui/Button';

// ─── Datos auxiliares de UI ───

/** Etiquetas legibles para los rangos de edad (clave = límite inferior). */
const AGE_GROUP_LABELS: Record<number, string> = {
  0: 'Bebés (<1)',
  1: '1–2 años',
  3: '3–5 años',
  6: '6–11 años',
  12: '12–13 años',
};

/** Devuelve la fecha de hoy en formato YYYY-MM-DD (para el min del input date). */
function todayISO(): string {
  const d = new Date();
  const off = d.getTimezoneOffset();
  return new Date(d.getTime() - off * 60_000).toISOString().slice(0, 10);
}

/** Combina fecha (YYYY-MM-DD) y hora (HH:MM) en un Date local. Null si incompleto. */
function combine(date: string, time: string): Date | null {
  if (!date || !time) return null;
  const d = new Date(`${date}T${time}:00`);
  return Number.isNaN(d.getTime()) ? null : d;
}

export default function ReservaPage() {
  const router = useRouter();
  const params = useParams<{ sitterId: string }>();
  const sitterId = params.sitterId;
  const { user, loading: authLoading } = useAuth();

  // ─── Carga del perfil del canguro (para nombre y tarifa) ───
  const [sitter, setSitter] = useState<SitterProfile | null>(null);
  const [loadingSitter, setLoadingSitter] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    const ctrl = new AbortController();
    setLoadingSitter(true);
    api
      .getSitter(sitterId, ctrl.signal)
      .then((s) => {
        setSitter(s);
        setLoadError(null);
      })
      .catch((err) => {
        if (ctrl.signal.aborted) return;
        setLoadError(
          err instanceof ApiError
            ? err.message
            : 'No hemos podido cargar este canguro.',
        );
      })
      .finally(() => {
        if (!ctrl.signal.aborted) setLoadingSitter(false);
      });
    return () => ctrl.abort();
  }, [sitterId]);

  // ─── Estado del formulario ───
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('18:00');
  const [endTime, setEndTime] = useState('22:00');
  const [childrenCount, setChildrenCount] = useState(1);
  const [ageGroups, setAgeGroups] = useState<number[]>([]);
  const [address, setAddress] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // ─── Cálculo de fechas e importe en vivo ───
  const startAt = useMemo(() => combine(date, startTime), [date, startTime]);
  const endAt = useMemo(() => combine(date, endTime), [date, endTime]);

  const hourlyRate = sitter?.hourlyRate ?? 0;

  const price = useMemo(() => {
    if (!startAt || !endAt || endAt <= startAt || !hourlyRate) return null;
    return computePrice(hourlyRate, startAt, endAt);
  }, [startAt, endAt, hourlyRate]);

  function toggleAge(group: number) {
    setAgeGroups((prev) =>
      prev.includes(group) ? prev.filter((g) => g !== group) : [...prev, group],
    );
  }

  // ─── Validación del formulario ───
  const validationError = useMemo<string | null>(() => {
    if (!date) return 'Elige el día del servicio.';
    if (!startAt || !endAt) return 'Indica la franja horaria.';
    if (endAt <= startAt) return 'La hora de fin debe ser posterior a la de inicio.';
    if (childrenCount < 1) return 'Indica al menos un niño.';
    if (ageGroups.length === 0) return 'Selecciona la edad de los niños.';
    if (address.trim().length < 5) return 'Añade una dirección válida.';
    return null;
  }, [date, startAt, endAt, childrenCount, ageGroups, address]);

  async function handleSubmit() {
    setSubmitError(null);

    // Sin sesión: redirigir a login conservando el destino.
    if (!user) {
      router.push(`/entrar?next=${encodeURIComponent(`/reserva/${sitterId}`)}`);
      return;
    }
    if (validationError || !startAt || !endAt) {
      setSubmitError(validationError);
      return;
    }

    const dto: CreateBookingDto = {
      sitterId,
      startAt,
      endAt,
      childrenCount,
      ageGroups,
      address: address.trim(),
    };

    setSubmitting(true);
    try {
      const booking = await api.createBooking(dto);
      router.push(`/reservas/${booking.id}?nueva=1`);
    } catch (err) {
      setSubmitError(
        err instanceof ApiError
          ? err.message
          : 'No hemos podido crear la reserva. Inténtalo de nuevo.',
      );
      setSubmitting(false);
    }
  }

  // ─── Estados de carga / error del perfil ───
  if (loadingSitter || authLoading) {
    return (
      <div className="container-app py-10">
        <div className="mx-auto max-w-xl animate-pulse space-y-4">
          <div className="h-7 w-2/3 rounded-2xl bg-ink-100" />
          <div className="h-64 rounded-3xl bg-ink-100" />
        </div>
      </div>
    );
  }

  if (loadError || !sitter) {
    return (
      <div className="container-app py-16 text-center">
        <p className="text-2xl" aria-hidden>
          🧸
        </p>
        <h1 className="mt-3 text-xl font-bold text-ink-800">
          No encontramos a este canguro
        </h1>
        <p className="mt-2 text-sm text-ink-500">{loadError}</p>
        <Link
          href="/buscar"
          className="mt-6 inline-flex items-center text-sm font-semibold text-coral-600 hover:text-coral-700"
        >
          ← Volver a la búsqueda
        </Link>
      </div>
    );
  }

  return (
    <div className="container-app py-8">
      <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-[1fr_360px] lg:items-start">
        {/* ─── Formulario ─── */}
        <div className="order-2 lg:order-1">
          <div className="mb-6">
            <Link
              href={`/canguro/${sitterId}`}
              className="text-sm font-medium text-ink-500 hover:text-coral-600"
            >
              ← Volver al perfil
            </Link>
            <h1 className="mt-2 text-2xl font-extrabold text-ink-800 sm:text-3xl">
              Reserva con {sitter.firstName}
            </h1>
            <p className="mt-1 text-sm text-ink-500">
              Completa estos datos en menos de un minuto. Solo pagas cuando se
              confirma la reserva.
            </p>
          </div>

          <form
            className="space-y-6"
            onSubmit={(e) => {
              e.preventDefault();
              handleSubmit();
            }}
          >
            {/* Fecha */}
            <fieldset className="rounded-3xl border border-crema-300 bg-white p-5 shadow-card">
              <legend className="px-1 text-sm font-bold text-ink-700">
                1. ¿Qué día?
              </legend>
              <label className="mt-3 block">
                <span className="mb-1.5 block text-xs font-medium text-ink-500">
                  Día del servicio
                </span>
                <input
                  type="date"
                  value={date}
                  min={todayISO()}
                  onChange={(e) => setDate(e.target.value)}
                  required
                  className="w-full rounded-2xl border border-ink-200 bg-crema-50 px-4 py-3 text-base text-ink-800 focus-visible:border-coral-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral-400"
                />
              </label>
            </fieldset>

            {/* Franja horaria */}
            <fieldset className="rounded-3xl border border-crema-300 bg-white p-5 shadow-card">
              <legend className="px-1 text-sm font-bold text-ink-700">
                2. Franja horaria
              </legend>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="mb-1.5 block text-xs font-medium text-ink-500">
                    Desde
                  </span>
                  <input
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    required
                    className="w-full rounded-2xl border border-ink-200 bg-crema-50 px-4 py-3 text-base text-ink-800 focus-visible:border-coral-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral-400"
                  />
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-xs font-medium text-ink-500">
                    Hasta
                  </span>
                  <input
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    required
                    className="w-full rounded-2xl border border-ink-200 bg-crema-50 px-4 py-3 text-base text-ink-800 focus-visible:border-coral-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral-400"
                  />
                </label>
              </div>
              {price && (
                <p className="mt-2 text-xs text-teal-600">
                  {price.hours.toString().replace('.', ',')} h de servicio
                </p>
              )}
            </fieldset>

            {/* Niños */}
            <fieldset className="rounded-3xl border border-crema-300 bg-white p-5 shadow-card">
              <legend className="px-1 text-sm font-bold text-ink-700">
                3. ¿Cuántos niños?
              </legend>

              <div className="mt-3 flex items-center justify-between">
                <span className="text-sm text-ink-600">Número de niños</span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setChildrenCount((n) => Math.max(1, n - 1))}
                    disabled={childrenCount <= 1}
                    aria-label="Quitar un niño"
                    className="flex h-10 w-10 items-center justify-center rounded-2xl border border-ink-200 text-lg font-bold text-ink-700 transition-colors hover:bg-crema-200 disabled:opacity-40"
                  >
                    −
                  </button>
                  <span
                    aria-live="polite"
                    className="w-6 text-center text-lg font-bold text-ink-800"
                  >
                    {childrenCount}
                  </span>
                  <button
                    type="button"
                    onClick={() => setChildrenCount((n) => Math.min(8, n + 1))}
                    disabled={childrenCount >= 8}
                    aria-label="Añadir un niño"
                    className="flex h-10 w-10 items-center justify-center rounded-2xl border border-ink-200 text-lg font-bold text-ink-700 transition-colors hover:bg-crema-200 disabled:opacity-40"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Edades */}
              <div className="mt-4">
                <span className="mb-2 block text-xs font-medium text-ink-500">
                  Edades (puedes elegir varias)
                </span>
                <div className="flex flex-wrap gap-2">
                  {AGE_GROUPS.map((group) => {
                    const active = ageGroups.includes(group);
                    return (
                      <button
                        key={group}
                        type="button"
                        onClick={() => toggleAge(group)}
                        aria-pressed={active}
                        className={
                          active
                            ? 'rounded-2xl border border-coral-500 bg-coral-50 px-3 py-2 text-sm font-semibold text-coral-700 transition-colors'
                            : 'rounded-2xl border border-ink-200 bg-white px-3 py-2 text-sm font-medium text-ink-600 transition-colors hover:bg-crema-100'
                        }
                      >
                        {AGE_GROUP_LABELS[group] ?? group}
                      </button>
                    );
                  })}
                </div>
              </div>
            </fieldset>

            {/* Dirección */}
            <fieldset className="rounded-3xl border border-crema-300 bg-white p-5 shadow-card">
              <legend className="px-1 text-sm font-bold text-ink-700">
                4. ¿Dónde?
              </legend>
              <label className="mt-3 block">
                <span className="mb-1.5 block text-xs font-medium text-ink-500">
                  Dirección del servicio
                </span>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Calle, número, piso, ciudad"
                  autoComplete="street-address"
                  required
                  className="w-full rounded-2xl border border-ink-200 bg-crema-50 px-4 py-3 text-base text-ink-800 placeholder:text-ink-400 focus-visible:border-coral-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral-400"
                />
              </label>
              <p className="mt-2 flex items-start gap-1.5 text-xs text-ink-400">
                <span aria-hidden className="text-teal-500">
                  🔒
                </span>
                <span>
                  La dirección exacta solo se comparte con el canguro una vez
                  confirmáis la reserva.
                </span>
              </p>
            </fieldset>

            {/* Error de envío en móvil (el resumen lateral también lo muestra) */}
            {submitError && (
              <p
                role="alert"
                className="rounded-2xl border border-coral-200 bg-coral-50 px-4 py-3 text-sm font-medium text-coral-700"
              >
                {submitError}
              </p>
            )}
          </form>
        </div>

        {/* ─── Resumen de precio (sticky en desktop) ─── */}
        <aside className="order-1 lg:order-2 lg:sticky lg:top-20">
          <div className="rounded-3xl border border-crema-300 bg-white p-5 shadow-soft">
            <div className="flex items-center gap-3 border-b border-crema-200 pb-4">
              {sitter.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={sitter.avatarUrl}
                  alt={`Foto de ${sitter.firstName}`}
                  className="h-12 w-12 rounded-2xl object-cover"
                />
              ) : (
                <div
                  className="flex h-12 w-12 items-center justify-center rounded-2xl bg-coral-100 text-lg font-bold text-coral-600"
                  aria-hidden
                >
                  {(sitter.firstName?.[0] ?? '🧸').toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-ink-800">
                  {sitter.firstName}
                </p>
                <p className="text-xs text-ink-500">
                  {formatEuros(sitter.hourlyRate)}/hora
                </p>
              </div>
            </div>

            {/* Desglose en vivo */}
            <h2 className="mt-4 text-sm font-bold text-ink-700">
              Desglose del precio
            </h2>

            {price ? (
              <dl className="mt-3 space-y-2 text-sm">
                <div className="flex items-center justify-between text-ink-600">
                  <dt>
                    {formatEuros(price.hourlyRate)} ×{' '}
                    {price.hours.toString().replace('.', ',')} h
                  </dt>
                  <dd className="font-medium text-ink-800">
                    {formatEuros(price.subtotal)}
                  </dd>
                </div>
                <div className="flex items-center justify-between text-ink-600">
                  <dt>Tarifa de servicio Canguro</dt>
                  <dd className="font-medium text-ink-800">
                    {formatEuros(price.familyFee)}
                  </dd>
                </div>
                <div className="mt-2 flex items-center justify-between border-t border-crema-200 pt-3 text-base">
                  <dt className="font-bold text-ink-800">Total a pagar</dt>
                  <dd className="font-extrabold text-coral-600">
                    {formatEuros(price.total)}
                  </dd>
                </div>
                {/* Transparencia: lo que recibe el canguro (payout). */}
                <div className="flex items-center justify-between pt-1 text-xs text-ink-400">
                  <dt>El canguro recibe</dt>
                  <dd className="font-medium text-teal-600">
                    {formatEuros(price.sitterPayout)}
                  </dd>
                </div>
              </dl>
            ) : (
              <p className="mt-3 rounded-2xl bg-crema-100 px-4 py-3 text-sm text-ink-500">
                Elige día y franja horaria para ver el precio.
              </p>
            )}

            {/* Aviso de validación / error */}
            {(validationError || submitError) && (
              <p className="mt-4 text-xs font-medium text-coral-600">
                {submitError ?? validationError}
              </p>
            )}

            <Button
              type="button"
              variant="primary"
              size="lg"
              fullWidth
              className="mt-4"
              onClick={handleSubmit}
              disabled={submitting || !!validationError}
            >
              {submitting
                ? 'Creando reserva…'
                : user
                  ? 'Confirmar reserva'
                  : 'Entrar y reservar'}
            </Button>

            <p className="mt-3 text-center text-xs text-ink-400">
              No se cobra nada hasta que el canguro acepta. Pago protegido.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
