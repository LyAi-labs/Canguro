# RUNBOOK — Web Canguro (canguro.lyai.es)
### Operación segura del contenedor `canguro-web` · evitar el incidente del 8-jun-2026

> Lee esto **antes** de tocar el contenedor web o ejecutar `pnpm build` en el directorio del proyecto.

---

## Modelo de despliegue ACTUAL (vigente desde 8-jun-2026) — imagen autocontenida

El contenedor corre una **imagen propia** construida con `infra/docker/web.Dockerfile`
(deps y `.next` *baked*). **No** usa bind mount ni el `node_modules`/`.next` del host.

| Campo | Valor |
|---|---|
| Nombre | `canguro-web` |
| Imagen | `canguro-web:img` (build de `infra/docker/web.Dockerfile`) |
| Comando | `pnpm start` (= `next start -p 3000`) |
| WORKDIR | `/app/apps/web` |
| Bind mount | **ninguno** (autocontenido) |
| Red | `master_network` (Traefik resuelve `canguro-web:3000`) |
| Routing | Traefik **file provider** (`~/traefik/config/routes.yml`), sin labels en el contenedor |
| Env | `NODE_ENV=production`, `NEXT_PUBLIC_API_URL=https://canguro.lyai.es/api` |

> `NEXT_PUBLIC_API_URL` se **hornea en build** (ARG en el Dockerfile): el bundle del cliente
> lo necesita inyectado (si no, `lib/api.ts` cae a `http://localhost:4000/api`).

### Build + deploy (modelo vigente)
```bash
cd /opt/lyai/app/Canguro/Canguro
docker build -f infra/docker/web.Dockerfile -t canguro-web:img .
docker rm -f canguro-web
docker run -d --name canguro-web --network master_network --restart unless-stopped \
  -e NODE_ENV=production -e NEXT_PUBLIC_API_URL=https://canguro.lyai.es/api \
  canguro-web:img
```
Ventaja: un `pnpm build` en el working dir **ya no afecta** a producción. Coste: rebuild de imagen por deploy (lo normal). Tip: probar la imagen en un contenedor temporal antes de reemplazar el vivo.

---

## Modelo ANTERIOR (deprecado) — bind mount + `next start`

> Hasta el 8-jun-2026 el contenedor era `node:20` con bind mount `/opt/lyai/app/Canguro/Canguro → /repo`
> y cmd `node_modules/.bin/next start -p 3000`. Se documenta porque sigue siendo válido como
> **recuperación de emergencia** y porque explica el incidente. **No es el modelo vigente.**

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

## ✅ Arreglo DURABLE — APLICADO (8-jun-2026)

El modelo "bind-mount + `next start`" era frágil porque acoplaba el proceso al disco vivo.
**Ya migrado** a la imagen autocontenida descrita en "Modelo de despliegue ACTUAL" (arriba):
`infra/docker/web.Dockerfile` (deps + `.next` baked, `NEXT_PUBLIC_API_URL` horneada).

Resultado: `pnpm build` en el working dir **ya no afecta** a producción; sin dependencia de
rutas del host; reinicios reproducibles. La causa raíz del incidente queda eliminada.

---

*Runbook creado 2026-06-08 tras el incidente de pérdida de formato + caída (causa: `pnpm build` en el dir montado y desajuste de la ruta del bind mount).*
