/**
 * Lista de verificaciones del canguro con estado (check verde / pendiente gris).
 * Identidad, certificado de antecedentes penales y primeros auxilios.
 * La seguridad infantil es el centro de Canguro, así que se muestra destacada.
 */
import clsx from 'clsx';

export interface VerificationItem {
  label: string;
  description: string;
  done: boolean;
  icon: string;
}

export interface VerificationsProps {
  /** Identidad verificada — derivada del nivel de confianza / badges. */
  identity: boolean;
  /** Certificado de antecedentes penales válido (criminalRecordValid). */
  criminalRecord: boolean;
  /** Formación en primeros auxilios (hasFirstAid). */
  firstAid: boolean;
}

export function Verifications({
  identity,
  criminalRecord,
  firstAid,
}: VerificationsProps) {
  const items: VerificationItem[] = [
    {
      label: 'Identidad verificada',
      description: 'Documento de identidad comprobado por Canguro.',
      done: identity,
      icon: '🪪',
    },
    {
      label: 'Certificado de antecedentes penales',
      description: 'Sin antecedentes de delitos sexuales (vigente).',
      done: criminalRecord,
      icon: '🛡️',
    },
    {
      label: 'Primeros auxilios',
      description: 'Formación en primeros auxilios pediátricos.',
      done: firstAid,
      icon: '➕',
    },
  ];

  return (
    <section
      aria-labelledby="verifications-heading"
      className="rounded-2xl border border-ink-100 bg-white p-6 shadow-card"
    >
      <div className="flex items-center gap-2">
        <span aria-hidden className="text-teal-500">
          🛡️
        </span>
        <h2 id="verifications-heading" className="text-lg font-bold text-ink-800">
          Verificaciones
        </h2>
      </div>

      <ul className="mt-4 space-y-2">
        {items.map((item) => (
          <li
            key={item.label}
            className={clsx(
              'flex items-start gap-3 rounded-2xl px-4 py-3',
              item.done
                ? 'bg-teal-50 ring-1 ring-inset ring-teal-100'
                : 'bg-crema-100',
            )}
          >
            {/* Indicador de estado */}
            <span
              className={clsx(
                'mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-sm font-bold',
                item.done
                  ? 'bg-teal-500 text-white'
                  : 'bg-ink-200 text-ink-500',
              )}
              aria-hidden
            >
              {item.done ? '✓' : '—'}
            </span>
            <div className="min-w-0">
              <p
                className={clsx(
                  'text-sm font-semibold',
                  item.done ? 'text-teal-900' : 'text-ink-500',
                )}
              >
                {item.label}
                <span className="sr-only">
                  {item.done ? ': verificado' : ': pendiente'}
                </span>
              </p>
              <p className="mt-0.5 text-xs text-ink-400">{item.description}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default Verifications;
