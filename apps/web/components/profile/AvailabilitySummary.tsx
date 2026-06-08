/**
 * Resumen semanal de disponibilidad del canguro.
 * Agrupa los tramos recurrentes por día de la semana y los muestra como una
 * rejilla de 7 días (mobile-first). No interactivo: es un resumen del perfil.
 */
import clsx from 'clsx';
import type { AvailabilitySlot } from '../../lib/api';
import {
  WEEKDAYS,
  WEEKDAYS_SHORT,
  minutesToHHMM,
} from './profileLabels';

export interface AvailabilitySummaryProps {
  slots: AvailabilitySlot[];
}

interface DayRange {
  startMin: number;
  endMin: number;
}

/** Construye, por día (0–6), la lista de tramos disponibles ordenados. */
function groupByWeekday(slots: AvailabilitySlot[]): DayRange[][] {
  const byDay: DayRange[][] = [[], [], [], [], [], [], []];
  for (const s of slots) {
    // Solo tramos recurrentes y marcados como disponibles.
    if (!s.recurring || !s.available) continue;
    if (s.weekday < 0 || s.weekday > 6) continue;
    byDay[s.weekday].push({ startMin: s.startMin, endMin: s.endMin });
  }
  for (const day of byDay) day.sort((a, b) => a.startMin - b.startMin);
  return byDay;
}

export function AvailabilitySummary({ slots }: AvailabilitySummaryProps) {
  const byDay = groupByWeekday(slots);
  const hasAny = byDay.some((d) => d.length > 0);

  return (
    <section
      aria-labelledby="availability-heading"
      className="rounded-2xl border border-ink-100 bg-white p-6 shadow-card"
    >
      <h2 id="availability-heading" className="text-lg font-bold text-ink-800">
        Disponibilidad habitual
      </h2>
      <p className="mt-1 text-sm text-ink-400">
        Horario orientativo semanal. Confirma la fecha concreta al reservar.
      </p>

      {hasAny ? (
        <ul className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {byDay.map((ranges, weekday) => {
            const free = ranges.length > 0;
            return (
              <li
                key={weekday}
                className={clsx(
                  'flex items-center justify-between gap-3 rounded-2xl px-4 py-3 text-sm',
                  free
                    ? 'bg-teal-50 ring-1 ring-inset ring-teal-100'
                    : 'bg-crema-100',
                )}
              >
                <span
                  className={clsx(
                    'font-semibold',
                    free ? 'text-teal-800' : 'text-ink-400',
                  )}
                >
                  <span className="sm:hidden">{WEEKDAYS_SHORT[weekday]}</span>
                  <span className="hidden sm:inline">{WEEKDAYS[weekday]}</span>
                </span>
                {free ? (
                  <span className="text-right font-medium text-teal-700">
                    {ranges
                      .map(
                        (r) =>
                          `${minutesToHHMM(r.startMin)}–${minutesToHHMM(r.endMin)}`,
                      )
                      .join(' · ')}
                  </span>
                ) : (
                  <span className="text-ink-300">No disponible</span>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="mt-4 rounded-2xl border border-dashed border-crema-300 bg-crema-50 p-4 text-sm text-ink-400">
          Aún no ha publicado un horario fijo. Puedes proponerle una fecha al
          solicitar o en el Meet &amp; Greet.
        </p>
      )}
    </section>
  );
}

export default AvailabilitySummary;
