# RUNBOOK — Web Canguro (canguro.lyai.es)
### Operación segura del contenedor `canguro-web` · evitar el incidente del 8-jun-2026

> Lee esto **antes** de tocar el contenedor web o ejecutar `pnpm build` en el directorio del proyecto.

---

## Modelo de despliegue ACTUAL (as-is)

El contenedor en producción **no** se creó con `docker compose`. Es un contenedor a mano:

| Campo | Valor |
|---|---|
| Nombre | `canguro-web` |
| Imagen | `node:20` (genérica; **sin** dependencias baked) |
| Comando | `node_modules/.bin/next start -p 3000` |
| WORKDIR | `/repo/apps/web` |
| Bind mount | `/opt/lyai/app/Canguro/Canguro` → `/repo` |
| Red | `master_network` (Traefik resuelve `canguro-web:3000`) |
| Routing | Traefik **file provider** (`~/traefik/config/routes.yml`), sin labels en el contenedor |
| Env | `NODE_ENV=production`, `PORT=3000`, `HOSTNAME=0.0.0.0`, `NEXT_PUBLIC_API_URL=https://canguro.lyai.es/api` |

**Consecuencia clave:** el contenedor depende del `node_modules` y del `.next` que viven en el **disco del host** (`/opt/lyai/app/Canguro/Canguro`). No son suyos; los lee del bind mount.

---

## ⚠️ Dos formas de romper la web (las que pasaron el 8-jun)

### 1. `pnpm build` en el directorio montado → desincroniza el proceso vivo
`next start` carga un build (`BUILD_ID` + hashes de CSS/JS) al arrancar y sirve HTML que referencia **esos** hashes. Si ejecutas `pnpm build` en `/opt/lyai/app/Canguro/Canguro/apps/web`, el `.next` en disco se reemplaza con **hashes nuevos** y los viejos se borran. El proceso vivo sigue pidiendo el hash viejo → `404/400` en el CSS → **web sin formato** (la app "funciona" pero se ve en crudo).

**Regla:** nunca hagas `pnpm build` contra el directorio que sirve producción sin **reiniciar el contenedor inmediatamente después** (build y restart deben ir juntos, atómicos).

### 2. Mover/borrar el directorio fuente → el restart re-monta una ruta vacía
El contenedor original apuntaba a `/home/lyai/Canguro/Canguro`. Ese directorio se movió a `/opt/lyai/app/Canguro/Canguro`. El proceso vivo sobrevivió por descriptores de archivo abiertos (inode montado en memoria), pero al **reiniciar**, Docker re-montó la ruta vieja (ya inexistente → Docker la crea **vacía**) → `Cannot find module .../next` → contenedor `Exited (1)` → **502**.

**Regla:** verifica que el bind mount apunta al directorio que **realmente** contiene el código (`docker inspect canguro-web --format '{{.HostConfig.Binds}}'`) antes de reiniciar.

---

## Procedimiento SEGURO de actualización (build + restart atómico)

```bash
cd /opt/lyai/app/Canguro/Canguro

# 1. Construir DENTRO de un contenedor efímero con las deps del repo (no en el host).
docker run --rm -v "$PWD:/repo" -w /repo node:20 sh -c \
  'npm i -g pnpm@9.7.0 && pnpm install --frozen-lockfile && pnpm --filter @canguro/web build'

# 2. Reiniciar el contenedor para que cargue el build nuevo (corte ~1 s).
docker restart canguro-web

# 3. Verificar (debe dar 200 y el CSS cargar 200).
curl -sI https://canguro.lyai.es/ | head -1
HASH=$(curl -s https://canguro.lyai.es/ | grep -oE '/_next/static/css/[a-f0-9]+\.css' | head -1)
curl -s -o /dev/null -w "CSS %{http_code}\n" "https://canguro.lyai.es$HASH"
```

## Recuperación de emergencia (si el contenedor está caído / 502)

```bash
# Recrear apuntando al código real, misma red/env/cmd/nombre:
docker rm -f canguro-web 2>/dev/null
docker run -d --name canguro-web --network master_network --restart unless-stopped \
  -w /repo/apps/web \
  -e NODE_ENV=production -e PORT=3000 -e HOSTNAME=0.0.0.0 \
  -e NEXT_PUBLIC_API_URL=https://canguro.lyai.es/api \
  -v /opt/lyai/app/Canguro/Canguro:/repo \
  node:20 node_modules/.bin/next start -p 3000
```

> ⚠️ **Nunca** `docker compose down -v` (regla seguridad TIER 1: borra datos de postgres/minio).

---

## ✅ Arreglo DURABLE recomendado (eliminar la fragilidad de raíz)

El modelo "bind-mount + `next start`" es frágil porque acopla el proceso al disco vivo. La solución correcta es una **imagen autocontenida** (ya existe `infra/docker/web.Dockerfile`, con `node_modules` y `.next` baked):

```bash
cd /opt/lyai/app/Canguro/Canguro
docker build -f infra/docker/web.Dockerfile -t canguro-web:latest .
docker rm -f canguro-web
docker run -d --name canguro-web --network master_network --restart unless-stopped \
  -e NODE_ENV=production -e NEXT_PUBLIC_API_URL=https://canguro.lyai.es/api \
  canguro-web:latest
```

Ventajas: `pnpm build` en el working dir **ya no afecta** a producción; no depende de rutas del host; reinicios reproducibles. Coste: hay que rebuildar la imagen en cada deploy (lo normal).

> Pendiente de decidir con Ignacio: migrar al modelo de imagen (recomendado) o mantener el bind-mount con la disciplina del procedimiento atómico de arriba.

---

*Runbook creado 2026-06-08 tras el incidente de pérdida de formato + caída (causa: `pnpm build` en el dir montado y desajuste de la ruta del bind mount).*
