# PRODUCT_REQUIREMENTS.md — Canguro (PRD)

> **Fase 3 · Definición de producto.** Documento vivo.
> Basado en las 11 decisiones-gate cerradas + investigación Fase 1.
> Última actualización: 2026-06-06.

---

## 1. Problema

Las familias de Cataluña necesitan un canguro **de confianza** de forma rápida, y hoy
las opciones son malas: grupos de WhatsApp/boca a boca (sin garantías), o plataformas
(Sitly, Yoopies…) que **no verifican antecedentes**, **no procesan el pago** y **cobran
por contactar** sin garantizar resultado. Los canguros, por su parte, no tienen una
forma profesional de conseguir trabajo recurrente, cobrar con seguridad y construir
reputación portable.

**Canguro** resuelve ambos lados: confianza verificada de verdad (certificado penal +
KYC), pago seguro in-app con retención, reservas reales y reputación medible — en
catalán y castellano, para toda Cataluña.

---

## 2. Usuarios y propuesta de valor

### 2.1 Familia (demanda)
- **Necesita:** encontrar un canguro fiable cerca, ya (puntual) o fijo (recurrente),
  sin miedo y sin fricción de pago.
- **Valor:** canguros con **certificado de delitos sexuales verificado** + identidad,
  **Meet & Greet gratuito** antes de reservar, **pago protegido** (se libera tras el
  servicio), reseñas reales, soporte humano.

### 2.2 Canguro (oferta)
- **Necesita:** conseguir trabajo, cobrar seguro, construir reputación.
- **Valor:** alta gratuita, **cobro garantizado** (retención + payout), **propinas
  íntegras (0% comisión)**, badges y Trust Score que dan visibilidad, **cero coste por
  aparecer** (cobramos solo si hay reserva completada).

---

## 3. Modelo de negocio (decidido)

- **Comisión por reserva completada** (D1) — patrón Rover:
  - **~15% al canguro** + **~7% fee de servicio a la familia** (D7, configurable por entorno).
  - **Propinas: 0% comisión.**
  - **Contactar y Meet & Greet: gratis.** Solo se cobra sobre la reserva confirmada.
- **Pago in-app con retención/escrow** (D2): Stripe Connect; fondos retenidos y
  liberados al canguro **24 h tras finalizar el servicio** (ventana de disputa).
- **Estatus legal:** los canguros son **particulares independientes**; Canguro es
  **intermediario tecnológico**, no empleador (D3). Disclaimers claros + límites.

---

## 4. Flecos resueltos (defaults aplicados)

| Fleco | Decisión por defecto |
|---|---|
| **Edades de los niños** | 0–13 años. Bebés (<1 año) **incluidos**, pero solo accesibles a canguros con badge "Experiencia con bebés" + (recomendado) primeros auxilios. |
| **Idiomas plataforma** | **Catalán + Castellano** desde el día 1 (i18n; default según navegador). Inglés más adelante. |
| **Chat in-app** | **Obligatorio**. No se comparten teléfono/email hasta confirmar reserva (anti-desintermediación + seguridad). |
| **Servicios** | MVP: cuidado de niños a domicilio de la familia. Extras como atributos: llevar/recoger del cole, apoyo con deberes, ayuda con bebés. (Cuidado en casa del canguro / canguro nocturno: post-MVP.) |
| **Soporte** | Centro de ayuda + **soporte humano por chat/email** en el MVP (diferenciador vs competencia). |
| **Marca/dominio** | Nombre de trabajo **"Canguro"**. Dominio producción **`canguro.lyai.es`**. (Marca comercial definitiva a validar — alternativas en backlog.) |
| **Infraestructura** | **Servidor Hetzner LyAi (178.63.165.87)** vía **Docker + nginx**. Dominio `canguro.lyai.es`. Detalle en ARCHITECTURE.md. |
| **Plazo MVP** | Objetivo orientativo: **MVP navegable en ~8–10 semanas** (ver roadmap §12). A confirmar. |

---

## 5. Alcance del MVP

### 5.1 Registro y cuentas
- Registro por **email + contraseña**, **Google** y **Apple** (OAuth).
- Verificación de **email** (link) y **teléfono** (SMS OTP) obligatoria.
- Dos roles: **familia** y **canguro** (una cuenta puede tener ambos perfiles).

### 5.2 Perfil de canguro
- Foto, nombre, descripción, **experiencia** (años + rangos de edad), **idiomas**
  (catalán, castellano, inglés…), **estudios/formación**, **primeros auxilios** (sí/no
  + acreditación), **disponibilidad** (calendario semanal + excepciones), **tarifa/hora**.
