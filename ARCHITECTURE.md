# ARCHITECTURE.md — Canguro

> **Fase 5 · Arquitectura.** Stack y decisiones técnicas justificadas.
> Última actualización: 2026-06-06.

---

## 1. Principios

1. **Monorepo** con backend compartido por web y móvil (decisión D4: "ambas a la vez"
   sin duplicar lógica de negocio).
2. **TypeScript end-to-end** (tipos compartidos entre API, web y móvil).
3. **Confianza y RGPD por diseño** (datos sensibles cifrados, minimización).
4. **Autohospedable** en la infra LyAi (Hetzner + Docker + nginx); evitar lock-in y
   costes recurrentes innecesarios (regla de costes TIER 1).

---

## 2. Stack elegido (con justificación)

| Capa | Elección | Alternativas evaluadas | Por qué |
|---|---|---|---|
| **Monorepo** | **pnpm workspaces + Turborepo** | Nx | Ligero, caché de builds, simple. |
| **Backend** | **NestJS** (Node/TS) | FastAPI (Python) | TS compartido con el front, modular, DI, ecosistema marketplace (Stripe, Socket.IO) maduro. |
| **ORM / BD** | **Prisma + PostgreSQL 16 + PostGIS** | TypeORM, Drizzle | Tipado, migraciones; PostGIS para geo-búsqueda (mapa = núcleo). |
| **Caché/colas/realtime** | **Redis 7** | — | Cache de búsqueda, rate-limit, colas (BullMQ), pub/sub de sockets. |
| **Frontend web** | **Next.js 14 (App Router)** + Tailwind + shadcn/ui + TanStack Query | Remix | SEO (captar familias), PWA, RSC, un solo código web. |
| **Mapa** | **MapLibre GL** + tiles MapTiler/Protomaps | Google Maps, Mapbox | Open-source, sin coste por carga, autohospedable. Google solo geocoding puntual (coste→autorización). |
| **Móvil** | **Expo (React Native)** | Flutter, nativo | Reutiliza TS/tipos; iOS+Android desde un código; OTA updates. |
| **Auth** | **JWT propio (access+refresh) + OAuth Google/Apple**, argon2 | Clerk, Supabase, Auth0 | Control total de datos sensibles (RGPD), sin coste por MAU, integrable con KYC propio. |
| **Realtime** | **Socket.IO** (NestJS Gateway) | WS puro | Reconexión, rooms, fallback. Chat + notificaciones. |
| **Pagos** | **Stripe Connect (Express)** | MangoPay, Adyen | Cero mínimos, KYC ES, payouts SEPA, PSD2/SCA, API-first (ver PRD §11). |
| **KYC identidad** | **Stripe Identity** (+ Didit para DNI/NIE) | Onfido, Veriff, eID | Sinergia con Stripe; Didit valida DNI contra Policía a 0,20$. Veriff plan B. |
| **Almacenamiento** | **MinIO** (S3-compatible, self-host) | S3, Cloudinary | Fotos de perfil/chat en Hetzner, sin coste cloud. URLs firmadas. |
| **i18n** | **next-intl** (web) / **i18next** (móvil) | — | Catalán + castellano día 1. |
| **Infra** | **Docker Compose + nginx** en Hetzner | k8s, Vercel/Railway | Reutiliza infra LyAi; `canguro.lyai.es`; Let's Encrypt. |
| **Observabilidad** | Pino (logs) + Sentry + Prometheus/Grafana | — | Errores y métricas. |
| **CI/CD** | GitHub Actions → build + deploy SSH a Hetzner | — | Repo `LyAi-labs/Canguro`. |

---

## 3. Estructura del monorepo

