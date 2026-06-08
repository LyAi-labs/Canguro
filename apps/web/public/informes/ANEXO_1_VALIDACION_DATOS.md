# ANEXO 1 — Plan de Validación de Datos con Fuentes Primarias
### Proyecto Canguro · Inteligencia de mercado para *pitch deck*
**Objetivo:** convertir cada cifra del informe en un dato **auditable y citable** ante inversores. Ningún número entra en el *deck* sin pasar por esta matriz.

> **Regla de oro:** un inversor competente comprobará 1–2 cifras al azar. Si una falla, **todas** pierden credibilidad. Por eso cada dato lleva: valor citado, fuente primaria exacta, tabla/serie concreta, periodicidad, fecha de última actualización y **responsable de validar**.

---

## 1.1 Matriz maestra de validación

| # | Dato citado en el informe | Valor provisional | Fuente primaria | Localización exacta (tabla / serie) | Periodicidad | Estado | Riesgo si erróneo |
|---|---|---|---|---|---|---|---|
| V1 | Tasa de actividad femenina España | ~53–54% | **INE — EPA** | INEbase › Mercado laboral › EPA › Tasas de actividad por sexo (Tabla 4086) | Trimestral | ⏳ Pendiente | Alto — es el pilar de "demanda estructural" |
| V2 | Tasa de actividad femenina Cataluña | "de las más altas del Estado" | **Idescat** (a partir de EPA) | Idescat › Treball › EPA › Taxa d'activitat per sexes | Trimestral | ⏳ Pendiente | Medio — refuerza foco Cataluña |
| V3 | Tasa de empleo femenino Cataluña | por confirmar | **Idescat / INE EPA** | Idescat › Mercat de treball › Taxa d'ocupació | Trimestral | ⏳ Pendiente | Medio |
| V4 | Tasa de fecundidad España | ~1,1–1,2 hijos/mujer | **INE — Indicador Coyuntural de Fecundidad (ISF)** | INEbase › Demografía › Movimiento Natural de Población › ISF | Anual | ⏳ Pendiente | Alto — narrativa "menos niños, más cuidado de mercado" |
| V5 | Fecundidad comparada UE | "una de las más bajas de la UE" | **Eurostat** | Eurostat › `demo_find` (Total fertility rate) | Anual | ⏳ Pendiente | Medio |
| V6 | Edad media a la maternidad España | por añadir (~32–33 años) | **INE** | INEbase › Demografía › Indicadores de fecundidad | Anual | ⏳ Pendiente | Bajo (refuerzo) |
| V7 | Déficit de plazas 0–3 años Cataluña | "demanda flexible no cubierta" | **Departament d'Educació (Generalitat)** + Idescat | Estadística de l'ensenyament › Educació infantil 1r cicle (places i demanda) | Anual / curso | ⏳ Pendiente | Alto — justifica el caso de uso |
| V8 | Cobertura escola bressol pública | por cuantificar | **Departament d'Educació** | Mapa escolar / oferta places 0-3 | Anual | ⏳ Pendiente | Medio |
| V9 | Hogares con doble ingreso / monoparentales | por cuantificar | **INE — Encuesta Continua de Hogares (ECH)** | INEbase › Demografía › ECH › Hogares por tipo | Anual | ⏳ Pendiente | Medio |
| V10 | Gasto medio hogar en servicios cuidado/hogar | por cuantificar | **INE — Encuesta de Presupuestos Familiares (EPF)** | INEbase › Nivel de vida › EPF › Grupo 12 (otros bienes y servicios) | Anual | ⏳ Pendiente | Medio — soporta ticket medio |
| V11 | Permiso parental retribuido 2026 | "transposición Directiva UE" | **BOE** + Directiva (UE) 2019/1158 | BOE: ley/RDL de conciliación vigente 2026; estado del permiso parental 8 semanas retribuido | Puntual | ⏳ Pendiente | Alto — el "por qué ahora" |
| V12 | Población infantil 0–10 Cataluña / por municipio | por cuantificar | **Idescat — Padrón** | Idescat › Població › Padró municipal d'habitants per edat | Anual | ⏳ Pendiente | Alto — dimensiona TAM/SAM (ver Anexo 3) |
| V13 | Penetración smartphone / uso apps España | ~90%+ | **INE — Encuesta TIC en hogares** | INEbase › Ciencia y tecnología › Equipamiento y uso TIC en hogares | Anual | ⏳ Pendiente | Bajo |
| V14 | Cuotas/precios competidores (Sitly, Babysits…) | rangos estimados | **Verificación directa** | Alta de cuenta de prueba en cada plataforma + captura de pantalla del *paywall* con fecha | Puntual | ⏳ Pendiente | Alto — son afirmaciones sobre terceros |
| V15 | Cuota de mercado / tráfico competidores | ">50–60% estimado" | **Similarweb / Semrush** (proxy de tráfico) | Tráfico orgánico mensual ES de cada dominio | Mensual | ⏳ Pendiente | Alto — marcar SIEMPRE como estimación |

