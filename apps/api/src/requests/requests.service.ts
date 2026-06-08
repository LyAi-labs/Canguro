import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { CareRequestDto } from '@canguro/shared';
import { PrismaService } from '../prisma/prisma.service';

/** Una petición OPEN cercana, tal como la ve un canguro en el feed. */
export interface OpenRequestGeoResult {
  id: string;
  familyId: string;
  startAt: Date;
  endAt: Date;
  childrenCount: number;
  ageGroups: number[];
  notes: string | null;
  budgetMax: number | null;
  expiresAt: Date;
  createdAt: Date;
  distanceMeters: number;
  lat: number; // approx (difuminada)
  lng: number;
}

@Injectable()
export class RequestsService {
  constructor(private readonly prisma: PrismaService) {}

  /** Crea una petición de cuidado (Modo B) para la familia autenticada. */
  async create(userId: string, dto: CareRequestDto) {
    const family = await this.prisma.client.familyProfile.findUnique({ where: { userId } });
    if (!family) throw new ForbiddenException('Necesitas un perfil de familia');

    const request = await this.prisma.client.careRequest.create({
      data: {
        familyId: family.id,
        startAt: dto.startAt,
        endAt: dto.endAt,
        childrenCount: dto.childrenCount,
        ageGroups: dto.ageGroups,
        notes: dto.notes,
        budgetMax: dto.budgetMax,
        // Vence a las 72h si no se cubre antes.
        expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 72),
      },
    });

    // Geo — Prisma no soporta geography, escribimos el punto vía SQL raw (igual que seed.ts).
    await this.prisma.client.$executeRaw`
      UPDATE "CareRequest"
      SET "approxGeom" = ST_SetSRID(ST_MakePoint(${dto.lng}, ${dto.lat}), 4326)::geography
      WHERE "id" = ${request.id}::uuid
    `;

    return request;
  }

  /**
   * Lista peticiones OPEN no vencidas dentro de un radio (ubicación difuminada).
   * Pensado para el feed del canguro.
   */
  async listOpenNearby(params: { lat: number; lng: number; radiusMeters: number }) {
    const { lat, lng, radiusMeters } = params;
    return this.prisma.client.$queryRaw<OpenRequestGeoResult[]>`
      SELECT
        r."id",
        r."familyId",
        r."startAt",
        r."endAt",
        r."childrenCount",
        r."ageGroups",
        r."notes",
        r."budgetMax",
        r."expiresAt",
        r."createdAt",
        ST_Distance(
          r."approxGeom",
          ST_SetSRID(ST_MakePoint(${lng}, ${lat}), 4326)::geography
        ) AS "distanceMeters",
        ST_Y(r."approxGeom"::geometry) AS "lat",
        ST_X(r."approxGeom"::geometry) AS "lng"
      FROM "CareRequest" r
      WHERE r."status" = 'OPEN'
        AND r."expiresAt" > NOW()
        AND r."approxGeom" IS NOT NULL
        AND ST_DWithin(
          r."approxGeom",
          ST_SetSRID(ST_MakePoint(${lng}, ${lat}), 4326)::geography,
          ${radiusMeters}
        )
      ORDER BY "distanceMeters" ASC
      LIMIT 100
    `;
  }

  /** El canguro autenticado se postula a una petición OPEN. */
  async apply(userId: string, requestId: string, message?: string, proposedRate?: number) {
    const sitter = await this.prisma.client.sitterProfile.findUnique({ where: { userId } });
    if (!sitter) throw new ForbiddenException('No tienes perfil de canguro');
    // Solo canguros activos (verificados) pueden postularse.
    if (sitter.status !== 'ACTIVE') {
      throw new BadRequestException('Tu perfil aún no está activo para postularse');
    }

    const request = await this.prisma.client.careRequest.findUnique({ where: { id: requestId } });
    if (!request) throw new NotFoundException('Petición no encontrada');
    if (request.status !== 'OPEN') throw new BadRequestException('La petición ya no está abierta');

    // unique(requestId, sitterId): re-postularse devuelve conflicto controlado.
    const existing = await this.prisma.client.requestApplication.findUnique({
      where: { requestId_sitterId: { requestId, sitterId: sitter.id } },
    });
    if (existing) throw new BadRequestException('Ya te has postulado a esta petición');

    return this.prisma.client.requestApplication.create({
      data: {
        requestId,
        sitterId: sitter.id,
        message,
        proposedRate,
        status: 'applied',
      },
    });
  }

  /**
   * La familia acepta una candidatura: marca la application como accepted y la
   * petición como MATCHED. No crea la reserva aquí.
   */
  async acceptApplication(userId: string, requestId: string, applicationId: string) {
    const request = await this.prisma.client.careRequest.findUnique({
      where: { id: requestId },
      include: { family: true },
    });
    if (!request) throw new NotFoundException('Petición no encontrada');
    if (request.family.userId !== userId) throw new ForbiddenException('No es tu petición');
    if (request.status !== 'OPEN') throw new BadRequestException('La petición ya no está abierta');

    const application = await this.prisma.client.requestApplication.findUnique({
      where: { id: applicationId },
    });
    if (!application || application.requestId !== requestId) {
      throw new NotFoundException('Candidatura no encontrada');
    }

    // Transacción: acepta esta candidatura, rechaza el resto y matchea la petición.
    const [accepted] = await this.prisma.client.$transaction([
      this.prisma.client.requestApplication.update({
        where: { id: applicationId },
        data: { status: 'accepted' },
      }),
      this.prisma.client.requestApplication.updateMany({
        where: { requestId, id: { not: applicationId }, status: 'applied' },
        data: { status: 'declined' },
      }),
      this.prisma.client.careRequest.update({
        where: { id: requestId },
        data: { status: 'MATCHED' },
      }),
    ]);

    // TODO: enlazar con BookingsService para crear la reserva a partir de esta petición
    // (familyId = request.familyId, sitterId = application.sitterId, requestId = request.id).
    return accepted;
  }

  /** Peticiones de la familia o candidaturas del canguro autenticado. */
  async listMine(userId: string) {
    const [family, sitter] = await Promise.all([
      this.prisma.client.familyProfile.findUnique({ where: { userId } }),
      this.prisma.client.sitterProfile.findUnique({ where: { userId } }),
    ]);

    if (family) {
      // Vista familia: sus peticiones con las candidaturas recibidas.
      return this.prisma.client.careRequest.findMany({
        where: { familyId: family.id },
        orderBy: { createdAt: 'desc' },
        include: { applications: true },
      });
    }

    if (sitter) {
      // Vista canguro: sus candidaturas con la petición asociada.
      return this.prisma.client.requestApplication.findMany({
        where: { sitterId: sitter.id },
        orderBy: { createdAt: 'desc' },
        include: { request: true },
      });
    }

    return [];
  }
}
