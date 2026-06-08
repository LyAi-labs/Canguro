/**
 * Cliente API de Canguro para React Native.
 * Equivalente al cliente fetch de la web, adaptado a Expo:
 *  - Base URL desde EXPO_PUBLIC_API_URL (con fallback a app.json `extra.apiUrl`).
 *  - Sin `next/headers` ni cookies de servidor: el token se pasa explícito.
 *
 * Reutiliza los tipos de @canguro/shared (SearchDto) como fuente de verdad.
 * TODO (auth): persistir el accessToken con expo-secure-store e inyectarlo aquí.
 */
import Constants from 'expo-constants';
import type { SearchDto } from '@canguro/shared';

const FALLBACK_URL =
  (Constants.expoConfig?.extra as { apiUrl?: string } | undefined)?.apiUrl ??
  'http://localhost:4000';

// EXPO_PUBLIC_* se inlinea en build; NEXT_PUBLIC_* se mantiene por compat con .env compartido.
export const API_URL =
  process.env.EXPO_PUBLIC_API_URL ??
  process.env.NEXT_PUBLIC_API_URL ??
  FALLBACK_URL;

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

interface RequestOptions {
  method?: string;
  body?: unknown;
  token?: string | null;
  signal?: AbortSignal;
}

async function request<T>(path: string, opts: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, token, signal } = opts;
  const res = await fetch(`${API_URL}${path}`, {
    method,
    signal,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    let message = `HTTP ${res.status}`;
    try {
      const data = (await res.json()) as { message?: string };
      if (data?.message) message = data.message;
    } catch {
      /* respuesta sin cuerpo JSON */
    }
    throw new ApiError(res.status, message);
  }

  // 204 No Content
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

/**
 * Forma del resultado de /search (espejo de SearchResultItem en la API).
 * Se declara aquí para no acoplar el cliente al backend de NestJS.
 */
export interface SitterResult {
  sitterId: string;
  firstName: string;
  avatarUrl: string | null;
  headline: string | null;
  hourlyRate: number; // céntimos
  trustScore: number;
  trustLevel: string;
  ratingAvg: number;
  ratingCount: number;
  badges: string[];
  distanceMeters: number;
  lat: number;
  lng: number;
  score: number;
}

export const api = {
  /** POST /search — acepta arrays de filtros cómodamente. */
  search(dto: SearchDto, opts: { token?: string | null; signal?: AbortSignal } = {}) {
    return request<SitterResult[]>('/search', {
      method: 'POST',
      body: dto,
      token: opts.token,
      signal: opts.signal,
    });
  },
};