```
canguro/
├─ apps/
│  ├─ api/                # NestJS — backend (fuente de verdad de negocio)
│  ├─ web/                # Next.js 14 — web responsive (PWA)
│  └─ mobile/             # Expo (React Native) — iOS + Android
├─ packages/
│  ├─ database/           # Prisma schema, migraciones, seed, cliente
│  ├─ shared/             # tipos, DTOs (zod), constantes, lógica pura (trust score, matching)
│  └─ config/             # tsconfig, eslint, prettier compartidos
├─ infra/
│  ├─ docker/             # docker-compose, Dockerfiles, nginx
│  └─ scripts/            # deploy, backup
├─ docs/                  # (los .md de producto viven en la raíz)
├─ package.json           # workspaces
├─ pnpm-workspace.yaml
└─ turbo.json
```

> **Lógica pura compartida** (Trust Score, matching, geo-difuminado, validaciones zod)
> vive en `packages/shared` y la consumen API, web y móvil → una sola fuente de verdad.

---

## 4. Arquitectura backend (NestJS)

Módulos (bounded contexts):

- `auth` — registro/login, JWT, OAuth, OTP teléfono, verificación email.
- `users` — cuenta base, roles (familia/canguro).
- `sitters` — perfil de canguro, atributos, tarifa.
- `families` — perfil de familia, niños (datos minimizados).
- `availability` — calendario semanal + excepciones.
- `search` — geo-búsqueda (PostGIS bbox) + ranking (matching).
- `bookings` — solicitudes, Meet & Greet, estados, cancelaciones.
- `payments` — Stripe Connect: cuentas, intents, retención, payouts, comisión.
- `messaging` — chat (Socket.IO), filtro anti-contacto.
- `reviews` — reseñas double-blind + privadas estructuradas.
- `trust` — Trust Score (recalculo por eventos), badges, niveles.
- `verification` — KYC (Stripe Identity/Didit) + certificado penal (flujo + estado).
- `requests` — peticiones (Modo B) + matching de candidatos.
- `notifications` — push + email (colas BullMQ).
- `moderation` — denuncias, bloqueos, auditoría.

Transversal: `PrismaModule`, `RedisModule`, `ConfigModule`, guards (JWT, roles,
verificado), interceptores (logging, transform), filtros de excepción, rate-limiting.

---

## 5. Seguridad y RGPD (resumen técnico)
- Contraseñas con **argon2id**; JWT access corto + refresh rotativo (httpOnly cookie en web).
- **Cifrado en reposo** de campos sensibles (dirección exacta, resultado certificado):
  AES-256-GCM a nivel de aplicación, claves en secreto de entorno (no en repo).
- **Certificado penal:** se guarda **solo `status+fecha+vigencia`**, nunca el PDF en BD
  general (ver PRD §12.1). Base legal: obligación legal LOPIVI.
- **Geo-difuminado:** ubicación exacta cifrada; expuesta solo como centroide de rejilla
  ~300–500 m hasta reserva confirmada.
- Rate-limiting, validación zod en todos los inputs, CORS estricto, Helmet, auditoría de
  accesos a datos sensibles. **DPO + DPIA** antes de producción.
- **Aurelius** audita el flujo de datos sensibles antes de deploy (regla LyAi).

---

## 6. Despliegue
- **Hetzner 178.63.165.87**, Docker Compose: `postgres(+postgis)`, `redis`, `minio`,
  `api`, `web`, `nginx`.
- **nginx** reverse proxy → `canguro.lyai.es` (web) y `api.canguro.lyai.es` (API),
  TLS Let's Encrypt. Integración con `nginx-master.conf` de LyAi (skill `/nginx`).
- DNS: `A canguro → 178.63.165.87` (TTL 300, zona lyai.es) — ya provisto por Ignacio.
- Secretos vía `.env` **fuera de git** (regla seguridad TIER 1).

---

## 7. Decisiones abiertas / a validar
- Tiles de mapa: MapTiler (free tier) vs Protomaps autohospedado (decidir al integrar mapa).
- Stripe Identity disponibilidad ES (confirmar; plan B Veriff).
- Marca comercial definitiva y dominio público final.
