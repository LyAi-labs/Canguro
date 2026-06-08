# @canguro/web

Frontend de **Canguro** — marketplace de canguros de confianza en Cataluña.

**Stack:** Next.js 14 (App Router) · TypeScript · TailwindCSS · maplibre-gl.
Mobile-first, accesible y con la identidad de marca (coral / teal / crema, Inter).

## Desarrollo

Desde la raíz del monorepo (pnpm + turbo):

```bash
pnpm install
pnpm --filter @canguro/web dev      # http://localhost:3000
```

Requiere el API en marcha (apps/api, por defecto `:4000`).

## Variables de entorno

Copia `.env.local.example` a `.env.local`:

| Variable | Por defecto | Descripción |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | `http://localhost:4000/api` | Base del API NestJS (con prefijo `/api`). |
| `NEXT_PUBLIC_MAP_STYLE_URL` | demotiles MapLibre | Estilo del mapa. |
| `NEXT_PUBLIC_MAPTILER_KEY` | — | Clave MapTiler (producción). |

## Estructura

```
app/
  layout.tsx     Layout raíz: Inter, header (logo + nav), footer de confianza, AuthProvider
  page.tsx       Landing
  globals.css    Tailwind + variables de la paleta
lib/
  api.ts         Cliente fetch tipado (token en localStorage 'canguro_token', Bearer)
  auth.tsx       Contexto de sesión: useAuth(user, login, register, logout)
components/ui/
  Button.tsx     Botón de marca (variantes/estados)
  Badge.tsx      Etiquetas + badges de verificación (espejo de BADGE_CODES)
  TrustBadge.tsx Nivel de confianza con color por trustLevel
  Stars.tsx      Estrellas + conteo de reseñas
  SitterCard.tsx Tarjeta de canguro (consume POST /search)
```

## Lógica compartida

Tipos y utilidades de negocio (precios, trust score, validaciones) viven en
`@canguro/shared` (workspace). La web usa, entre otros, `formatEuros`,
`trustLevel`/`trustLevelLabel` y los DTOs zod. `next.config.js` transpila el
paquete (`transpilePackages`).

## Contratos del API

- `POST /search` → `SitterSearchResult[]` (sitterId, firstName, avatarUrl,
  headline, hourlyRate, trustScore, trustLevel, ratingAvg, ratingCount, badges,
  distanceMeters, lat, lng, score).
- `GET /sitters/:id` → `SitterProfile`.
- `POST /auth/register` · `POST /auth/login` → `{ accessToken, refreshToken, user }`.
- `GET /auth/me` → usuario actual (requiere Bearer).
- `POST /bookings` · `GET /bookings/mine` (requieren Bearer).

## Scripts

| Script | Acción |
|---|---|
| `dev` | Servidor de desarrollo (`:3000`). |
| `build` | Build de producción. |
| `start` | Sirve el build. |
| `lint` | ESLint (next/core-web-vitals). |
| `typecheck` | `tsc --noEmit`. |
