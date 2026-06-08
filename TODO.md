# TODO — Canguro

## Fase 1 · Investigación
- [x] Lanzar investigación multi-agente de competidores
- [x] Investigar legal España/Cataluña (certificado penal, contratación)
- [x] Investigar pagos (Stripe Connect / MangoPay / Adyen)
- [x] Investigar KYC / verificación de identidad
- [x] Investigar RGPD y protección de menores
- [ ] Consolidar `COMPETITOR_RESEARCH.md`
- [ ] Diseñar propuesta superior (síntesis)

## Fase 2 · Discovery
- [ ] Presentar entrevista de descubrimiento
- [ ] Recoger respuestas del fundador
- [ ] Cerrar las 6 decisiones-gate

## Fase 3 · PRD
- [ ] Redactar `PRODUCT_REQUIREMENTS.md`
- [ ] Definir alcance exacto del MVP
- [ ] Diseñar Trust Score + badges
- [ ] Diseñar algoritmo de matching
- [ ] Diseñar flujo de reservas

## Fase 4 · UX/UI
- [ ] Pantalla principal (mapa + lista)
- [ ] Perfil de canguro
- [ ] Flujo de solicitud (<1 min)

## Fase 5 · Arquitectura
- [ ] Stack frontend / backend / DB / auth / infra
- [ ] `ARCHITECTURE.md` + `DATABASE_SCHEMA.md`

## Fase 6 · Implementación
- [x] Monorepo (pnpm + turbo) + config raíz
- [x] `packages/database` — Prisma schema + migraciones PostGIS + seed
- [x] `packages/shared` — Trust Score + matching + pricing + geo + zod + tests
- [x] API core — main, prisma, config, auth (JWT+argon2)
- [x] API — sitters, search (geo+ranking), bookings (pricing+estados), trust
- [~] API — reviews, requests, verification, payments (Stripe), messaging (agentes)
- [~] Web Next.js — scaffold + landing + buscar(mapa) + perfil + reserva + auth + panel (agentes)
- [~] Móvil Expo — esqueleto (agente)
- [x] Infra — docker-compose, nginx, Dockerfiles, deploy.sh
- [ ] Integrar/compilar end-to-end y arrancar local
- [ ] Auditoría Aurelius del flujo de datos sensibles (antes de producción)
