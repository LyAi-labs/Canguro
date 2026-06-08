# COMPETITOR_RESEARCH.md — Canguro

> **Fase 1 · Investigación de mercado.** Elaborado a partir de una investigación
> multi-agente (16 agentes, 243 búsquedas web, junio 2026). Cada afirmación está
> respaldada por fuentes citadas al final de cada bloque.
> Ámbito: marketplace de canguros para Cataluña (España).

---

## 0. Resumen ejecutivo

El mercado de canguros online en España **ya existe y está monetizado**, pero **no
está bien servido**. Los líderes (Sitly, Babysits, Yoopies) comparten tres defectos
estructurales que son nuestra oportunidad:

1. **Verificación débil o de pago.** Ninguno exige por defecto el **Certificado de
   Delitos de Naturaleza Sexual** (obligatorio por ley en España, Ley 26/2015 /
   LOPIVI). Sitly y Yoopies trasladan el *vetting* al usuario; Care.com lo vende como
   *add-on* (y acabó con demandas millonarias y reputación 2.3/5 por ello).
2. **Sin capa transaccional.** Sitly, Yoopies y Sittercity **no procesan el pago del
   servicio**: el dinero se paga offline. Pierden comisión, trazabilidad, retención y
   garantías. Cobran por *contactar*, no por *valor entregado* → queja nº1: "pago y
   nadie responde".
3. **Modelo de cobro hostil.** El *paywall* "paga para enviar el primer mensaje"
   (Sitly) y las suscripciones caras previas al valor (Care.com ~$35/mes, UrbanSitter)
   con renovaciones opacas generan las peores reseñas del sector.

**Tesis de Canguro:** ser el **Rover de los canguros en Cataluña** — intermediario
tecnológico con **confianza verificada de serie** (certificado penal obligatorio +
KYC), **pago in-app con retención y comisión**, y **reservas reales con calendario**,
en **catalán y castellano** y con cumplimiento legal local. Cobramos por valor
entregado (comisión sobre reserva completada), no por acceso.

---

## 1. Tabla comparativa maestra

| Plataforma | Tipo | Modelo de ingresos | Pago del servicio | Verificación | Reservas | Reputación ext. |
|---|---|---|---|---|---|---|
| **Care.com** | Directo (EEUU) | Suscripción familia $12.95–38.95/mes | ❌ Offline | ⚠️ Background check **de pago/opcional** | ❌ No | 🔴 Trustpilot 2.3 / BBB 1.61 |
| **Sitly** | Directo (ES/EU) | Suscripción **ambos lados** (fam. 14.95€, canguro 8.95€) | ❌ Offline | ❌ **Ninguna** (se declara "plataforma") | ❌ No | 🟡 Trustpilot 3.7 (ES) |
| **Yoopies** | Directo (FR/ES) | Freemium: verificación 4€ + Premium canguro | ⚠️ Pago online, **sin nómina/SS en ES** | ⚠️ Opcional de pago | ⚠️ Básica | 🔴 Trustpilot 1.9 (ES) |
| **Babysits** | Directo (global) | Suscripción familia ~10.99€/mes + comisión | ✅ Pago integrado | ⚠️ ID obligatoria, antecedentes **opcionales** | ⚠️ Bookings | 🟡 Mixta |
| **Sittercity** | Directo (EEUU) | Suscripción familia ~$35/mes + checks | ❌ Offline | ✅ Checkr (3 niveles) **de pago/opcional** | ❌ No | 🟡 4.2 / BBB D- |
| **UrbanSitter** | Directo (EEUU) | Suscripción familia + cuota canguro | ✅ In-app (canguro 100%) | ✅ Checkr **obligatorio anual** | ✅ Calendario | 🟡 Quejas billing |
| **Rover** ⭐ | Referencia (mascotas) | **Comisión 2 lados** (~20% + 11%) | ✅ **In-app con retención** | ✅ Background check + badge | ✅ Meet&Greet + booking | 🟢 Buena |
| **TaskRabbit** | Referencia (tareas) | Comisión ~15% + fee cliente ~7.5% | ✅ In-app (Stripe) | ✅ ID + check (de pago) | ✅ Invitaciones | 🟡 Opaco en fees |
| **Airbnb** ⭐ | Referencia (P2P) | Comisión por transacción | ✅ Retención hasta check-in | ✅ Identidad por capas + AirCover | ✅ Booking | 🟢 Líder en confianza |
| **Wallapop** | Referencia (C2C ES) | Freemium + Wallapop Protect 10% | ✅ Escrow + envío | ⚠️ Escalonada (SMS→DNI al cobrar) | n/a | 🟢 Líder C2C España |
| **Nannybag** | Referencia (consigna) | Comisión 50/50 | ✅ In-app | ⚠️ Vaga | ✅ Instantánea | 🟢 Trustpilot 4.5 |

