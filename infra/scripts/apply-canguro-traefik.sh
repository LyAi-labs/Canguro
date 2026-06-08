#!/usr/bin/env bash
# Publica canguro.lyai.es en Traefik (cambio ADITIVO, idempotente, con backup).
# Lo ejecuta el FUNDADOR (acción de infra compartida). Uso:
#   bash infra/scripts/apply-canguro-traefik.sh
set -euo pipefail

ROUTES=/home/lyai/traefik/config/routes.yml

if grep -q 'canguro-api-svc' "$ROUTES"; then
  echo "ℹ️  Las rutas de canguro ya existen en $ROUTES — no se duplica."
else
  cp "$ROUTES" "$ROUTES.bak.$(date +%Y%m%d-%H%M%S)"
  echo "✔ Backup creado."
  python3 - "$ROUTES" <<'PY'
import sys
path = sys.argv[1]
lines = open(path).read().splitlines(keepends=True)

routers = """    canguro-api-https:
      rule: Host(`canguro.lyai.es`) && (PathPrefix(`/api`) || PathPrefix(`/socket.io`))
      entryPoints:
      - websecure
      service: canguro-api-svc
      priority: 200
      tls:
        certResolver: letsencrypt
      middlewares:
      - secure-headers
    canguro-https:
      rule: Host(`canguro.lyai.es`)
      entryPoints:
      - websecure
      service: canguro-web-svc
      priority: 50
      tls:
        certResolver: letsencrypt
      middlewares:
      - secure-headers
    canguro-http:
      rule: Host(`canguro.lyai.es`)
      entryPoints:
      - web
      service: canguro-web-svc
      middlewares:
      - redirect-https
"""

services = """    canguro-web-svc:
      loadBalancer:
        servers:
        - url: http://canguro-web:3000
    canguro-api-svc:
      loadBalancer:
        servers:
        - url: http://canguro-api:4000
"""

out, inserted = [], False
for ln in lines:
    if not inserted and ln.rstrip("\n") == "  middlewares:":
        out.append(routers); inserted = True
    out.append(ln)
assert inserted, "no se encontró el bloque 'middlewares:' de nivel superior"
if not out[-1].endswith("\n"): out[-1] += "\n"
out.append(services)
open(path, "w").writelines(out)
print("✔ Routers + services de canguro insertados.")
PY
fi

echo "=== Validación YAML ==="
python3 -c "import yaml; yaml.safe_load(open('$ROUTES')); print('✔ YAML válido')"

echo "=== Traefik recarga (file provider, automático). Logs: ==="
docker logs traefik --tail 5 2>&1 || true

echo "=== Esperando certificado + ruta (puede tardar ~10-30s por ACME) ==="
for i in $(seq 1 20); do
  code=$(curl -s -o /dev/null -w '%{http_code}' -H 'Host: canguro.lyai.es' http://localhost/ 2>/dev/null || echo 000)
  echo "  intento $i: HTTP $code (vía Traefik, host header)"
  [ "$code" = "200" ] || [ "$code" = "308" ] && break
  sleep 2
done

echo ""
echo "✅ Listo. Prueba pública:"
echo "   curl -sI https://canguro.lyai.es | head -5"
echo "   Abre: https://canguro.lyai.es"
echo ""
echo "⚠️  RECORDATORIO: datos de DEMO (seed). Antes de uso real con datos de"
echo "   menores/certificado penal/KYC → auditoría de Aurelius (regla LyAi TIER 1)."
