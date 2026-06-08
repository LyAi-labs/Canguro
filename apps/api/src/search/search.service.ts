import { Injectable } from '@nestjs/common';
import { searchSittersByRadius } from '@canguro/database';
import {
  rankCandidates,
  type MatchCandidate,
  type MatchQuery,
  type SearchDto,
} from '@canguro/shared';
import { PrismaService } from '../prisma/prisma.service';

export interface SearchResultItem {
  sitterId: string;
  firstName: string;
  avatarUrl: string | null;
  headline: string | null;
  hourlyRate: number;
  trustScore: number;
  trustLevel: string;
  ratingAvg: number;
  ratingCount: number;
  badges: string[];
  distanceMeters: number;
  lat: number; // aproximada (difuminada)
  lng: number;
  score: number;
}

@Injectable()
export class SearchService {
  constructor(private readonly prisma: PrismaService) {}

  async search(dto: SearchDto): Promise<SearchResultItem[]> {
    // 1. Prefiltro geográfico vía PostGIS (ubicación difuminada).
    const geo = await searchSittersByRadius({
      lat: dto.lat,
      lng: dto.lng,
      radiusMeters: dto.radiusMeters,
      limit: dto.limit,
    });
    if (geo.length === 0) return [];

    // 2. Carga datos de perfil + verificaciones para los candidatos.
    const ids = geo.map((g) => g.id);
    const sitters = await this.prisma.client.sitterProfile.findMany({
      where: { id: { in: ids } },
      include: {
        user: { select: { firstName: true, avatarUrl: true } },
        badges: { select: { code: true } },
        verifications: { select: { type: true, status: true, expiresAt: true } },
      },
    });
    const byId = new Map(sitters.map((s) => [s.id, s]));

    // 3. Construye candidatos para el algoritmo de matching.
    const query: MatchQuery = {
      ageGroups: dto.ageGroups,
      languages: dto.languages,
      budgetMaxPerHour: dto.maxRate,
      maxRadiusMeters: dto.radiusMeters,
      requestedSlotAvailable: true,
    };

    const candidates: MatchCandidate[] = [];
    for (const g of geo) {
      const s = byId.get(g.id);
      if (!s) continue;
      const criminalValid = s.verifications.some(
        (v) => v.type === 'CRIMINAL_RECORD' && v.status === 'VERIFIED' && (!v.expiresAt || v.expiresAt > new Date()),
      );
      candidates.push({
        sitterId: s.id,
        distanceMeters: Math.round(g.distanceMeters),
        trustScore: s.trustScore,
        experienceYears: s.experienceYears,
        ageGroups: s.ageGroups,
        languages: s.languages,
        hourlyRate: s.hourlyRate,
        available: true, // TODO: cruzar con disponibilidad para la franja pedida
        affinity: 0,
        criminalRecordValid: criminalValid,
      });
    }

    // 4. Rankea (excluye sin certificado penal) y enriquece para el mapa.
    const ranked = rankCandidates(candidates, query);
    const geoById = new Map(geo.map((g) => [g.id, g]));

    return ranked.map((r) => {
      const s = byId.get(r.sitterId)!;
      const g = geoById.get(r.sitterId)!;
      return {
        sitterId: s.id,
        firstName: s.user.firstName,
        avatarUrl: s.user.avatarUrl,
        headline: s.headline,
        hourlyRate: s.hourlyRate,
        trustScore: s.trustScore,
        trustLevel: s.trustLevel,
        ratingAvg: s.ratingAvg,
        ratingCount: s.ratingCount,
        badges: s.badges.map((b) => b.code),
        distanceMeters: r.distanceMeters,
        lat: g.lat,
        lng: g.lng,
        score: Math.round(r.score * 1000) / 1000,
      };
    });
  }
}
