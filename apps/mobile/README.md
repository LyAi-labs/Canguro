# @canguro/mobile

App móvil de **Canguro** (iOS / Android) construida con **Expo** + **expo-router**.
Marketplace de canguros de confianza para Cataluña.

## Stack

- **Expo SDK 51** (React Native 0.74, React 18)
- **expo-router** (file-based routing, typed routes)
- **@canguro/shared** (`workspace:*`) — DTOs y tipos zod compartidos con la API y la web
- TypeScript estricto

## Estructura

```
app/
  _layout.tsx     Stack raíz + tema (header crema, contenido crema)
  index.tsx       Pantalla de bienvenida con CTAs "Buscar canguro" / "Soy canguro"
  buscar.tsx      Lista de canguros (consume POST /search de la API)
lib/
  api.ts          Cliente fetch (espejo del de la web, adaptado a RN/Expo)
theme.ts          Paleta de marca: coral / teal / crema + spacing + radios
```

## Paleta de marca

| Token   | Hex       | Uso                          |
| ------- | --------- | ---------------------------- |
| coral   | `#FF6F61` | Primario, CTA principal      |
| teal    | `#2BA9A4` | Secundario, confianza        |
| cream   | `#FFF6EC` | Fondo                        |
| ink     | `#2A2724` | Texto principal              |

## Configuración

La URL de la API se lee, por orden de prioridad:

1. `EXPO_PUBLIC_API_URL` (recomendado en Expo, se inlinea en build)
2. `NEXT_PUBLIC_API_URL` (compat con el `.env` compartido del monorepo)
3. `extra.apiUrl` de `app.json` (fallback de desarrollo: `http://localhost:4000`)

Crea un `.env` en este directorio (no se commitea):

```bash
EXPO_PUBLIC_API_URL=http://localhost:4000
```

> En dispositivo físico, `localhost` apunta al teléfono. Usa la IP LAN de tu
> máquina (p. ej. `http://192.168.1.20:4000`).

## Desarrollo

```bash
pnpm install                 # desde la raíz del monorepo
pnpm --filter @canguro/mobile dev   # abre Expo Dev Tools
# o dentro de apps/mobile:
pnpm dev
```

Pulsa `i` (iOS), `a` (Android) o escanea el QR con Expo Go.

## Pendiente (TODO)

- [ ] **Mapa nativo**: integrar `expo-location` + `react-native-maps` (o
      `@rnmapbox/maps`) en `buscar.tsx`, pintando los resultados como pines
      sobre la ubicación difuminada. Actualmente usa una ubicación fija
      (Plaça de Catalunya) y muestra solo la lista.
- [ ] **Auth**: flujo "Soy canguro" (registro + perfil + KYC) y persistencia
      del `accessToken` con `expo-secure-store`, inyectándolo en `lib/api.ts`.
- [ ] Filtros de búsqueda (franja horaria, idiomas, grupos de edad, tarifa máx).
- [ ] Pantalla de perfil de canguro y flujo de reserva.
- [ ] Design tokens compartidos (mover `theme.ts` a `@canguro/shared`).
```
