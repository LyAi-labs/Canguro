import { PrismaClient } from '@prisma/client';

// Singleton para evitar múltiples conexiones en dev (hot-reload).
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

export * from '@prisma/client';

/**
 * Helpers PostGIS — Prisma no soporta geography de forma nativa, así que
 * leemos/escribimos los puntos vía SQL raw.
 */

/** Fija el punto exacto y el difuminado (rejilla ~400 m) de un canguro. */
export async function setSitterLocation(
  sitterId: string,
  lat: number,
  lng: number,
  gridMeters = 400,
): Promise<void> {
  // approx = centroide de la celda de rejilla de `gridMeters` (privacidad).
  await prisma.$executeRaw`
    UPDATE "SitterProfile"
    SET
      "locationGeom" = ST_SetSRID(ST_MakePoint(${lng}, ${lat}), 4326)::geography,
      "approxGeom" = ST_SetSRID(
        ST_SnapToGrid(ST_MakePoint(${lng}, ${lat}), ${gridMeters / 111320.0}),
        4326
      )::geography
    WHERE "id" = ${sitterId}::uuid
  `;
}

export interface SitterGeoResult {
  id: string;
  userId: string;
  hourlyRate: number;
  trustScore: number;
  ratingAvg: number;
  ratingCount: number;
  distanceMeters: number;
  lat: number; // approx
  lng: number; // approx
}

/**
 * Búsqueda geográfica de canguros activos dentro de un radio.
 * Devuelve la ubicación APROXIMADA (difuminada) — nunca la exacta.
 */
export async function searchSittersByRadius(params: {
  lat: number;
  lng: number;
  radiusMeters: number;
  limit?: number;
}): Promise<SitterGeoResult[]> {
  const { lat, lng, radiusMeters, limit = 100 } = params;
  return prisma.$queryRaw<SitterGeoResult[]>`
    SELECT
      s."id",
      s."userId",
      s."hourlyRate",
      s."trustScore",
      s."ratingAvg",
      s."ratingCount",
      ST_Distance(
        s."approxGeom",
        ST_SetSRID(ST_MakePoint(${lng}, ${lat}), 4326)::geography
      ) AS "distanceMeters",
      ST_Y(s."approxGeom"::geometry) AS "lat",
      ST_X(s."approxGeom"::geometry) AS "lng"
    FROM "SitterProfile" s
    WHERE s."status" = 'ACTIVE'
      AND s."approxGeom" IS NOT NULL
      AND ST_DWithin(
        s."approxGeom",
        ST_SetSRID(ST_MakePoint(${lng}, ${lat}), 4326)::geography,
        ${radiusMeters}
      )
    ORDER BY "distanceMeters" ASC
    LIMIT ${limit}
  `;
}
