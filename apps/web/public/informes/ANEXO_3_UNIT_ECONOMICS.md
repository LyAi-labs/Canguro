# ANEXO 3 — Unit Economics, Proyección a 18 Meses y Guion de Pitch
### Proyecto Canguro · Modelo financiero para validación de viabilidad
**Objetivo:** modelar la rentabilidad unitaria con **todas sus variables**, en **tres escenarios** (conservador / base / optimista), proyectar 18 meses y dar un guion de *pitch* listo para inversores.

> ⚠️ **Naturaleza de las cifras:** los valores numéricos son **supuestos ilustrativos [estimación fundamentada]** coherentes con benchmarks de marketplaces tipo Rover/Care.com y con las decisiones-gate del proyecto. **No son datos reales.** Sirven para estructurar el modelo; cada supuesto debe sustituirse por dato propio en cuanto exista tracción.

---

## 3.1 Diccionario de variables (todas las palancas del modelo)

### A) Variables de ingreso (alineadas con decisiones-gate D1, D7)

| Var | Descripción | Supuesto base |
|---|---|---|
| `T` | **Ticket medio por reserva** (valor del servicio) | **30 €** |
| `c_sit` | **Comisión al canguro** (% sobre el servicio) | **15%** |
| `f_fam` | **Fee de servicio a la familia** (% sobre el servicio) | **7%** |
| `TR` | **Take rate total** = c_sit + f_fam | **22%** |
| `R_anual` | **Reservas por familia activa / año** | **8** |
| `GMV_fam` | **GMV anual por familia** = T × R_anual | 240 € |
| `Rev_fam` | **Ingreso neto Canguro / familia / año** = GMV_fam × TR | **52,8 €** |

### B) Variables de adquisición

| Var | Descripción | Supuesto base |
|---|---|---|
| `CAC_fam` | Coste de adquisición por familia (blended) | **15 €** |
| `CAC_sit` | Coste de adquisición por canguro | **8 €** |
| `mix_AMPA` | % de familias captadas por canal AMPA/referido (CAC bajo) | 50% |
| `mix_paid` | % de familias captadas por paid (CAC alto) | 50% |

### C) Variables de retención y ciclo de vida

| Var | Descripción | Supuesto base |
|---|---|---|
| `Ret_12` | Retención de familias a 12 meses | **30%** |
| `Vida_fam` | Vida media del cliente (años) | **2,2** |
| `LTV` | Valor de vida = Rev_fam × Vida_fam | **116 €** |
| `Ratio` | **LTV : CAC** | **7,7×** |
| `Payback` | Meses para recuperar el CAC | **~3,4 meses** |
| `Match` | **Tasa de matching exitoso** (familia→reserva) | **65%** |
| `Churn_m` | Churn mensual de familias activas | ~5–6% |

### D) Variables de costes operativos (por reserva y fijos)

| Var | Descripción | Supuesto base |
|---|---|---|
| `c_pago` | Comisión pasarela (Stripe Connect/MangoPay) por reserva | ~1,4% + 0,25 € |
| `c_verif` | Coste de verificación por canguro (KYC + certificado) | 6–12 € (una vez) |
| `c_soporte` | Coste de soporte por reserva | ~0,40 € |
| `CM` | **Margen de contribución por reserva** (tras costes variables) | ~**5,2 €** |
| `OPEX_fijo` | Costes fijos mensuales (equipo, infra, legal) | variable por fase |

---

## 3.2 Unit economics por reserva (base)

| Concepto | Cálculo | Importe |
|---|---|---|
| Valor del servicio (GMV) | T | 30,00 € |
| Comisión canguro (15%) | T × 0,15 | +4,50 € |
| Fee familia (7%) | T × 0,07 | +2,10 € |
| **Ingreso bruto Canguro** | T × 22% | **6,60 €** |
| (−) Pasarela de pago | 1,4% × 30 + 0,25 | −0,67 € |
| (−) Soporte | — | −0,40 € |
| (−) Verificación amortizada | c_verif / reservas vida canguro | −0,33 € |
| **Margen de contribución / reserva** | | **≈ 5,20 € (79%)** |

> El **margen de contribución por reserva ~79%** es típico de marketplaces *asset-light*: no tocamos el servicio, solo intermediamos. La rentabilidad la determina el **volumen de reservas** y el **CAC**, no el coste por transacción.

---

## 3.3 Los tres escenarios (todas las variables movidas a la vez)