⭐ = referencias de diseño prioritarias para Canguro.
*Nannybag NO es competidor de canguros (es consigna de equipaje); se incluye solo como patrón de marketplace con mapa central y reserva instantánea.*

---

## 2. Análisis por competidor directo

### 2.1 Care.com — el caso de "cómo NO hacer seguridad"
- **Qué hace bien:** escala líder (374k familias de pago en 2019, >1.5M matches), ingresos diversificados (suscripción + B2B *Care for Business* + publicidad), IPO 2014 y exit ~500M$ a IAC.
- **Qué hace mal:** externaliza la verificación a las familias; vende *background checks* como extra de pago; dejó perfiles de agresores activos semanas tras denuncias (investigación WSJ 2019). Acuerdos de **1M$ (California)** y **8.5M$ (FTC)**. Reputación hundida (Trustpilot 2.3, BBB 1.61).
- **Para Canguro:** ⛔ **evitar** vender seguridad como *upsell*; ✅ **verificación incluida y por defecto** como producto, no add-on.

### 2.2 Sitly — el competidor de referencia en España
- **Qué hace bien:** freemium de doble lado bien probado; *free tier* generoso (navegar, favoritos, **recibir** mensajes gratis); *paywall* en el punto de máxima intención (pagar solo para **enviar** el primer mensaje); búsqueda por zona; privacidad por defecto (no expone dirección/email).
- **Qué hace mal:** *paywall* opaco (no se avisa en el onboarding → sensación de cebo); **cancelación difícil y cobros tras la baja** (queja nº1); sospecha de **perfiles falsos/inactivos**; "pago Premium y **nadie contesta**" (problema de liquidez); **cero verificación de antecedentes**; **no gestiona pagos** del servicio.
- **Para Canguro:** ✅ transparencia de precio desde el paso 1; ✅ verificación real; ✅ garantizar **liquidez por zona** antes de cobrar; ✅ capa transaccional (reservas + pago); ✅ cancelación en 1 clic.

### 2.3 Yoopies — el que resuelve lo legal… pero solo en Francia
- **Qué hace bien:** en **Francia** automatiza toda la gestión laboral (contrato, nómina, declaración CESU/Pajemploi/URSSAF, crédito fiscal 50%) y tiene partnerships **B2G** (Ministère des Armées/IGESA, 270k usuarios gratis). Multiservicio, multipaís.
- **Qué hace mal:** en **España NO replica** ese motor fiscal-laboral (no gestiona alta en SS ni nómina); reputación floja (Trustpilot 1.9); verificación como *upsell*; el modelo de "solo contacto sin comisión" invita a la **desintermediación**.
- **Para Canguro:** 🎯 el **hueco accionable** es justo lo que Yoopies deja sin cubrir en España; a futuro, herramientas de cumplimiento legal local como diferenciador. B2G (Generalitat/ayuntamientos) como canal.

### 2.4 Babysits — el más cercano a nuestro modelo transaccional
- **Qué hace bien:** canguro gratis, **pago integrado**, ID obligatoria, reviews.
- **Qué hace mal:** se paga sin garantía de match; antecedentes opcionales; soporte lento; reembolso rígido (14 días).
- **Para Canguro:** ✅ cobrar **valor demostrado**, no acceso; ✅ antecedentes obligatorios; ✅ catalán + castellano.

