'use client';

/**
 * Panel del usuario autenticado.
 *
 * Comportamiento según el perfil del usuario (un mismo usuario puede tener
 * ambos perfiles: familia y canguro):
 *  - FAMILIA  → sus reservas con estado y acciones (cancelar, confirmar).
 *  - CANGURO  → reservas entrantes (aceptar/rechazar), su Trust Score,
 *               verificaciones pendientes y acceso a completar el perfil.
 *
 * Datos:
 *  - GET  /bookings/mine         (listBookings)  → reservas del usuario.
 *  - PATCH /bookings/:id/status  → transición de estado de la reserva.
 *
 * La página se protege con useAuth: si no hay sesión, redirige a /entrar.
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import clsx from 'clsx';
import { formatEuros } from '@canguro/shared';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { TrustBadge } from '../../components/ui/TrustBadge';
import { useAuth } from '../../lib/auth';
import {
  API_BASE,
  getToken,
  listBookings,
  ApiError,
  type Booking,
  type CurrentUser,
} from '../../lib/api';

// ─────────────────────────── Estados de reserva ───────────────────────────

/** Estados posibles del API (espejo de BookingStatus en @canguro/database). */
type BookingStatus =
  | 'REQUESTED'
  | 'ACCEPTED'
  | 'MEET_GREET'
  | 'CONFIRMED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'DISPUTED';

interface StatusMeta {
  label: string;
  tone: 'coral' | 'teal' | 'neutral' | 'success';
  icon: string;
}

/** Metadatos visuales por estado (etiqueta en castellano + tono del badge). */
const STATUS_META: Record<BookingStatus, StatusMeta> = {
  REQUESTED: { label: 'Solicitada', tone: 'coral', icon: '⏳' },
  ACCEPTED: { label: 'Aceptada', tone: 'teal', icon: '🤝' },
  MEET_GREET: { label: 'Conoceos previo', tone: 'teal', icon: '☕' },
  CONFIRMED: { label: 'Confirmada', tone: 'success', icon: '✅' },
  IN_PROGRESS: { label: 'En curso', tone: 'success', icon: '🧸' },
  COMPLETED: { label: 'Completada', tone: 'neutral', icon: '🎉' },
  CANCELLED: { label: 'Cancelada', tone: 'neutral', icon: '✖️' },
  DISPUTED: { label: 'En disputa', tone: 'coral', icon: '⚠️' },
};

function statusMeta(status: string): StatusMeta {
  return (
    STATUS_META[status as BookingStatus] ?? {
      label: status,
      tone: 'neutral',
      icon: '•',
    }
  );
}

// ─────────────────────────── Formato de fechas ───────────────────────────

const dateFmt = new Intl.DateTimeFormat('es-ES', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
});
const timeFmt = new Intl.DateTimeFormat('es-ES', {
  hour: '2-digit',
  minute: '2-digit',
});

/** Rango legible de una reserva: «sáb 12 jul · 18:00–22:00». */
function formatRange(startAt: string, endAt: string): string {
  const start = new Date(startAt);
  const end = new Date(endAt);
  return `${dateFmt.format(start)} · ${timeFmt.format(start)}–${timeFmt.format(
    end,
  )}`;
}

// ─────────────────────────── Transición de estado ───────────────────────────

/**
 * PATCH /bookings/:id/status — cambia el estado de una reserva.
 * Reutiliza API_BASE y el token del cliente del scaffold (lib/api).
 */
async function patchBookingStatus(
  id: string,
  status: BookingStatus,
  reason?: string,
): Promise<Booking> {
  const token = getToken();
  const res = await fetch(
    `${API_BASE}/bookings/${encodeURIComponent(id)}/status`,
    {
      method: 'PATCH',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ status, reason }),
    },
  );

  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) {
    const message =
      (data && (data.message || data.error)) || `Error ${res.status}`;
    throw new ApiError(
      res.status,
      Array.isArray(message) ? message.join(', ') : String(message),
      data,
    );
  }
  return data as Booking;
}

// ─────────────────────────── Componente: tarjeta de reserva ───────────────────────────

interface BookingActionsConfig {
  /** Acciones disponibles para esta reserva según el rol y el estado. */
  actions: {
    label: string;
    to: BookingStatus;
    variant: 'primary' | 'secondary' | 'outline' | 'ghost';
    /** Pide motivo (cancelaciones / rechazos). */
    needsReason?: boolean;
  }[];
}

/**
 * Calcula las acciones disponibles sobre una reserva según la máquina de
 * estados del API y el rol con el que el usuario participa en ella.
 */