- **Verificaciones** (ver §7): email, teléfono, **DNI/identidad (KYC)**, **certificado
  de delitos sexuales (obligatorio para ser visible)**, referencias (opcional).
- **Trust Score**, **estrellas** (media de reseñas), **badges**.
- Atributos de servicio: bebés, cole (recogida), deberes, mascotas en casa, no fumador,
  carnet de conducir, RCP/primeros auxilios.

### 5.3 Perfil de familia
- Datos básicos, **ubicación aproximada** (geocodificada a zona/barrio), nº y edades de
  los niños (con intervención parental, ver RGPD §8), necesidades/notas.

### 5.4 Mapa (funcionalidad central)
- Mapa con **canguros disponibles** mostrados por **zona aproximada** (D9; pin difuminado,
  radio ~300–500 m; dirección exacta solo tras confirmar reserva).
- **Clustering** por densidad; **filtros** (disponibilidad, precio, idioma, edad,
  experiencia, badges, distancia); lista sincronizada con el mapa (estilo Airbnb).
- Pin con **mini-badge "verificado"** y tarifa/hora.
- Búsqueda dual: **(a) familia explora el mapa** y **(b) familia publica una necesidad**
  y los canguros responden (ver §9).

### 5.5 Reservas
- Flujo completo (ver §9): solicitud → (Meet & Greet) → confirmación → servicio →
  pago liberado → reseñas.

### 5.6 Mensajería
- **Chat in-app en tiempo real** (texto + fotos), notificaciones push/email.

### 5.7 Pagos
- **Stripe Connect** (cuentas Express para canguros), retención y payout (ver §11).

### 5.8 Reputación
- **Trust Score 0–1000** + estrellas + badges (ver §6).

### 5.9 Confianza y seguridad
- KYC + certificado penal obligatorio, moderación, denuncias, bloqueo (ver §7–8).

---

## 6. Sistema de reputación — Trust Score

**Doble capa (D10):** estrellas familiares (intuitivas) + **Trust Score 0–1000** interno
que pondera señales objetivas y **ordena la búsqueda/mapa**.

### 6.1 Fórmula del Trust Score (0–1000)

| Factor | Peso máx. | Cómo se calcula |
|---|---|---|
| Email verificado | 30 | binario |
| Teléfono verificado | 50 | binario |
| **Identidad verificada (KYC DNI+selfie)** | 150 | binario |
| **Certificado de delitos sexuales válido** | 200 | binario (gate: sin esto no es visible) |
| Primeros auxilios acreditados | 60 | binario |
| Referencias verificadas | 60 | 20 por referencia, máx 3 |
| Meet & Greets completados | 40 | escalado |
| **Nº de servicios completados** | 150 | log-escalado (saturante) |
| **Valoración media (estrellas)** | 200 | (media/5)·200, requiere ≥3 reseñas |
| Antigüedad en la plataforma | 40 | escalado por meses activos |
| Tasa de respuesta / puntualidad | 40 | derivado de métricas |
| Penalizaciones (cancelaciones, no-show, reportes) | −∞ | resta |

> El certificado penal y el KYC pesan deliberadamente alto: la confianza en seguridad
> infantil es la columna vertebral del producto.

### 6.2 Niveles
- **Nuevo** (0–199) · **Verificado** (200–499) · **De confianza** (500–749) ·
  **Súper Canguro** (750–1000).

### 6.3 Beneficios por reputación
- Mayor Trust Score ⇒ **mejor posición** en mapa/búsqueda, **badges destacados**,
  acceso a **mejores oportunidades** (peticiones premium, recurrentes), menor comisión
  promocional en campañas.

### 6.4 Badges (ejemplos)
`Verificado` · `Identidad confirmada` · `Certificado penal vigente` · `Primeros Auxilios` ·
`Súper Canguro` · `Puntualidad excelente` · `+100 servicios` · `Recomendado por familias` ·
`Experiencia con bebés` · `Habla catalán`.

### 6.5 Reseñas (anti-sesgo, lección Airbnb)
- **Verificadas:** solo quien completó y pagó una reserva puede reseñar.
- **Bidireccionales *double-blind*:** ventana 14 días, ocultas hasta que ambos envían.
- **Públicas (estrellas + texto)** + **privadas estructuradas** (puntualidad, seguridad,
  comunicación) con prompts neutrales para capturar señal negativa.

---

## 7. Algoritmo de matching

Cuando una familia busca (mapa) o publica una necesidad, se calcula un **score de match**
por canguro candidato:

