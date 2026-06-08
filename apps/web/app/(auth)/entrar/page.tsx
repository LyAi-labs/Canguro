'use client';

/**
 * Inicio de sesión (POST /auth/login vía useAuth).
 * Email + contraseña, botones sociales placeholder y redirección al destino
 * (?next=) o a /buscar tras autenticar.
 */
import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import type { LoginDto } from '@canguro/shared';
import { useAuth } from '../../../lib/auth';
import { ApiError } from '../../../lib/api';
import { Button } from '../../../components/ui/Button';
import { SocialAuthButtons } from '../../../components/ui/SocialAuthButtons';

function EntrarForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get('next') || '/buscar';
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const dto: LoginDto = { email: email.trim(), password };
      await login(dto);
      router.push(next);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'No hemos podido iniciar sesión. Revisa tus datos.',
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
          Bienvenido de nuevo
        </h1>
        <p className="mt-1 text-sm text-ink-500">
          Entra para reservar canguros de confianza.
        </p>
      </div>

      <form className="space-y-4" onSubmit={handleSubmit}>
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

        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-ink-500">
            Contraseña
          </span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
            placeholder="••••••••"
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
          {submitting ? 'Entrando…' : 'Entrar'}
        </Button>
      </form>

      {/* Separador */}
      <div className="my-6 flex items-center gap-3">
        <span className="h-px flex-1 bg-crema-300" />
        <span className="text-xs font-medium text-ink-400">o</span>
        <span className="h-px flex-1 bg-crema-300" />
      </div>

      <SocialAuthButtons action="Continuar" />

      <p className="mt-6 text-center text-sm text-ink-500">
        ¿No tienes cuenta?{' '}
        <Link
          href={`/registro${next !== '/buscar' ? `?next=${encodeURIComponent(next)}` : ''}`}
          className="font-semibold text-coral-600 hover:text-coral-700"
        >
          Regístrate
        </Link>
      </p>
    </div>
  );
}

export default function EntrarPage() {
  // useSearchParams requiere Suspense en el App Router.
  return (
    <Suspense fallback={null}>
      <EntrarForm />
    </Suspense>
  );
}
