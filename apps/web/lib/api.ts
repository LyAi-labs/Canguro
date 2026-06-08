/**
 * Cliente HTTP tipado de Canguro.
 * - Base configurable vía NEXT_PUBLIC_API_URL (por defecto API local en :4000).
 * - Gestiona el token JWT en localStorage ('canguro_token') y lo envía como
 *   cabecera Authorization: Bearer.
 * - Los shapes de respuesta casan con los DTOs del API NestJS (apps/api).
 */
import type {
  CreateBookingDto,
  LoginDto,
  RegisterDto,
  SearchDto,
} from '@canguro/shared';

export const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api';

const TOKEN_KEY = 'canguro_token';

// ─── Gestión del token (solo en navegador) ───

export function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string | null): void {
  if (typeof window === 'undefined') return;
  if (token) window.localStorage.setItem(TOKEN_KEY, token);
  else window.localStorage.removeItem(TOKEN_KEY);
}

// ─── Tipos de respuesta (espejo del API) ───

/** Ítem de resultado del endpoint POST /search. */
export interface SitterSearchResult {
  sitterId: string;
  firstName: string;
  avatarUrl: string | null;
  headline: string | null;
  hourlyRate: number; // céntimos de euro
  trustScore: number;
  trustLevel: string;
  ratingAvg: number;
  ratingCount: number;
  badges: string[];
  distanceMeters: number;
  lat: number; // ubicación aproximada (difuminada)
  lng: number;
  score: number;
}

/** Perfil público devuelto por GET /sitters/:id. */
export interface SitterProfile {
  id: string;
  firstName: string;
  avatarUrl: string | null;
  headline: string | null;
  bio: string | null;
  hourlyRate: number;
  experienceYears: number;
  ageGroups: number[];
  languages: string[];
  education: string | null;
  hasFirstAid: boolean;
  attributes: string[];
  city: string | null;
  neighborhood: string | null;
  trustScore: number;
  trustLevel: string;
  ratingAvg: number;
  ratingCount: number;
  completedBookings: number;
  badges: string[];
  criminalRecordValid: boolean;
  availability: AvailabilitySlot[];
}

export interface AvailabilitySlot {
  weekday: number;
  startMin: number;
  endMin: number;
  recurring: boolean;
  date?: string | null;
  available: boolean;
}

/** Usuario autenticado (GET /auth/me). */
export interface CurrentUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  roles: string[];
  locale: string;
  avatarUrl: string | null;
  emailVerified: boolean;
  phoneVerified: boolean;
  sitterProfile: {
    id: string;
    status: string;
    trustScore: number;
    trustLevel: string;
  } | null;
  familyProfile: { id: string } | null;
}

/** Respuesta de register/login. */
export interface AuthResult {
  accessToken: string;
  refreshToken: string;
  user: { id: string; email: string; roles: string[] };
}

export interface Booking {
  id: string;
  status: string;
  startAt: string;
  endAt: string;
  childrenCount: number;
  [key: string]: unknown;
}

// ─── Error de API tipado ───

export class ApiError extends Error {
  status: number;
  body: unknown;
  constructor(status: number, message: string, body: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.body = body;
  }
}

// ─── fetch genérico con auth y manejo de errores ───

interface RequestOptions {
  method?: string;
  body?: unknown;
  auth?: boolean; // adjuntar Authorization Bearer
  signal?: AbortSignal;
}

async function request<T>(path: string, opts: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, auth = false, signal } = opts;

  const headers: Record<string, string> = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (auth) {
    const token = getToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    signal,
  });

  // 204 No Content u otros sin cuerpo.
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

  return data as T;
}

// ─── Endpoints ───

/** Busca canguros cercanos (POST /search). */
export function searchSitters(
  body: Partial<SearchDto> & Pick<SearchDto, 'lat' | 'lng'>,
  signal?: AbortSignal,
): Promise<SitterSearchResult[]> {
  return request<SitterSearchResult[]>('/search', {
    method: 'POST',
    body,
    signal,
  });
}

/** Perfil público de un canguro (GET /sitters/:id). */
export function getSitter(id: string, signal?: AbortSignal): Promise<SitterProfile> {
  return request<SitterProfile>(`/sitters/${encodeURIComponent(id)}`, { signal });
}

/** Alta de cuenta (POST /auth/register). */
export function register(body: RegisterDto): Promise<AuthResult> {
  return request<AuthResult>('/auth/register', { method: 'POST', body });
}

/** Inicio de sesión (POST /auth/login). */
export function login(body: LoginDto): Promise<AuthResult> {
  return request<AuthResult>('/auth/login', { method: 'POST', body });
}

/** Usuario autenticado actual (GET /auth/me). */
export function me(signal?: AbortSignal): Promise<CurrentUser> {
  return request<CurrentUser>('/auth/me', { auth: true, signal });
}

/** Crea una reserva (POST /bookings). */
export function createBooking(body: CreateBookingDto): Promise<Booking> {
  return request<Booking>('/bookings', { method: 'POST', body, auth: true });
}

/** Reservas del usuario autenticado (GET /bookings/mine). */
export function listBookings(signal?: AbortSignal): Promise<Booking[]> {
  return request<Booking[]>('/bookings/mine', { auth: true, signal });
}

export const api = {
  searchSitters,
  getSitter,
  register,
  login,
  me,
  createBooking,
  listBookings,
  getToken,
  setToken,
};
