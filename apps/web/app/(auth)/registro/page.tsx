'use client';

/**
 * Alta de cuenta (POST /auth/register vía useAuth).
 * Email + contraseña + nombre/apellidos y selector de rol (familia / canguro).
 * Botones sociales placeholder. Tras registrarse redirige al destino (?next=)
 * o, según el rol, al alta de canguro o a la búsqueda.
 */
import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import type { RegisterDto } from '@canguro/shared';
import { useAuth } from '../../../lib/auth';
import { ApiError } from '../../../lib/api';
import { Button } from '../../../components/ui/Button';
import { SocialAuthButtons } from '../../../components/ui/SocialAuthButtons';

type Role = 'FAMILY' | 'SITTER';

/** Tarjetas del selector de rol. */
const ROLES: { value: Role; emoji: string; title: string; desc: string }[] = [
  {
    value: 'FAMILY',
    emoji: '👨‍👩‍👧',
    title: 'Soy familia',
    desc: 'Busco canguro para mis hijos',
  },
  {
    value: 'SITTER',
    emoji: '🧸',
    title: 'Soy canguro',
    desc: 'Quiero cuidar niños y ganar dinero',
  },
];

function RegistroForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get('next');
  const { register } = useAuth();

  const [role, setRole] = useState<Role>('FAMILY');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (password.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres.');
      return;
    }

    setSubmitting(true);
    try {
      const dto: RegisterDto = {
        email: email.trim(),
        password,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        role,
        locale: 'es',
      };
      await register(dto);
      // Destino: el indicado, o el onboarding según el rol elegido.
      const dest = next ?? (role === 'SITTER' ? '/soy-canguro' : '/buscar');
      router.push(dest);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'No hemos podido crear la cuenta. Inténtalo de nuevo.',
      );
      setSubmitting(false);
    }
  }

  return (
    <div className="rounded-3xl border border-crema-300 bg-white p-7 shadow-soft">
      <div className="mb-6 text-center">
        <span className="text-3xl" aria-hidden>
          🧸
        </span>
        <h1 className="mt-2 text-2xl font-extrabold text-ink-800">
          Crea tu cuenta
        </h1>
        <p className="mt-1 text-sm text-ink-500">
          Únete a Canguro en menos de un minuto.
        </p>
      </div>

      <form className="space-y-5" onSubmit={handleSubmit}>
        {/* Selector de rol */}
        <div>
          <span className="mb-2 block text-xs font-medium text-ink-500">
            ¿Cómo quieres usar Canguro?
          </span>
          <div className="grid grid-cols-2 gap-3">
            {ROLES.map((r) => {
              const active = role === r.value;
              return (
                <button
                  key={r.value}
                  type="button"
                  onClick={() => setRole(r.value)}
                  aria-pressed={active}
                  className={
                    active
                      ? 'rounded-2xl border-2 border-coral-500 bg-coral-50 p-4 text-left transition-colors'
                      : 'rounded-2xl border-2 border-ink-100 bg-white p-4 text-left transition-colors hover:border-ink-200 hover:bg-crema-100'
                  }
                >
                  <span className="text-xl" aria-hidden>
                    {r.emoji}
                  </span>
                  <span
                    className={
                      active
                        ? 'mt-1 block text-sm font-bold text-coral-700'
                        : 'mt-1 block text-sm font-bold text-ink-800'
                    }
                  >
                    {r.title}
                  </span>
                  <span className="mt-0.5 block text-xs text-ink-500">
                    {r.desc}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Nombre y apellidos */}
        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-ink-500">
              Nombre
            </span>
            <input
              type="text"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              autoComplete="given-name"
              required
              className="w-full rounded-2xl border border-ink-200 bg-crema-50 px-4 py-3 text-base text-ink-800 focus-visible:border-coral-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral-400"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-ink-500">
              Apellidos
            </span>
            <input
              type="text"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              autoComplete="family-name"
              required
              className="w-full rounded-2xl border border-ink-200 bg-crema-50 px-4 py-3 text-base text-ink-800 focus-visible:border-coral-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral-400"
            />
          </label>
        </div>

        {/* Email */}
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-ink-500">
            Correo electrónico
          </span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
            placeholder="tu@email.com"
            className="w-full rounded-2xl border border-ink-200 bg-crema-50 px-4 py-3 text-base text-ink-800 placeholder:text-ink-400 focus-visible:border-coral-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral-400"
          />
        </label>

        {/* Contraseña */}
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-ink-500">
            Contraseña
          </span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
            required
            minLength={8}
            placeholder="Mínimo 8 caracteres"
            className="w-full rounded-2xl border border-ink-200 bg-crema-50 px-4 py-3 text-base text-ink-800 placeholder:text-ink-400 focus-visible:border-coral-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral-400"
          />
        </label>

        {error && (
          <p
            role="alert"
            className="rounded-2xl border border-coral-200 bg-coral-50 px-4 py-3 text-sm font-medium text-coral-700"
          >
            {error}
          </p>
        )}

        <Button type="submit" variant="primary" size="lg" fullWidth disabled={submitting}>
          {submitting ? 'Creando cuenta…' : 'Crear cuenta'}
        </Button>

        <p className="text-center text-xs text-ink-400">
          Al registrarte aceptas las condiciones y la política de privacidad de
          Canguro.
        </p>
      </form>

      {/* Separador */}
      <div className="my-6 flex items-center gap-3">
        <span className="h-px flex-1 bg-crema-300" />
        <span className="text-xs font-medium text-ink-400">o</span>
        <span className="h-px flex-1 bg-crema-300" />
      </div>

      <SocialAuthButtons action="Registrarte" />

      <p className="mt-6 text-center text-sm text-ink-500">
        ¿Ya tienes cuenta?{' '}
        <Link
          href={`/entrar${next ? `?next=${encodeURIComponent(next)}` : ''}`}
          className="font-semibold text-coral-600 hover:text-coral-700"
        >
          Entra
        </Link>
      </p>
    </div>
  );
}

export default function RegistroPage() {
  return (
    <Suspense fallback={null}>
      <RegistroForm />
    </Suspense>
  );
}
