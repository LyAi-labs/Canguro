# PROJECT MASTER PLAN — Canguro (marketplace de canguros · Cataluña)

> Documento vivo. Fuente de verdad del estado del proyecto.
> Última actualización: 2026-06-08

## Visión

Marketplace moderno y de confianza que conecta **familias** que necesitan un canguro con **canguros** que ofrecen sus servicios. Ámbito inicial: **Cataluña (España)**. Diseñado para escalar después al resto de España.

Nivel de calidad objetivo: Airbnb / Uber / Rover / Wallapop.

## Estado de fases

| Fase | Descripción | Estado |
|------|-------------|--------|
| 1 | Investigación de mercado (competidores + legal/pagos ES) | ✅ `COMPETITOR_RESEARCH.md` |
| 2 | Product Discovery (entrevista al fundador) | ✅ 11 gates cerrados |
| 3 | PRD — definición de producto + MVP | ✅ `PRODUCT_REQUIREMENTS.md` |
| 4 | UX/UI | 🔄 Pantallas en construcción (web) |
| 5 | Arquitectura técnica | ✅ `ARCHITECTURE.md` + `DATABASE_SCHEMA.md` |
| 6 | Implementación | 🔄 Monorepo en construcción (multi-agente) |

Leyenda: ✅ hecho · 🔄 en curso · ⏳ pendiente · ⛔ bloqueado

## Regla de oro del proyecto

**No se programa nada hasta aprobación explícita del fundador (Ignacio).**
Cada decisión estratégica: explicar → alternativas → recomendación → esperar OK.

## Documentos del proyecto

- `PROJECT_MASTER_PLAN.md` — este documento (estado global)
- `COMPETITOR_RESEARCH.md` — informe comparativo (Fase 1) · ⏳
- `DISCOVERY_INTERVIEW.md` — entrevista de descubrimiento + respuestas · 🔄
- `PRODUCT_REQUIREMENTS.md` — PRD · ⏳
- `DATABASE_SCHEMA.md` — esquema de datos · ⏳
- `ARCHITECTURE.md` — stack y arquitectura · ⏳
- `TODO.md` — backlog operativo

### Inteligencia de mercado (informes estratégicos · publicados en /informes)

- `INFORME_ESTRATEGICO_MERCADO.md` — análisis de competencia + DAFO + buyer persona + go-to-market + KPIs · ✅
- `ANEXO_1_VALIDACION_DATOS.md` — matriz de validación de cifras con fuentes primarias (INE/Idescat/Eurostat/BOE) · ✅
- `ANEXO_2_BARRIOS_Y_AMPAS.md` — scoring de barrios diana + plantilla LOI + guion de captación AMPAs · ✅
- `ANEXO_3_UNIT_ECONOMICS.md` — unit economics (3 escenarios) + sensibilidad + TAM/SAM/SOM + cohortes 18m + pitch · ✅

> Publicados en la web en **`/informes`** (sección con acceso restringido — Basic Auth `flany/flany`,
> sobreescribible por entorno `INFORMES_USER`/`INFORMES_PASS`). Lectura online + descarga PDF/Markdown.
> Render generado desde los `.md` con `infra/scripts/build-informes.sh` (fuente de verdad = los `.md`).
> ⚠️ La credencial es una puerta blanda para contenido de marketing; NO es seguridad real (repo público).

## Decisiones pendientes (gates)

1. Modelo de negocio y comisión
2. Estatus legal de los canguros (empleada de hogar vs autónomo vs solo conexión)
3. Pagos dentro o fuera de plataforma
4. Exigencia de Certificado de Delitos de Naturaleza Sexual
5. Granularidad geográfica del mapa (privacidad)
6. Recurrente vs puntual como caso de uso principal

## Log de decisiones

| # | Fecha | Decisión | Valor elegido |
|---|-------|----------|---------------|
| D1 | 2026-06-06 | Modelo de monetización | **Comisión por reserva** (% sobre cada servicio in-app) |
| D2 | 2026-06-06 | Flujo de pago | **In-app con retención/escrow** (Stripe Connect o MangoPay) |
| D3 | 2026-06-06 | Estatus legal de canguros | **Particulares — solo conectamos** (intermediario tecnológico, no empleador) |
| D4 | 2026-06-06 | Plataforma del MVP | **Web + app nativa a la vez** → arquitectura monorepo con backend compartido para minimizar coste |

> Modelo resultante = patrón **Rover**: intermediario tecnológico + pago y comisión por plataforma + cuidadores independientes. Coherente.

| D5 | 2026-06-06 | Caso de uso principal | **Ambos (puntual + recurrente)**, búsqueda central en **mapa** |
| D6 | 2026-06-06 | Cobertura inicial | **Toda Cataluña** desde el día 1 (captación concentrada por zonas + lista de espera por municipio para evitar mapas vacíos) |
| D7 | 2026-06-06 | Estructura de comisión | **Doble**: ~15% al canguro + ~7% fee de servicio a la familia (estilo Rover/Airbnb, % configurable) |

| D8 | 2026-06-06 | Certificado de Delitos Sexuales | **Obligatorio para todos** los canguros antes de poder ofrecer servicios (gate de seguridad + diferenciador) |
| D9 | 2026-06-06 | Privacidad del mapa | **Zona aproximada** (radio difuminado); dirección exacta solo tras confirmar reserva |
| D10 | 2026-06-06 | Sistema de reputación | **Trust Score 0-1000 + estrellas + badges** (estrellas visibles por servicio; Trust Score pondera verificaciones/antigüedad/servicios y ordena búsqueda) |
| D11 | 2026-06-06 | Seguro de responsabilidad civil | **Sí, post-MVP** (producto diseñado para soportarlo; se activa tras validar demanda) |

> **11 decisiones-gate cerradas.** Modelo consolidado tipo Rover, con seguridad reforzada (certificado penal obligatorio) como seña de identidad para el sector infantil.

### Aún por concretar (no bloquean el PRD; defaults razonables aplicados)
- Edades cubiertas (incl. bebés) · idiomas (cat/es) · chat in-app obligatorio · marca/dominio · plazo MVP · infraestructura (Hetzner vs cloud)
