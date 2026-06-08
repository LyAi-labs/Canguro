'use client';

/**
 * Búsqueda de canguros — mapa + lista sincronizados (estilo Airbnb).
 *
 *  - Mapa MapLibre (carga dinámica, ssr:false) centrado en Barcelona.
 *  - Pins con precio + mini-badge de verificado y popups.
 *  - Lista lateral de SitterCard sincronizada con el mapa (hover/selección).
 *  - Filtros: radio, precio máximo, idioma y edad.
 *  - Datos vía searchSitters() con {lat,lng,radiusMeters,maxRate,languages,ageGroups}.
 *
 * Privacidad: representamos las coordenadas APROXIMADAS que devuelve el API
 * (difuminadas a rejilla en el backend) — nunca la dirección real del canguro.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import {
  AGE_GROUPS,
  BARCELONA,
  PROFILE_LANGUAGES,
  formatEuros,
  type LatLng,
} from '@canguro/shared';
import { searchSitters, ApiError, type SitterSearchResult } from '../../lib/api';
import { SitterCard } from '../../components/ui/SitterCard';

// El mapa accede a `window`: solo en cliente, sin SSR.
const Map = dynamic(() => import('../../components/Map'), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center bg-crema-200 text-sm text-ink-400">
      Cargando mapa…
    </div>
  ),
});

// ─── Catálogos de filtros (microcopys en castellano) ───

const LANGUAGE_LABELS: Record<string, string> = {
  ca: 'Català',
  es: 'Español',
  en: 'English',
  fr: 'Français',
  ar: 'العربية',
  it: 'Italiano',
};

/** Etiqueta legible para cada rango de edad (ver AGE_GROUPS en shared). */
const AGE_LABELS: Record<number, string> = {
  0: 'Bebés (<1)',
  1: '1–2 años',
  3: '3–5 años',
  6: '6–11 años',
  12: '12–13 años',
};

/** Opciones de radio de búsqueda (metros → etiqueta). */
const RADIUS_OPTIONS = [
  { value: 1000, label: '1 km' },
  { value: 2000, label: '2 km' },
  { value: 5000, label: '5 km' },
  { value: 10000, label: '10 km' },
  { value: 25000, label: '25 km' },
];

interface Filters {
  radiusMeters: number;
  maxRate: number | null; // céntimos
  languages: string[];
  ageGroups: number[];
}

const DEFAULT_FILTERS: Filters = {
  radiusMeters: 5000,
  maxRate: null,
  languages: [],
  ageGroups: [],
};