```
match_score =
    w_dist   · proximidad(distancia)          // 0..1, decae con la distancia
  + w_avail  · disponibilidad(franja)          // 1 si libre en la franja pedida
  + w_trust  · normaliza(trust_score, 0..1000) // confianza
  + w_exp    · ajuste_experiencia(edades)      // experiencia con esas edades
  + w_price  · ajuste_precio(tarifa, presupuesto)
  + w_lang   · coincidencia_idiomas
  + w_aff    · afinidad(repetición/favoritos/conexiones)   // capa social (UrbanSitter)
  − penaliz(no_disponible, lejos, sin_cert)
```

Pesos por defecto (configurables): `w_dist .25 · w_avail .25 · w_trust .20 · w_exp .12 ·
w_price .08 · w_lang .06 · w_aff .04`.

**Reglas duras (filtros):** sin **certificado penal vigente** ⇒ no aparece; fuera de
radio máximo ⇒ no aparece; no disponible en la franja ⇒ baja drásticamente.
**Anti-TaskRabbit:** rechazar una solicitud **no penaliza** el ranking; el ranking **no**
depende solo de volumen (protege a estudiantes part-time).

---

## 8. Mapa — decisión técnica

- **Proveedor:** **MapLibre GL** (open-source) con *tiles* de **MapTiler** o
  **Protomaps** (autohospedable, sin coste por carga, evita lock-in de Google).
  Alternativa premium: Mapbox. **Google Maps** se reserva solo para geocoding/Places si
  hace falta (API de pago → requiere autorización de costes TIER 1).
- **Privacidad:** se almacena la ubicación exacta cifrada, pero **solo se expone un punto
  difuminado** (snapping a una rejilla ~300–500 m / centroide de barrio) hasta que hay
  reserva confirmada.
- **Funciones:** clustering (supercluster), filtros server-side por *bounding box* +
  PostGIS, heatmap de densidad de oferta/demanda, búsqueda por zona/municipio.

---

## 9. Flujo de reservas

**Modo A — Exploración (familia → canguro):**
1. Familia filtra en el mapa y abre un perfil.
2. **Chatea** (gratis) y solicita **Meet & Greet** (gratuito, online o presencial).
3. Crea **solicitud de reserva** (fecha, franja, nº niños, dirección — revelada al confirmar).
4. Canguro **acepta/rechaza**. Al aceptar, se **pre-autoriza** el pago (retención).
5. Se presta el servicio → la familia (o auto a las X h) **confirma fin**.
6. **Payout** al canguro 24 h después (ventana de disputa). **Reseñas** bidireccionales.

**Modo B — Petición (familia publica, canguros responden):**
1. Familia publica: *"Necesito canguro mañana 18:00–23:00 para 2 niños (4 y 7) en Gràcia."*
2. El sistema **notifica a candidatos** ordenados por `match_score`.
3. Canguros disponibles **postulan**; la familia elige y se entra en el paso 4 de arriba.

**Cancelaciones:** política clara y **cancelación en 1 clic**; reglas de reembolso según
antelación (p. ej. >24 h reembolso íntegro; <24 h fee parcial al canguro).

---

## 10. Mensajería
- Chat en tiempo real (**WebSocket**), texto + imágenes, indicadores de lectura/escritura.
- Filtro **anti-compartir-contacto** antes de confirmar reserva (regex teléfono/email).
- Notificaciones push (móvil) + email (fallback). Registro conservado para seguridad.

---

## 11. Pagos — Stripe Connect (decidido tras investigación)

**Proveedor:** **Stripe Connect** (cuentas **Express** para canguros). Justificación
(de la investigación): cero mínimos mensuales, onboarding KYC en español, payouts SEPA
sin recargo, PSD2/SCA nativo, integración API-first la más rápida. *(MangoPay si en el
futuro se exige escrow regulado en wallet; Adyen descartado por mínimos enterprise.)*

- **Flujo:** *destination charge* / *separate charges & transfers* con **payout schedule
  manual** para retener entre reserva y confirmación.
- **Coste a modelar:** ~1,5% + 0,25€ por pago + payout + (2€/mes por canguro activo si
  "You handle"). El margen de comisión debe cubrirlo.
- ⚠️ **Costes TIER 1:** las llamadas a Stripe/Identity en lotes pueden superar 0,10€ →
  cualquier procesamiento masivo requiere **autorización de Ignacio** (regla LyAi).

---

## 12. Verificación y Trust & Safety (núcleo del producto)