| Variable | 🔴 Conservador | 🟡 Base | 🟢 Optimista |
|---|---|---|---|
| Ticket medio `T` | 25 € | 30 € | 35 € |
| Take rate `TR` | 20% | 22% | 24% |
| Reservas/familia/año `R_anual` | 5 | 8 | 12 |
| CAC familia `CAC_fam` | 25 € | 15 € | 9 € |
| Retención 12m `Ret_12` | 20% | 30% | 45% |
| Vida media `Vida_fam` | 1,5 a | 2,2 a | 3,2 a |
| Tasa de matching `Match` | 50% | 65% | 78% |
| **GMV / familia / año** | 125 € | 240 € | 420 € |
| **Ingreso Canguro / familia / año** | 25 € | 52,8 € | 100,8 € |
| **LTV** | 37,5 € | 116 € | 322 € |
| **LTV : CAC** | **1,5×** ⚠️ | **7,7×** ✅ | **35,8×** 🚀 |
| **Payback** | ~12 meses | ~3,4 meses | ~1,1 meses |
| **Veredicto** | Inviable / al límite | **Saludable** | Excelente |

### Lectura para inversores
- El **umbral de viabilidad** es **LTV:CAC ≥ 3×**. El escenario base lo supera con holgura (**7,7×**); el conservador **no** (1,5×) → señala dónde está el riesgo real.
- **Las dos palancas que mueven el modelo de inviable a saludable** son: (1) **reservas por familia** (recurrencia) y (2) **CAC** (peso del canal AMPA/referido). Si fallan estas dos, nada más importa.
- La **tasa de matching** es la palanca silenciosa: con `Match` = 50% (conservador) la frustración dispara el churn y la recurrencia cae. **Hay que diseñar el producto para superar el 65%.**

---

## 3.4 Análisis de sensibilidad (¿qué variable duele más?)

| Si cambia… | LTV:CAC pasa de 7,7× a… | Sensibilidad |
|---|---|---|
| CAC sube 15 € → 25 € | 4,6× | Alta |
| Reservas/año 8 → 5 | 4,8× | Alta |
| Retención 30% → 20% | 5,3× | Media-alta |
| Take rate 22% → 20% | 7,0× | Baja |
| Ticket 30 € → 25 € | 6,4× | Media |

> **Conclusión:** el modelo es mucho más sensible a **CAC y recurrencia** que a *take rate* o *ticket*. **No malgastes energía optimizando la comisión; gástala en bajar el CAC (AMPAs/referidos) y subir la recurrencia (cuidado regular).**

---

## 3.5 Punto de equilibrio (break-even operativo)

Con margen de contribución de **5,20 €/reserva** y un OPEX fijo mensual ilustrativo de **15.000 €** (equipo mínimo + infra + legal en fase temprana):

- Reservas/mes para cubrir fijos = 15.000 / 5,20 ≈ **2.885 reservas/mes**.
- A 8 reservas/familia/año (≈0,67/mes) → ≈ **4.300 familias activas** para break-even operativo.
- A nivel GMV: 2.885 × 30 € ≈ **86.500 € GMV/mes** (~1,04 M€ GMV/año) en el punto de equilibrio.

> Estas cifras se recalculan con el OPEX real. La métrica que el inversor mira: **¿cuántas familias activas necesito para no perder dinero, y en qué mes del plan las alcanzo?**

---

## 3.6 TAM / SAM / SOM (dimensionado del mercado)

> Cálculo ilustrativo a completar con datos del Anexo 1 (V12 padrón, V10 gasto EPF).

| Nivel | Definición | Cálculo ilustrativo | Valor |
|---|---|---|---|
| **TAM** | Gasto total en cuidado infantil pagado en Cataluña | ~X niños 0-10 × % familias que pagan cuidado × gasto medio/año | *(a completar)* |
| **SAM** | Porción digitalizable y direccionable | TAM × % dispuesto a usar plataforma | *(a completar)* |
| **SOM** | Cuota realista a 3 años | SAM × 1–5% | *(a completar)* |

**Ejemplo de método (números placeholder):** si en Cataluña hay ~**800.000** niños 0-10, el **30%** de las familias paga cuidado externo (~240.000 familias), gastando de media **600 €/año** → **TAM ≈ 144 M€**. Si el 40% es digitalizable → **SAM ≈ 58 M€**. Con 3% de cuota a 3 años → **SOM ≈ 1,7 M€ GMV** → ingreso Canguro ~370 K€/año a take rate 22%. *(Reemplazar los placeholder por datos validados.)*

---

## 3.7 Proyección a 18 meses (modelo de cohortes — escenario base)

> Supuestos: lanzamiento en 2 barrios (mes 0–3), 3er barrio (mes 6), supply-first. Familias nuevas/mes crecientes; retención 30% anual ≈ churn ~6% mensual.