function actionsFor(
  status: string,
  perspective: 'family' | 'sitter',
): BookingActionsConfig['actions'] {
  const s = status as BookingStatus;

  if (perspective === 'sitter') {
    switch (s) {
      case 'REQUESTED':
        // El canguro acepta o rechaza (rechazar = cancelar la solicitud).
        return [
          { label: 'Aceptar', to: 'ACCEPTED', variant: 'secondary' },
          {
            label: 'Rechazar',
            to: 'CANCELLED',
            variant: 'outline',
            needsReason: true,
          },
        ];
      case 'ACCEPTED':
      case 'MEET_GREET':
        return [
          {
            label: 'Cancelar',
            to: 'CANCELLED',
            variant: 'ghost',
            needsReason: true,
          },
        ];
      case 'CONFIRMED':
        return [
          { label: 'Iniciar servicio', to: 'IN_PROGRESS', variant: 'secondary' },
        ];
      case 'IN_PROGRESS':
        return [
          { label: 'Marcar completada', to: 'COMPLETED', variant: 'primary' },
        ];
      default:
        return [];
    }
  }

  // Perspectiva de familia.
  switch (s) {
    case 'REQUESTED':
      return [
        {
          label: 'Cancelar',
          to: 'CANCELLED',
          variant: 'outline',
          needsReason: true,
        },
      ];
    case 'ACCEPTED':
    case 'MEET_GREET':
      // Tras aceptar el canguro, la familia confirma (o cancela).
      return [
        { label: 'Confirmar', to: 'CONFIRMED', variant: 'primary' },
        {
          label: 'Cancelar',
          to: 'CANCELLED',
          variant: 'ghost',
          needsReason: true,
        },
      ];
    case 'CONFIRMED':
      return [
        {
          label: 'Cancelar',
          to: 'CANCELLED',
          variant: 'ghost',
          needsReason: true,
        },
      ];
    default:
      return [];
  }
}

interface BookingCardProps {
  booking: Booking;
  perspective: 'family' | 'sitter';
  pending: boolean;
  onTransition: (
    booking: Booking,
    to: BookingStatus,
    needsReason?: boolean,
  ) => void;
}

/** Tarjeta de una reserva con su estado, datos clave y acciones. */
function BookingCard({
  booking,
  perspective,
  pending,
  onTransition,
}: BookingCardProps) {
  const meta = statusMeta(booking.status);
  const actions = actionsFor(booking.status, perspective);

  // Campos opcionales del modelo Booking (api.ts lo tipa de forma laxa).
  const total = booking.total as number | undefined;
  const childrenCount = booking.childrenCount;
  const address = booking.address as string | null | undefined;
  // La dirección solo se revela a partir de la confirmación.
  const showAddress =
    address && ['CONFIRMED', 'IN_PROGRESS', 'COMPLETED'].includes(booking.status);

  return (
    <li className="rounded-2xl border border-ink-100 bg-white p-4 shadow-card sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={meta.tone}>
              <span aria-hidden>{meta.icon}</span>
              {meta.label}
            </Badge>
            {typeof total === 'number' && (
              <span className="text-sm font-semibold text-ink-700">
                {formatEuros(total)}
              </span>
            )}
          </div>
          <p className="mt-2 text-base font-bold text-ink-800">
            {formatRange(booking.startAt, booking.endAt)}
          </p>
          <p className="mt-1 text-sm text-ink-500">
            {childrenCount}{' '}
            {childrenCount === 1 ? 'peque' : 'peques'}
            {showAddress ? ` · ${address}` : ''}
          </p>
        </div>
      </div>

      {actions.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {actions.map((a) => (
            <Button
              key={`${a.to}-${a.label}`}
              size="sm"
              variant={a.variant}
              disabled={pending}
              onClick={() => onTransition(booking, a.to, a.needsReason)}
            >
              {a.label}
            </Button>
          ))}
        </div>
      )}
    </li>
  );
}

// ─────────────────────────── Bloque canguro: confianza + verificaciones ───────────────────────────

interface VerificationItem {
  code: string;
  label: string;
  done: boolean;
}

/**
 * Construye la lista de verificaciones a partir del usuario.
 * El API expone email/teléfono verificados en /auth/me; el estado del perfil
 * de canguro indica si está activo o pendiente de verificación.
 */
function buildVerifications(user: CurrentUser): VerificationItem[] {
  const sitterActive = user.sitterProfile?.status === 'ACTIVE';
  return [
    { code: 'email', label: 'Correo electrónico', done: user.emailVerified },
    { code: 'phone', label: 'Teléfono', done: user.phoneVerified },
    {
      code: 'identity',
      label: 'Identidad (DNI)',
      done: sitterActive,
    },
    {
      code: 'criminal',
      label: 'Certificado de antecedentes',
      done: sitterActive,
    },
  ];
}