**Leyenda de estado:** ⏳ Pendiente · 🔄 En proceso · ✅ Validado · ⚠️ Discrepancia detectada

---

## 1.2 Variables a fijar en cada validación (checklist por dato)

Para cada fila, al cerrarla, registrar **todas** estas variables (evita el "dato huérfano"):

- **Valor exacto** (con decimales reales, no redondeo de memoria).
- **Unidad** (%, €, nº personas, ratio).
- **Ámbito geográfico** (España / Cataluña / provincia / municipio).
- **Periodo de referencia** (ej. "T1 2026", "curso 2024-25", "año 2024").
- **Fecha de publicación** de la fuente (no confundir con el periodo).
- **Universo / población base** (¿activos 16-64? ¿mujeres 25-49?).
- **Definición metodológica** (cómo define la fuente "actividad", "ocupación", etc.).
- **URL permanente + nº de tabla** (las series INE/Idescat tienen identificador estable).
- **Captura de pantalla / descarga CSV** archivada (evidencia para due diligence).
- **Nivel de confianza** (oficial / muestra / estimación propia / tercero comercial).

---

## 1.3 Jerarquía de credibilidad de fuentes (cómo priorizar)

| Nivel | Tipo de fuente | Uso en el *deck* | Ejemplos |
|---|---|---|---|
| **A — Oro** | Estadística pública oficial | Cita directa sin matizar | INE, Idescat, Eurostat, BOE, Generalitat |
| **B — Plata** | Organismos / informes sectoriales | Cita con atribución | Banco de España, CIS, informes Fundación La Caixa, OCDE |
| **C — Bronce** | Datos comerciales de terceros | Solo como "estimación" + fuente | Similarweb, Semrush, informes de consultoras privadas |
| **D — Propia** | Estimación interna del equipo | Marcar SIEMPRE "[estimación fundamentada]" + supuestos | Modelo unit economics, cuota de mercado |

> **Norma anti-bochorno:** nunca presentes un dato de nivel C o D con el tono de uno de nivel A. La etiqueta `[estimación]` no resta credibilidad: **suma rigor**.

---

## 1.4 Datos adicionales recomendados para reforzar el *deck* (TAM/SAM/SOM)

| Métrica | Por qué la pide un inversor | Fuente |
|---|---|---|
| **Nº de niños 0–10 en Cataluña** | Base del TAM | Idescat Padrón (V12) |
| **% de familias que usan cuidado pagado no familiar** | Tasa de penetración del mercado | EPF + estimación |
| **Gasto medio anual por familia en canguros** | Ticket × frecuencia | EPF (V10) + benchmark |
| **TAM** (€) | Tamaño total del mercado | nº familias diana × gasto medio |
| **SAM** (€) | Mercado alcanzable (Cataluña, digital) | TAM × % digitalizable |
| **SOM** (€) | Cuota realista a 3 años | SAM × cuota objetivo (1–5%) |

*(El cálculo numérico de TAM/SAM/SOM se desarrolla en el **Anexo 3 — Unit Economics**.)*

---

## 1.5 Cronograma de validación (antes del *pitch*)

| Semana | Acción | Responsable sugerido |
|---|---|---|
| 1 | Descargar y archivar V1–V6 y V11 (macro España/UE + legal) | Equipo / analista |
| 1 | Altas de prueba en Sitly/Babysits/Nannyfy → capturas de precios (V14) | Marketing |
| 2 | Idescat + Generalitat: V2, V3, V7, V8, V12 (Cataluña + plazas) | Analista |
| 2 | Similarweb/Semrush: V15 tráfico competidores | Marketing |
| 3 | Construir TAM/SAM/SOM con datos ya validados | Founder + finanzas |
| 3 | Revisión cruzada: cada cifra del *deck* trazada a su fila de esta matriz | Founder |

---

*Anexo 1 — Proyecto Canguro · LyAi Labs. Todas las filas nacen como ⏳ Pendiente: este documento es un plan de trabajo, no una afirmación de datos ya verificados.*