export default function BuscarPage() {
  // Centro del mapa / búsqueda. Arranca en Barcelona.
  const [center, setCenter] = useState<LatLng>(BARCELONA);
  // Centro "confirmado" sobre el que se ejecuta la búsqueda (botón "buscar zona").
  const [searchCenter, setSearchCenter] = useState<LatLng>(BARCELONA);
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);

  const [sitters, setSitters] = useState<SitterSearchResult[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // El mapa se ha movido respecto al último centro buscado.
  const [movedAway, setMovedAway] = useState(false);

  const abortRef = useRef<AbortController | null>(null);
  const cardRefs = useRef<globalThis.Map<string, HTMLLIElement>>(new globalThis.Map());

  // ── Búsqueda contra el API ──
  useEffect(() => {
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;

    setLoading(true);
    setError(null);

    searchSitters(
      {
        lat: searchCenter.lat,
        lng: searchCenter.lng,
        radiusMeters: filters.radiusMeters,
        ageGroups: filters.ageGroups,
        languages: filters.languages,
        ...(filters.maxRate != null ? { maxRate: filters.maxRate } : {}),
        limit: 80,
      },
      ctrl.signal,
    )
      .then((res) => {
        setSitters(res);
        setMovedAway(false);
      })
      .catch((err) => {
        if (err?.name === 'AbortError') return;
        const msg =
          err instanceof ApiError
            ? err.message
            : 'No hemos podido cargar los canguros. Inténtalo de nuevo.';
        setError(msg);
        setSitters([]);
      })
      .finally(() => {
        if (!ctrl.signal.aborted) setLoading(false);
      });

    return () => ctrl.abort();
  }, [searchCenter, filters]);

  // El mapa nos informa de su nuevo centro al arrastrar.
  const handleMoveEnd = useCallback(
    (next: LatLng) => {
      setCenter(next);
      // Marca "buscar en esta zona" si se ha alejado lo suficiente.
      const moved =
        Math.abs(next.lat - searchCenter.lat) > 0.002 ||
        Math.abs(next.lng - searchCenter.lng) > 0.002;
      setMovedAway(moved);
    },
    [searchCenter],
  );

  // Lanza la búsqueda en la zona visible actual del mapa.
  const searchHere = useCallback(() => {
    setSearchCenter(center);
  }, [center]);

  // Selección desde el mapa → desplaza la lista a esa tarjeta.
  const handleSelect = useCallback((id: string | null) => {
    setSelectedId(id);
    if (id) {
      cardRefs.current
        .get(id)
        ?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, []);

  // ── Helpers de filtros ──
  const toggleLanguage = (code: string) =>
    setFilters((f) => ({
      ...f,
      languages: f.languages.includes(code)
        ? f.languages.filter((l) => l !== code)
        : [...f.languages, code],
    }));

  const toggleAge = (age: number) =>
    setFilters((f) => ({
      ...f,
      ageGroups: f.ageGroups.includes(age)
        ? f.ageGroups.filter((a) => a !== age)
        : [...f.ageGroups, age],
    }));

  const resetFilters = () => setFilters(DEFAULT_FILTERS);

  const activeFilterCount = useMemo(
    () =>
      (filters.maxRate != null ? 1 : 0) +
      filters.languages.length +
      filters.ageGroups.length +
      (filters.radiusMeters !== DEFAULT_FILTERS.radiusMeters ? 1 : 0),
    [filters],
  );

  return (
    <div className="flex h-[calc(100vh-4rem)] flex-col">
      {/* ── Barra de filtros ── */}
      <FilterBar
        filters={filters}
        activeCount={activeFilterCount}
        onRadius={(radiusMeters) => setFilters((f) => ({ ...f, radiusMeters }))}
        onMaxRate={(maxRate) => setFilters((f) => ({ ...f, maxRate }))}
        onToggleLanguage={toggleLanguage}
        onToggleAge={toggleAge}
        onReset={resetFilters}
      />

      {/* ── Cuerpo: lista + mapa ── */}
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        {/* Lista lateral */}
        <section
          aria-label="Resultados"
          className="order-2 flex w-full min-h-0 flex-col overflow-y-auto bg-crema-100 lg:order-1 lg:w-[42%] lg:max-w-2xl"
        >
          <div className="sticky top-0 z-10 flex items-center justify-between gap-2 border-b border-crema-300 bg-crema-100/95 px-4 py-3 backdrop-blur sm:px-6">
            <p className="text-sm font-semibold text-ink-700">
              {loading
                ? 'Buscando canguros…'
                : `${sitters.length} ${sitters.length === 1 ? 'canguro' : 'canguros'} cerca`}
            </p>
            <span className="text-xs text-ink-400">Ordenado por afinidad</span>
          </div>

          <div className="flex-1 px-4 py-4 sm:px-6">
            {error ? (
              <EmptyState
                title="Algo ha fallado"
                body={error}
                action={{ label: 'Reintentar', onClick: () => setSearchCenter({ ...searchCenter }) }}
              />
            ) : loading ? (
              <SkeletonList />
            ) : sitters.length === 0 ? (
              <EmptyState
                title="Sin canguros en esta zona"
                body="Prueba a ampliar el radio de búsqueda o a mover el mapa a otra zona."
                action={{ label: 'Quitar filtros', onClick: resetFilters }}
              />
            ) : (
              <ul className="flex flex-col gap-3">
                {sitters.map((sitter) => (
                  <li
                    key={sitter.sitterId}
                    ref={(el) => {
                      if (el) cardRefs.current.set(sitter.sitterId, el);
                      else cardRefs.current.delete(sitter.sitterId);
                    }}
                    onMouseEnter={() => setSelectedId(sitter.sitterId)}
                    onMouseLeave={() =>
                      setSelectedId((cur) => (cur === sitter.sitterId ? null : cur))
                    }
                  >
                    <SitterCard
                      sitter={sitter}
                      className={
                        selectedId === sitter.sitterId
                          ? 'ring-2 ring-coral-400 ring-offset-2 ring-offset-crema-100'
                          : undefined
                      }
                    />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {/* Mapa */}
        <section
          aria-label="Mapa de canguros"
          className="relative order-1 h-64 w-full shrink-0 lg:order-2 lg:h-auto lg:flex-1"
        >
          <Map
            className="h-full w-full"
            center={searchCenter}
            radiusMeters={filters.radiusMeters}
            sitters={sitters}
            selectedId={selectedId}
            onSelect={handleSelect}
            onMoveEnd={handleMoveEnd}
          />

          {/* Botón "buscar en esta zona" (aparece al mover el mapa). */}
          {movedAway && !loading && (
            <button
              type="button"
              onClick={searchHere}
              className="absolute left-1/2 top-4 z-10 -translate-x-1/2 rounded-2xl bg-white px-4 py-2 text-sm font-semibold text-ink-800 shadow-soft ring-1 ring-ink-100 transition-colors hover:bg-crema-100"
            >
              🔍 Buscar en esta zona
            </button>
          )}
        </section>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
//  Barra de filtros (popovers nativos con <details>)
// ─────────────────────────────────────────────

interface FilterBarProps {
  filters: Filters;
  activeCount: number;
  onRadius: (m: number) => void;
  onMaxRate: (cents: number | null) => void;
  onToggleLanguage: (code: string) => void;
  onToggleAge: (age: number) => void;
  onReset: () => void;
}

function FilterBar({
  filters,
  activeCount,
  onRadius,
  onMaxRate,
  onToggleLanguage,
  onToggleAge,
  onReset,
}: FilterBarProps) {
  // Precio en euros para el control (el estado vive en céntimos).
  const maxRateEuros = filters.maxRate != null ? Math.round(filters.maxRate / 100) : 25;

  return (
    <div className="z-30 border-b border-crema-300 bg-crema-100">
      <div className="flex items-center gap-2 overflow-x-auto px-4 py-3 sm:px-6">
        {/* Radio */}
        <FilterPopover
          label={`Radio · ${RADIUS_OPTIONS.find((r) => r.value === filters.radiusMeters)?.label ?? ''}`}
          active={filters.radiusMeters !== DEFAULT_FILTERS.radiusMeters}
        >
          <fieldset className="flex flex-col gap-1.5">
            <legend className="mb-1 text-xs font-semibold text-ink-500">
              Distancia máxima
            </legend>
            {RADIUS_OPTIONS.map((opt) => (
              <label
                key={opt.value}
                className="flex cursor-pointer items-center gap-2 rounded-xl px-2 py-1.5 text-sm hover:bg-crema-100"
              >
                <input
                  type="radio"
                  name="radio"
                  className="accent-coral-500"
                  checked={filters.radiusMeters === opt.value}
                  onChange={() => onRadius(opt.value)}
                />
                {opt.label}
              </label>
            ))}
          </fieldset>
        </FilterPopover>

        {/* Precio máximo */}
        <FilterPopover
          label={
            filters.maxRate != null
              ? `Hasta ${formatEuros(filters.maxRate)}/h`
              : 'Precio'
          }
          active={filters.maxRate != null}
        >
          <div className="flex w-56 flex-col gap-3">
            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold text-ink-600">Precio máximo</span>
              <span className="font-bold text-coral-600">
                {filters.maxRate != null ? `${maxRateEuros} €/h` : 'Cualquiera'}
              </span>
            </div>
            <input
              type="range"
              min={5}
              max={60}
              step={1}
              value={maxRateEuros}
              onChange={(e) => onMaxRate(Number(e.target.value) * 100)}
              className="w-full accent-coral-500"
              aria-label="Precio máximo por hora"
            />
            {filters.maxRate != null && (
              <button
                type="button"
                onClick={() => onMaxRate(null)}
                className="self-start text-xs font-medium text-ink-400 hover:text-coral-600"
              >
                Quitar límite
              </button>
            )}
          </div>
        </FilterPopover>

        {/* Idioma */}
        <FilterPopover
          label={
            filters.languages.length > 0
              ? `Idioma · ${filters.languages.length}`
              : 'Idioma'
          }
          active={filters.languages.length > 0}
        >
          <fieldset className="flex w-48 flex-col gap-1">
            <legend className="mb-1 text-xs font-semibold text-ink-500">
              Idiomas que habla
            </legend>
            {PROFILE_LANGUAGES.map((code) => (
              <label
                key={code}
                className="flex cursor-pointer items-center gap-2 rounded-xl px-2 py-1.5 text-sm hover:bg-crema-100"
              >
                <input
                  type="checkbox"
                  className="accent-coral-500"
                  checked={filters.languages.includes(code)}
                  onChange={() => onToggleLanguage(code)}
                />
                {LANGUAGE_LABELS[code] ?? code}
              </label>
            ))}
          </fieldset>
        </FilterPopover>

        {/* Edad de los niños */}
        <FilterPopover
          label={
            filters.ageGroups.length > 0
              ? `Edad · ${filters.ageGroups.length}`
              : 'Edad'
          }
          active={filters.ageGroups.length > 0}
        >
          <fieldset className="flex w-52 flex-col gap-1">
            <legend className="mb-1 text-xs font-semibold text-ink-500">
              Edad de los peques
            </legend>
            {AGE_GROUPS.map((age) => (
              <label
                key={age}
                className="flex cursor-pointer items-center gap-2 rounded-xl px-2 py-1.5 text-sm hover:bg-crema-100"
              >
                <input
                  type="checkbox"
                  className="accent-coral-500"
                  checked={filters.ageGroups.includes(age)}
                  onChange={() => onToggleAge(age)}
                />
                {AGE_LABELS[age] ?? `${age}+`}
              </label>
            ))}
          </fieldset>
        </FilterPopover>

        {/* Limpiar */}
        {activeCount > 0 && (
          <button
            type="button"
            onClick={onReset}
            className="ml-auto shrink-0 rounded-2xl px-3 py-2 text-sm font-semibold text-ink-500 underline-offset-2 hover:text-coral-600 hover:underline"
          >
            Limpiar ({activeCount})
          </button>
        )}
      </div>
    </div>
  );
}

/**
 * Popover de filtro accesible basado en <details>/<summary>.
 * Sin JS extra: se cierra al pulsar fuera mediante un overlay invisible.
 */
function FilterPopover({
  label,
  active,
  children,
}: {
  label: string;
  active?: boolean;
  children: React.ReactNode;
}) {
  return (
    <details className="group relative shrink-0">
      <summary
        className={
          'flex h-9 cursor-pointer list-none items-center gap-1.5 rounded-2xl border px-3.5 text-sm font-semibold transition-colors ' +
          (active
            ? 'border-coral-300 bg-coral-50 text-coral-700'
            : 'border-ink-200 bg-white text-ink-700 hover:bg-crema-100')
        }
      >
        {label}
        <span aria-hidden className="text-xs text-ink-400 transition-transform group-open:rotate-180">
          ▾
        </span>
      </summary>
      {/* Overlay para cerrar al pulsar fuera. */}
      <div
        className="fixed inset-0 z-20 hidden cursor-default group-open:block"
        onClick={(e) => {
          (e.currentTarget.closest('details') as HTMLDetailsElement)?.removeAttribute('open');
        }}
        aria-hidden
      />
      <div className="absolute left-0 top-full z-30 mt-2 rounded-2xl border border-ink-100 bg-white p-3 shadow-soft">
        {children}
      </div>
    </details>
  );
}

// ─────────────────────────────────────────────
//  Estados auxiliares (vacío / carga)
// ─────────────────────────────────────────────

function EmptyState({
  title,
  body,
  action,
}: {
  title: string;
  body: string;
  action?: { label: string; onClick: () => void };
}) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-ink-200 bg-white px-6 py-12 text-center">
      <span className="text-3xl" aria-hidden>
        🧸
      </span>
      <h2 className="mt-3 text-base font-bold text-ink-800">{title}</h2>
      <p className="mt-1 max-w-xs text-sm text-ink-500">{body}</p>
      {action && (
        <button
          type="button"
          onClick={action.onClick}
          className="mt-4 inline-flex h-10 items-center rounded-2xl bg-coral-500 px-5 text-sm font-semibold text-white shadow-soft transition-colors hover:bg-coral-600"
        >
          {action.label}
        </button>
      )}
      <Link
        href="/soy-canguro"
        className="mt-3 text-xs font-medium text-ink-400 hover:text-coral-600"
      >
        ¿Eres canguro? Únete a Canguro
      </Link>
    </div>
  );
}

/** Esqueletos de carga con el ritmo de SitterCard. */
function SkeletonList() {
  return (
    <ul className="flex flex-col gap-3" aria-hidden>
      {Array.from({ length: 5 }).map((_, i) => (
        <li
          key={i}
          className="flex gap-4 rounded-2xl border border-ink-100 bg-white p-4 shadow-card"
        >
          <div className="h-20 w-20 shrink-0 animate-pulse rounded-2xl bg-crema-200" />
          <div className="flex-1 space-y-2 py-1">
            <div className="h-4 w-1/3 animate-pulse rounded bg-crema-200" />
            <div className="h-3 w-2/3 animate-pulse rounded bg-crema-200" />
            <div className="h-3 w-1/2 animate-pulse rounded bg-crema-200" />
            <div className="mt-3 h-5 w-24 animate-pulse rounded-full bg-crema-200" />
          </div>
        </li>
      ))}
    </ul>
  );
}