/** Panel de confianza del canguro: Trust Score + verificaciones pendientes. */
function SitterTrustPanel({ user }: { user: CurrentUser }) {
  const profile = user.sitterProfile;
  if (!profile) return null;

  const verifications = buildVerifications(user);
  const pending = verifications.filter((v) => !v.done);

  return (
    <section className="rounded-2xl border border-ink-100 bg-white p-5 shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-ink-800">Tu confianza</h2>
          <p className="mt-1 text-sm text-ink-500">
            Tu Trust Score crece con cada verificación y servicio completado.
          </p>
        </div>
        <div className="text-right">
          <span className="block text-3xl font-extrabold text-coral-600">
            {profile.trustScore}
            <span className="text-base font-semibold text-ink-400"> /1000</span>
          </span>
          <TrustBadge
            level={profile.trustLevel}
            score={profile.trustScore}
            className="mt-1"
          />
        </div>
      </div>

      {/* Verificaciones */}
      <ul className="mt-5 grid gap-2 sm:grid-cols-2">
        {verifications.map((v) => (
          <li
            key={v.code}
            className={clsx(
              'flex items-center gap-2 rounded-2xl border px-3 py-2 text-sm',
              v.done
                ? 'border-teal-200 bg-teal-50 text-teal-700'
                : 'border-ink-100 bg-crema-50 text-ink-500',
            )}
          >
            <span aria-hidden>{v.done ? '✓' : '○'}</span>
            <span className="font-medium">{v.label}</span>
            {!v.done && (
              <span className="ml-auto text-xs font-semibold text-coral-600">
                Pendiente
              </span>
            )}
          </li>
        ))}
      </ul>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Link href="/soy-canguro">
          <Button size="sm" variant={pending.length > 0 ? 'primary' : 'outline'}>
            {pending.length > 0
              ? `Completar perfil (${pending.length} pendiente${
                  pending.length === 1 ? '' : 's'
                })`
              : 'Editar mi perfil'}
          </Button>
        </Link>
        {profile.status !== 'ACTIVE' && (
          <p className="text-sm text-ink-500">
            Tu perfil aún no está activo: completa las verificaciones para poder
            recibir reservas.
          </p>
        )}
      </div>
    </section>
  );
}

// ─────────────────────────── Página ───────────────────────────

