#!/usr/bin/env python3
"""Ensambla apps/web/app/informes/reports.data.ts desde los fragmentos HTML.

Lo invoca build-informes.sh tras generar los fragmentos con pandoc. El HTML se
escapa con json.dumps, así que es seguro embeberlo como string TypeScript.
"""
import json
import os

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
GEN = os.path.join(ROOT, "apps/web/app/informes/_generated")
OUT = os.path.join(ROOT, "apps/web/app/informes/reports.data.ts")

REPORTS = [
    dict(slug="analisis-mercado", file="INFORME_ESTRATEGICO_MERCADO",
         title="Análisis de competencia y Go-to-Market",
         desc="Panorama competitivo (estatal y catalán), matriz DAFO del sector, buyer persona, estrategia de tracción y KPIs.",
         tag="Estrategia de mercado", icon="📈", date="Junio 2026"),
    dict(slug="validacion-datos", file="ANEXO_1_VALIDACION_DATOS",
         title="Anexo 1 · Validación de datos con fuentes primarias",
         desc="Matriz maestra para auditar cada cifra del pitch (INE, Idescat, Eurostat, BOE) con fuente, tabla y estado.",
         tag="Datos & fuentes", icon="🔎", date="Junio 2026"),
    dict(slug="barrios-ampas", file="ANEXO_2_BARRIOS_Y_AMPAS",
         title="Anexo 2 · Barrios diana y tracción con AMPAs",
         desc="Modelo de scoring de zonas de lanzamiento, plantilla de carta de intención (LOI) y guion de captación de AMPAs.",
         tag="Go-to-market local", icon="📍", date="Junio 2026"),
    dict(slug="unit-economics", file="ANEXO_3_UNIT_ECONOMICS",
         title="Anexo 3 · Unit economics, proyección 18m y pitch",
         desc="Modelo financiero con todas sus variables, tres escenarios, sensibilidad, TAM/SAM/SOM, cohortes a 18 meses y guion de pitch.",
         tag="Finanzas & pitch", icon="📊", date="Junio 2026"),
]

L = [
    "// AUTO-GENERADO desde los .md de la raíz del repo (pandoc -> fragmento HTML).",
    "// No editar a mano: regenerar con infra/scripts/build-informes.sh.",
    "// Fuente de verdad = INFORME_ESTRATEGICO_MERCADO.md y ANEXO_*.md.\n",
    "export interface Report {",
]
for k in ["slug", "title", "desc", "tag", "icon", "date", "pdf", "md", "html"]:
    L.append(f"  {k}: string;")
L += ["}\n", "export const REPORTS: Report[] = ["]
for r in REPORTS:
    with open(os.path.join(GEN, r["file"] + ".fragment.html"), encoding="utf-8") as fh:
        html = fh.read()
    L.append("  {")
    for k in ["slug", "title", "desc", "tag", "icon", "date"]:
        L.append(f"    {k}: {json.dumps(r[k])},")
    L.append(f"    pdf: {json.dumps('/informes/' + r['file'] + '.pdf')},")
    L.append(f"    md: {json.dumps('/informes/' + r['file'] + '.md')},")
    L.append(f"    html: {json.dumps(html)},")
    L.append("  },")
L += [
    "];\n",
    "export function getReport(slug: string): Report | undefined {",
    "  return REPORTS.find((r) => r.slug === slug);",
    "}",
]
with open(OUT, "w", encoding="utf-8") as fh:
    fh.write("\n".join(L))
print("reports.data.ts:", len("\n".join(L)), "bytes")