| Mes | Hito | Canguros verif. | Familias nuevas | Familias activas | GMV/mes | Ingreso Canguro/mes |
|---|---|---|---|---|---|---|
| M1 | Supply-first 2 barrios | 30 | 0 | 0 | 0 € | 0 € |
| M3 | Activar demanda | 70 | 60 | 110 | 2.640 € | 581 € |
| M6 | 3er barrio + AMPAs | 140 | 150 | 350 | 8.400 € | 1.848 € |
| M9 | Tracción local | 220 | 250 | 700 | 16.800 € | 3.696 € |
| M12 | Densidad metro BCN | 350 | 400 | 1.300 | 31.200 € | 6.864 € |
| M15 | Optimización embudo | 480 | 550 | 2.100 | 50.400 € | 11.088 € |
| M18 | Cerca de break-even | 650 | 700 | 3.200 | 76.800 € | 16.896 € |

- **GMV acumulado 18m (base):** ~**0,55–0,7 M€** (ilustrativo).
- **Break-even operativo** proyectado: **~M20–M22** (tras la ventana del modelo), coherente con 3.6.
- **Métrica de inversor:** crecimiento MoM de familias activas y reducción de CAC blended a medida que el canal AMPA/referido gana peso.

> 🔴/🟢 En conservador, el break-even se aleja (>M30) y exige más capital; en optimista se adelanta (~M15). El *deck* debe mostrar los tres y **defender el base**.

---

## 3.8 Necesidad de capital (orientativo)

| Concepto | 18 meses (base) |
|---|---|
| OPEX fijo (equipo + infra + legal) | ~270 K€ |
| Marketing/adquisición (CAC × familias) | ~80–120 K€ |
| Verificaciones (KYC + certificados) | ~6–10 K€ |
| Producto/desarrollo continuo | ~60–90 K€ |
| Colchón (20%) | ~90 K€ |
| **Ronda sugerida (pre-seed/seed)** | **~450–550 K€** |

> Cifra a ajustar con OPEX real. El relato: *"esta ronda nos lleva de 0 a liquidez probada en el área metropolitana de Barcelona y a las puertas del break-even."*

---

## 3.9 KPIs que reportar al consejo / inversores (cuadro de mando)

| Categoría | KPI | Frecuencia |
|---|---|---|
| Liquidez | Canguros activos por barrio · ratio oferta/demanda | Semanal |
| Adquisición | CAC blended · % por canal · nuevas familias/mes | Mensual |
| Activación | Conversión visita→registro · registro→1ª reserva | Mensual |
| Calidad del match | **Tasa de matching exitoso** · tiempo hasta 1er match | Mensual |
| Retención | Retención cohortes · reservas/familia · churn | Mensual |
| Unidad | LTV · LTV:CAC · payback · margen de contribución | Trimestral |
| Negocio | GMV · take rate efectivo · ingreso neto · burn · runway | Mensual |
| Confianza | % canguros con certificado penal · incidencias de seguridad (objetivo 0) | Mensual |

---

## 3.10 Guion de Pitch para Inversores (estructura de 10 diapositivas)

1. **Problema** — Conciliar es imposible y dejar a tu hijo con un desconocido da miedo. Los grupos de WhatsApp dan confianza pero no seguridad; las apps dan listas pero cobran por contactar, no por resultado.
2. **Solución** — Canguro: la confianza del grupo del cole + verificación real (certificado penal obligatorio + KYC) + pago protegido + Meet&Greet gratis.
3. **Por qué ahora** — *(datos Anexo 1)* doble ingreso al alza, déficit de plazas 0-3, permiso parental, conciliación como prioridad política. Timing.
4. **Mercado (TAM/SAM/SOM)** — *(Anexo 3.6)* dimensionado con datos oficiales.
5. **Producto** — búsqueda en mapa, perfiles verificados, Trust Score, reserva con escrow. *(Demo del propio sitio canguro.lyai.es).*
6. **Modelo de negocio** — comisión por reserva (15% canguro + 7% familia), no pay-to-contact. Margen de contribución ~79%.
7. **Unit economics** — *(Anexo 3.3)* LTV:CAC 7,7× (base), payback 3,4 meses, sensibilidad a CAC y recurrencia.
8. **Go-to-market** — supply-first + concentración geográfica + AMPAs. *(Tracción: 3 LOIs — Anexo 2).*
9. **Tracción y proyección** — cohortes 18m, camino a break-even, KPIs.
10. **Equipo + Ronda** — ~450–550 K€ para llegar a liquidez probada en área metro BCN. *Ask* claro.

### Mensajes que cierran ronda (los 3 *one-liners*)
- *"No vendemos contactos, vendemos tranquilidad: cada canguro pasa certificado penal obligatorio."*
- *"Cobramos por el resultado, no por el intento — al revés que el líder del mercado."*
- *"Empezamos donde la confianza ya existe: el grupo del cole, ahora con seguridad real y en catalán."*

---

*Anexo 3 — Proyecto Canguro · LyAi Labs. TODAS las cifras son supuestos ilustrativos [estimación fundamentada], no datos auditados. Sustituir por datos reales conforme se valida el Anexo 1 y aparece tracción.*
