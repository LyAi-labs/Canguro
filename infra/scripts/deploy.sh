#!/usr/bin/env bash
# Despliegue en Hetzner LyAi (178.63.165.87) → canguro.lyai.es
# Uso: ./infra/scripts/deploy.sh   (desde la raíz del repo)
set -euo pipefail

echo "▶ Canguro · deploy a Hetzner"

# 1. Pull del código (en el server ya clonado en /opt/canguro)
git pull --ff-only

# 2. Build + migraciones + arranque (perfil full = api+web+nginx)
docker compose -f infra/docker/docker-compose.yml up -d postgres redis minio
docker compose -f infra/docker/docker-compose.yml run --rm api pnpm --filter @canguro/database migrate:deploy
docker compose -f infra/docker/docker-compose.yml --profile full up -d --build

echo "✅ Desplegado. Recordatorio: NUNCA usar 'down -v' (borra datos de producción)."
echo "   Aurelius debe auditar el flujo de datos sensibles antes de exponer público."
