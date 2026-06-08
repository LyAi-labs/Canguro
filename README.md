# 🧸 Canguro

> Marketplace de canguros **de confianza** para Cataluña. Verificación real
> (certificado de delitos sexuales obligatorio + KYC), pago in-app con retención,
> reservas con mapa y reputación medible. Modelo tipo **Rover**, adaptado al cuidado
> infantil y al marco legal español.

Producción: **https://canguro.lyai.es** · Repo: `LyAi-labs/Canguro`

## 📚 Documentación

| Documento | Contenido |
|---|---|
| [PROJECT_MASTER_PLAN.md](./PROJECT_MASTER_PLAN.md) | Estado global + log de decisiones |
| [COMPETITOR_RESEARCH.md](./COMPETITOR_RESEARCH.md) | Investigación de mercado (Fase 1) |
| [PRODUCT_REQUIREMENTS.md](./PRODUCT_REQUIREMENTS.md) | PRD + MVP + Trust Score + matching |
| [ARCHITECTURE.md](./ARCHITECTURE.md) | Stack y arquitectura |
| [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md) | Modelo de datos |
| [DISCOVERY_INTERVIEW.md](./DISCOVERY_INTERVIEW.md) | Entrevista de descubrimiento |
| [TODO.md](./TODO.md) | Backlog |

## 🏗️ Stack

- **Monorepo:** pnpm + Turborepo · **Lenguaje:** TypeScript end-to-end
- **Backend:** NestJS + Prisma + PostgreSQL/PostGIS + Redis
- **Web:** Next.js 14 (App Router) + Tailwind + MapLibre GL
- **Móvil:** Expo (React Native)
- **Pagos:** Stripe Connect · **KYC:** Stripe Identity + Didit
- **Infra:** Docker + nginx en Hetzner LyAi

## 📁 Estructura

```
apps/      api (NestJS) · web (Next.js) · mobile (Expo)
packages/  database (Prisma) · shared (lógica pura) · config
infra/     docker · scripts
```

## 🚀 Arranque local

```bash
# 1. Requisitos: Node ≥20, pnpm 9, Docker
cp .env.example .env            # rellena secretos

# 2. Infra (postgres + redis + minio)
pnpm docker:up

# 3. Dependencias
pnpm install

# 4. Base de datos
pnpm db:generate && pnpm db:migrate && pnpm db:seed

# 5. Desarrollo (api + web en paralelo)
pnpm dev
# web → http://localhost:3000 · api → http://localhost:4000
```

## 🔒 Seguridad y RGPD

Proyecto sujeto a las reglas LyAi (TIER 1): nunca commitear `.env`/secretos; costes
≥0,10€ requieren autorización; el flujo de datos sensibles (certificado penal, KYC,
datos de menores) debe ser auditado por **Aurelius** antes de producción. Ver
[ARCHITECTURE.md §5](./ARCHITECTURE.md) y [PRD §13](./PRODUCT_REQUIREMENTS.md).
