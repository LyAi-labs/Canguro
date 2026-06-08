#!/usr/bin/env bash
# Regenera la sección Informes a partir de los .md de la raíz del repo.
# Produce: PDFs + copias .md (públicos para descarga) + reports.data.ts (render online).
# Requiere: pandoc, weasyprint, python3.
# Uso:  bash infra/scripts/build-informes.sh   (desde la raíz del repo)
set -euo pipefail
cd "$(dirname "$0")/../.."

PANDOC="${PANDOC:-pandoc}"
WEASY="${WEASYPRINT:-weasyprint}"
PUB=apps/web/public/informes
GEN=apps/web/app/informes/_generated
mkdir -p "$PUB" "$GEN"

CSS=$(mktemp)
cat > "$CSS" <<'CSS'
@page { size: A4; margin: 22mm 18mm; @bottom-center { content: "Canguro · LyAi Labs · pág. " counter(page) " / " counter(pages); font-size: 8pt; color: #56627a; } }
body { font-family: "Inter","Helvetica Neue",Arial,sans-serif; color: #2c3444; font-size: 10.5pt; line-height: 1.5; }
h1 { color: #ed5246; font-size: 21pt; border-bottom: 3px solid #ff6b5e; padding-bottom: 6px; }
h2 { color: #2c3444; font-size: 15pt; margin-top: 1.3em; border-bottom: 1px solid #ffd9d3; padding-bottom: 3px; }
h3 { color: #10b0a0; font-size: 12pt; }
table { border-collapse: collapse; width: 100%; font-size: 8.4pt; margin: .8em 0; }
th { background: #2c3444; color: #fff; text-align: left; padding: 6px 8px; }
td { border: 1px solid #f0e3da; padding: 5px 8px; vertical-align: top; }
tr:nth-child(even) td { background: #fff8f3; }
blockquote { background: #fff8f3; border-left: 4px solid #ff6b5e; margin: 1em 0; padding: 8px 14px; }
code { background: #fff8f3; border: 1px solid #f0e3da; border-radius: 4px; padding: 1px 4px; font-size: 8.5pt; }
pre { background: #2c3444; color: #f5f0ea; padding: 10px 12px; border-radius: 8px; font-size: 8pt; white-space: pre-wrap; }
pre code { background: transparent; border: none; color: inherit; }
hr { border: none; border-top: 1px solid #ffd9d3; margin: 1.4em 0; }
CSS

FILES=(INFORME_ESTRATEGICO_MERCADO ANEXO_1_VALIDACION_DATOS ANEXO_2_BARRIOS_Y_AMPAS ANEXO_3_UNIT_ECONOMICS)
for f in "${FILES[@]}"; do
  echo "▶ $f"
  "$PANDOC" "$f.md" -f gfm -t html5 -s -c "$CSS" -o "/tmp/$f.html"
  "$WEASY" "/tmp/$f.html" "$PUB/$f.pdf"
  cp "$f.md" "$PUB/$f.md"
  "$PANDOC" "$f.md" -f gfm -t html5 -o "$GEN/$f.fragment.html"
done

python3 infra/scripts/_build_reports_data.py
echo "✅ Informes regenerados (PDF + MD + reports.data.ts)."