### 2.5 Sittercity — veterano sin capa transaccional
- **Qué hace bien:** verificación seria y **transparente vía Checkr** (3 niveles, badge con caducidad 90 días); **honestidad** sobre los límites del screening; gratis para cuidadores.
- **Qué hace mal:** **todo offline** (pagos y reservas); suscripción cara previa al valor; checks de pago/opcionales; BBB D-.
- **Para Canguro:** ✅ cerrar el *loop* transaccional que ellos dejan abierto; ✅ verificación obligatoria de serie.

### 2.6 UrbanSitter — confianza por conexiones sociales
- **Qué hace bien:** **prueba social por conexiones reales** (canguros que ya cuidaron a hijos de tus amigos/AMPA/grupos); **background check obligatorio anual** (Checkr); **booking en tiempo real + pago in-app** (canguro cobra 100%); **reseñas bidireccionales**.
- **Qué hace mal:** muro de pago de la familia antes de contactar; cobros recurrentes opacos; soporte deficiente; **problema de liquidez/densidad** (<10 cuidadores en zonas poco densas); Facebook Connect obsoleto.
- **Para Canguro:** ✅ replicar la **capa de confianza por conexiones locales** (AMPAs, grupos de WhatsApp de barrio/colegio); ✅ **densificar barrio a barrio** antes de expandir; ✅ booking + reseñas bidireccionales.

---

## 3. Referencias de diseño (qué copiar)

### 3.1 Rover ⭐ — el patrón maestro para Canguro
Analogía directa: confiar un ser querido a un desconocido. Cinco pilares **a copiar casi tal cual**:
1. **Verificación en capas con badges visibles** en el perfil.
2. **Meet & Greet previo gratuito y sin compromiso** antes de la primera reserva → ritual de confianza clave (lo haremos **obligatorio y siempre gratuito**, corrigiendo la inconsistencia de Rover).
3. **Respaldo en caso de incidente** comunicado con cifras concretas (Rover: 25k$ vet / 100k$ terceros). ⚠️ Corregir su error: el "Rover Guarantee" **no es un seguro real** (es reembolso de último recurso con franquicia 250$) y genera quejas → nosotros ofreceremos un **seguro de RC real** (post-MVP) y lo comunicaremos con transparencia.
4. **Reseñas verificadas** (solo quien pagó una reserva real puede reseñar).
5. **Comisión a dos lados** (~20% canguro + 11% familia) con **pago retenido** hasta confirmar y **propinas íntegras (0% comisión)**.

### 3.2 Airbnb ⭐ — gramática de la confianza P2P
- **Reseñas bidireccionales *double-blind*** (ventana 14 días, ocultas hasta que ambos envían) → anula represalias.
- **Verificación de identidad por capas** (match de datos → ID gobierno + selfie con *face-match*), **ID nunca compartido** con la otra parte, **insignia visible con fecha**.
- **Mapa con pins de precio** en óvalos y jerarquía de dos niveles.
- **AirCover:** empaquetar verificación + screening + seguro bajo **una marca propia** ("CanguroCover") presentada como red de seguridad automática y gratuita.
- **Badge aspiracional tipo Superhost** por métricas objetivas ("Súper Canguro").
- ⚠️ **Lección crítica:** la reciprocidad **infla las notas** (75% de 5★ en Airbnb vs 31% en TripAdvisor) y oculta lo negativo. En cuidado infantil un mal actor es un riesgo real → **reseñas privadas estructuradas + prompts neutrales** (puntualidad, seguridad, comunicación) y entender que **verificar identidad ≠ verificar aptitud**.

### 3.3 TaskRabbit — mecánica de servicios on-demand
- **Pricing guidance dinámico** (precio orientativo por zona/categoría) → adaptable a "precio orientativo por comarca/barrio, edad y franja horaria".
- **Matching algorítmico** con lista ordenada + niveles (Elite).
- ⚠️ **Evitar:** Performance Score que **penaliza rechazar** (peligroso en cuidado de menores: un canguro debe poder decir que no); ranking solo por volumen (penaliza a estudiantes part-time, que son el grueso de la oferta); ocultar fees.

