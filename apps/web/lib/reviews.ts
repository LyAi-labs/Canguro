/**
 * Cliente ligero de reseñas (GET /reviews/sitter/:id).
 * Reutiliza API_BASE del cliente principal (lib/api) sin modificar el scaffold.
 * Si el endpoint aún no existe en el API, getSitterReviews devuelve [] de forma
 * silenciosa para que el perfil muestre el estado vacío (placeholder).
 */
import { API_BASE } from './api';

/** Reseña pública de una familia hacia un canguro. */
export interface SitterReview {
  id: string;
  rating: number; // 1–5
  comment: string | null;
  createdAt: string; // ISO
  author: {
    firstName: string;
    avatarUrl: string | null;
  };
}

/** Reseñas de un canguro. Tolerante a fallos: nunca lanza. */
export async function getSitterReviews(
  id: string,
  signal?: AbortSignal,
): Promise<SitterReview[]> {
  try {
    const res = await fetch(
      `${API_BASE}/reviews/sitter/${encodeURIComponent(id)}`,
      { headers: { Accept: 'application/json' }, signal },
    );
    if (!res.ok) return [];
    const text = await res.text();
    if (!text) return [];
    const data = JSON.parse(text);
    return Array.isArray(data) ? (data as SitterReview[]) : [];
  } catch {
    // Endpoint inexistente, red caída o abortado: degradamos al estado vacío.
    return [];
  }
}
