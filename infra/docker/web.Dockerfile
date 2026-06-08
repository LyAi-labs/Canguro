# Build Next.js web (monorepo pnpm).
FROM node:20-alpine AS base
RUN corepack enable
WORKDIR /app

FROM base AS build
# NEXT_PUBLIC_* se inyecta en el bundle del cliente en tiempo de build.
# Sin esto, lib/api.ts cae a http://localhost:4000/api y rompe en producción.
ARG NEXT_PUBLIC_API_URL=https://canguro.lyai.es/api
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
COPY pnpm-workspace.yaml package.json turbo.json ./
COPY packages ./packages
COPY apps/web ./apps/web
RUN pnpm install --frozen-lockfile=false
# @canguro/shared expone dist/ (main: ./dist/index.js) → compilarlo antes del web.
RUN pnpm --filter @canguro/shared build
RUN pnpm --filter @canguro/web build

FROM base AS runtime
ENV NODE_ENV=production
ENV NEXT_PUBLIC_API_URL=https://canguro.lyai.es/api
COPY --from=build /app /app
WORKDIR /app/apps/web
EXPOSE 3000
CMD ["pnpm", "start"]