### 12.1 Certificado de Delitos de Naturaleza Sexual (OBLIGATORIO — D8)
- **Marco legal:** LOPIVI (LO 8/2021, art. 57) + Ley 26/2015. Obligatorio para todo
  contacto habitual con menores. El **certificado general NO sirve**: es el específico
  de delitos sexuales. **Gratis** para el canguro (sede.mjusticia.gob.es con Cl@ve/FNMT/DNIe).
- **Implementación:** flujo de **subida + validación bloqueante**: un canguro **no es
  visible ni contratable** sin certificado **válido (< 3 meses) y verificado**.
  Idealmente validar el **Código Seguro de Verificación** contra la sede del Ministerio.
  **Renovación periódica** (re-verificación anual).
- **RGPD:** es **dato de categoría especial** (art. 10) → almacenar **solo el resultado**
  (`apto: bool + fecha + vigencia`), **no el PDF** en BD general; cifrado, acceso por rol,
  base legal = **obligación legal** (no consentimiento).

### 12.2 KYC / verificación de identidad
- **Stack por capas (coste bajo):**
  1. **Validación DNI/NIE** contra registro (Didit ~0,20$/consulta, 500 gratis/mes).
  2. **Documento + selfie/liveness** vía **Stripe Identity** (~1,5$, 50 gratis; sinergia
     con Stripe pagos) o **Veriff** (0,80–1,89$, sin mínimo) como plan B.
- Evitar Onfido/eID/IDnow en fase inicial (enterprise/caros).

### 12.3 Otras capas
- Email (link), teléfono (SMS OTP), referencias verificadas, moderación de perfiles,
  **denuncia/bloqueo** accesible, monitorización de actividad, badge "perfil activo".

---

## 13. RGPD y protección de menores (obligatorio antes de operar)
- **Bases legales diferenciadas:** contrato (art. 6.1.b) para matching/pagos; **obligación
  legal LOPIVI** (6.1.c) para certificados; interés legítimo (6.1.f) documentado para
  verificaciones. **No** basar todo en consentimiento (revocable).
- **Menores:** edad de consentimiento digital 14 años (LOPDGDD). Los datos del **niño
  cuidado** se tratan **siempre con intervención parental**; minimizar (solo alergias,
  contacto de emergencia, lo imprescindible).
- **DPO obligatorio** (tratamiento a gran escala de datos especiales + menores) y **EIPD/
  DPIA documentada ANTES del lanzamiento**.
- **Minimización y retención:** guardar resultado de verificación, no el documento;
  cifrado en reposo; borrado/anonimización al cesar la relación.
- **DSA art. 28 / protección infantil online:** privacidad por diseño y por defecto,
  perfiles cerrados, geolocalización difuminada, canal de denuncia, sin *profiling*
  publicitario a menores. **Riesgo dominante = contacto físico adulto-menor** ⇒
  verificación reforzada.
- ⚠️ **Aurelius debe auditar** el flujo de datos sensibles antes de producción.

---

## 14. Seguro (post-MVP — D11)
- **CanguroCover:** bundle de confianza (verificación + screening + **seguro de RC real**).
  Diseñar el producto para soportarlo; activar tras acuerdo con aseguradora y validación
  de demanda. Comunicación **transparente** (no repetir la confusión "Guarantee" de Rover).

---

## 15. Roadmap orientativo (a confirmar)

| Semana | Hito |
|---|---|
| 1–2 | Monorepo + esquema BD + auth + base API/web (este sprint inicial) |
| 3–4 | Perfiles canguro/familia + KYC/certificado (flujo) + mapa básico |
| 5–6 | Búsqueda/matching + reservas (Modo A) + Stripe Connect |
| 7–8 | Mensajería + reseñas + Trust Score + Modo B (peticiones) |
| 9–10 | Trust & Safety, RGPD, i18n cat/es, pulido UX, despliegue `canguro.lyai.es` |

---

## 16. Métricas de éxito (MVP)
- **Liquidez:** nº de canguros verificados activos por zona; % de búsquedas con ≥5
  resultados.
- **Confianza:** % de canguros con certificado+KYC; tiempo de verificación.
- **Conversión:** búsqueda→contacto→Meet&Greet→reserva→completada.
- **Calidad:** valoración media, % reseñas, tasa de incidencias/cancelaciones.
- **Negocio:** GMV, take-rate efectivo, reservas recurrentes.

---

## 17. Fuera de alcance del MVP (backlog)
Cuidado en casa del canguro · canguro nocturno/au pair · gestión laboral (SS/nómina) ·
B2G (Generalitat/ayuntamientos) · suscripciones premium · app de escritorio ·
expansión a resto de España · seguro activo · valoración de marca comercial definitiva.