export default function PanelPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [bookings, setBookings] = useState<Booking[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // id de la reserva con una transición en curso (deshabilita sus botones).
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  // Protección: sin sesión → a la pantalla de acceso.
  useEffect(() => {
    if (!authLoading && !user) {
      router.replace('/entrar');
    }
  }, [authLoading, user, router]);

  // Carga de reservas.
  const load = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError(null);
    try {
      const data = await listBookings(signal);
      setBookings(data);
    } catch (err) {
      if ((err as { name?: string }).name === 'AbortError') return;
      setError(
        err instanceof ApiError
          ? err.message
          : 'No hemos podido cargar tus reservas.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!user) return;
    const ctrl = new AbortController();
    load(ctrl.signal);
    return () => ctrl.abort();
  }, [user, load]);

  // Roles del usuario (puede tener ambos perfiles).
  const isFamily = !!user?.familyProfile;
  const isSitter = !!user?.sitterProfile;

  // Para cada reserva determinamos la perspectiva del usuario. Como el API
  // devuelve tanto las del perfil familia como las del perfil canguro en un
  // único listado, separamos por sección cuando el usuario tiene ambos roles.
  // Un canguro participa por sitterId; una familia por familyId.
  const { sitterBookings, familyBookings } = useMemo(() => {
    const sitterProfileId = user?.sitterProfile?.id;
    const familyProfileId = user?.familyProfile?.id;
    const s: Booking[] = [];
    const f: Booking[] = [];
    for (const b of bookings ?? []) {
      const bookingSitterId = b.sitterId as string | undefined;
      const bookingFamilyId = b.familyId as string | undefined;
      if (sitterProfileId && bookingSitterId === sitterProfileId) {
        s.push(b);
      } else if (familyProfileId && bookingFamilyId === familyProfileId) {
        f.push(b);
      } else {
        // Sin discriminador claro: asignamos por rol predominante.
        if (isSitter && !isFamily) s.push(b);
        else f.push(b);
      }
    }
    return { sitterBookings: s, familyBookings: f };
  }, [bookings, user, isSitter, isFamily]);

  // Ejecuta una transición de estado optimista-segura (recarga al terminar).
  const handleTransition = useCallback(
    async (booking: Booking, to: BookingStatus, needsReason?: boolean) => {
      let reason: string | undefined;
      if (needsReason) {
        const input = window.prompt('Motivo (opcional):') ?? '';
        reason = input.trim() || undefined;
      }
      setPendingId(booking.id);
      setActionError(null);
      try {
        await patchBookingStatus(booking.id, to, reason);
        await load();
      } catch (err) {
        setActionError(
          err instanceof ApiError
            ? err.message
            : 'No se ha podido actualizar la reserva.',
        );
      } finally {
        setPendingId(null);
      }
    },
    [load],
  );

  // ─── Estados de carga / sin sesión ───
  if (authLoading || (!user && !error)) {
    return (
      <div className="container-app py-16">
        <p className="text-center text-ink-400">Cargando tu panel…</p>
      </div>
    );
  }
  if (!user) return null; // redirigiendo a /entrar

  return (
    <div className="container-app py-8 sm:py-12">
      {/* Cabecera */}
      <header className="mb-8">
        <h1 className="text-2xl font-extrabold text-ink-800 sm:text-3xl">
          Hola, {user.firstName} 👋
        </h1>
        <p className="mt-1 text-ink-500">
          {isSitter && isFamily
            ? 'Gestiona tus reservas como familia y como canguro.'
            : isSitter
              ? 'Gestiona tus reservas entrantes y tu perfil de canguro.'
              : 'Aquí están tus reservas y su estado.'}
        </p>
      </header>

      {actionError && (
        <div
          role="alert"
          className="mb-6 rounded-2xl border border-coral-200 bg-coral-50 px-4 py-3 text-sm text-coral-700"
        >
          {actionError}
        </div>
      )}

      {/* Bloque de confianza del canguro */}
      {isSitter && (
        <div className="mb-8">
          <SitterTrustPanel user={user} />
        </div>
      )}

      {/* Error de carga */}
      {error && (
        <div className="rounded-2xl border border-coral-200 bg-coral-50 px-4 py-6 text-center">
          <p className="text-coral-700">{error}</p>
          <Button
            size="sm"
            variant="outline"
            className="mt-3"
            onClick={() => load()}
          >
            Reintentar
          </Button>
        </div>
      )}

      {/* Reservas */}
      {!error && loading && (
        <p className="py-10 text-center text-ink-400">Cargando reservas…</p>
      )}

      {!error && !loading && (
        <div className="space-y-10">
          {/* Reservas entrantes (perspectiva canguro) */}
          {isSitter && (
            <BookingSection
              title="Reservas entrantes"
              emptyText="No tienes reservas entrantes por ahora. Cuando una familia te solicite, aparecerá aquí."
              bookings={sitterBookings}
              perspective="sitter"
              pendingId={pendingId}
              onTransition={handleTransition}
            />
          )}

          {/* Reservas como familia */}
          {isFamily && (
            <BookingSection
              title="Mis reservas"
              emptyText="Todavía no has hecho ninguna reserva."
              emptyCta={{ href: '/buscar', label: 'Buscar canguro' }}
              bookings={familyBookings}
              perspective="family"
              pendingId={pendingId}
              onTransition={handleTransition}
            />
          )}
        </div>
      )}
    </div>
  );
}

// ─────────────────────────── Sección de reservas ───────────────────────────

interface BookingSectionProps {
  title: string;
  emptyText: string;
  emptyCta?: { href: string; label: string };
  bookings: Booking[];
  perspective: 'family' | 'sitter';
  pendingId: string | null;
  onTransition: BookingCardProps['onTransition'];
}

function BookingSection({
  title,
  emptyText,
  emptyCta,
  bookings,
  perspective,
  pendingId,
  onTransition,
}: BookingSectionProps) {
  return (
    <section>
      <h2 className="mb-4 text-lg font-extrabold text-ink-800">
        {title}{' '}
        {bookings.length > 0 && (
          <span className="text-sm font-medium text-ink-400">
            ({bookings.length})
          </span>
        )}
      </h2>

      {bookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-ink-200 bg-crema-50 px-4 py-10 text-center">
          <p className="text-ink-500">{emptyText}</p>
          {emptyCta && (
            <Link href={emptyCta.href} className="mt-4 inline-block">
              <Button size="sm">{emptyCta.label}</Button>
            </Link>
          )}
        </div>
      ) : (
        <ul className="space-y-3">
          {bookings.map((b) => (
            <BookingCard
              key={b.id}
              booking={b}
              perspective={perspective}
              pending={pendingId === b.id}
              onTransition={onTransition}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