### 3.4 Wallapop — patrones C2C que funcionan en España
- **Geolocalización por radio** (sin dirección exacta).
- **Chat in-app** tipo WhatsApp para negociar antes de contratar.
- **Reputación bidireccional** pública tras la transacción.
- **Verificación escalonada** (SMS/teléfono al registro → DNI **solo cuando hay dinero**).
- **Escrow** (Wallapop Protect): dinero retenido hasta confirmación, equipo anti-fraude con IA.

---

## 4. Propuesta superior — cómo gana Canguro

| Defecto del mercado | Nuestra respuesta |
|---|---|
| Verificación débil/de pago | **Certificado de Delitos Sexuales OBLIGATORIO** + KYC (DNI+selfie) **de serie y gratis**. Badge visible. |
| Pago offline, sin garantías | **Pago in-app con retención (Stripe Connect)**; se libera al canguro tras el servicio. |
| Cobran por acceso ("paga para escribir") | **Comisión solo sobre reserva completada** (valor entregado). Contactar es gratis. |
| Cancelación opaca, cobros tras baja | **Cancelación en 1 clic**, política clara, reembolsos automáticos. |
| Perfiles fantasma, "nadie responde" | **Liquidez por zona visible** + badge "activo / última conexión" + purga de inactivos. |
| Reseñas infladas/falsas | **Reseñas verificadas** (solo tras reserva pagada) + **double-blind** + privadas estructuradas. |
| Miedo a la primera reserva | **Meet & Greet obligatorio y gratuito** antes de reservar (estilo Rover). |
| Genérico paneuropeo | **Foco Cataluña: catalán + castellano**, cumplimiento local, integración con ayudas (Plan Corresponsables, Generalitat). |
| Sin seguro real | **CanguroCover**: seguro de RC real (post-MVP) comunicado con transparencia. |

**Posicionamiento:** *"El canguro de confianza, verificado de verdad y a un toque — en toda Cataluña."*

---

## 5. Datos de mercado relevantes (resumen; detalle en PRD)
- **Universo:** ~0,9–1,0M de hogares con hijos menores en Cataluña (Idescat).
- **Tarifa media canguro:** 9,69€/h España; **Barcelona 10,40€/h** (la más alta entre grandes ciudades) — *Babysits 2026*.
- **Coste de crianza:** Cataluña es la CCAA **más cara** (938€/mes/hijo) → mayor disposición a pagar y mejor LTV.
- **Estacionalidad fuerte** (pico verano): diseñar oferta estival + "tardes de cole".
- **Riesgo demográfico:** base de niños en descenso (-10% proyectado a 2034) → crecer por cuota y escalar pronto a España.
- **Ayudas públicas** (Plan Corresponsables, Plan Interdepartamental de Famílies 2024-2028 de la Generalitat) como palanca de demanda y canal B2G.

---

## 6. Fuentes
Las fuentes completas (URLs) de cada competidor y bloque de mercado están registradas
en el output de la investigación multi-agente. Principales:
Care.com (Wikipedia, WSJ/Daily Beast, IAC, FTC settlement) · Sitly (sitly.es, Trustpilot ES) ·
Yoopies (yoopies.es, IGESA, Trustpilot ES) · Babysits (babysits.com/trust, /pricing) ·
Sittercity (sittercity.com, Checkr) · UrbanSitter (Wikipedia, support.urbansitter.com, BBB) ·
Rover (rover.com/rover-guarantee, /background-checks, fees) · TaskRabbit (support.taskrabbit.com) ·
Airbnb (airbnb.com/help 1237/3733/829/937, AirCover, identity verification) · Wallapop (Wallapop Protect) ·
Mercado: Idescat, Save the Children 2024, Babysits tarifas 2026, INE EPF 2024.
