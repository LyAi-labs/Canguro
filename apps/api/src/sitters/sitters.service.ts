import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { setSitterLocation } from '@canguro/database';
import type { AvailabilitySlotDto, SitterProfileDto } from '@canguro/shared';
import { PrismaService } from '../prisma/prisma.service';
import { TrustService } from '../trust/trust.service';

@Injectable()
export class SittersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly trust: TrustService,
  ) {}

  /** Perfil público de un canguro (con badges y resumen de verificaciones). */
  async getPublicProfile(id: string) {
    const sitter = await this.prisma.client.sitterProfile.findUnique({
      where: { id },
      include: {
        user: { select: { firstName: true, avatarUrl: true, locale: true } },
        badges: true,
        verifications: { select: { type: true, status: true, expiresAt: true } },
        availability: true,
      },
    });
    if (!sitter) throw new NotFoundException('Canguro no encontrado');

    const criminalValid = sitter.verifications.some(
      (v) => v.type === 'CRIMINAL_RECORD' && v.status === 'VERIFIED' && (!v.expiresAt || v.expiresAt > new Date()),
    );

    // No exponemos ubicación exacta ni datos sensibles.
    return {
      id: sitter.id,
      firstName: sitter.user.firstName,
      avatarUrl: sitter.user.avatarUrl,
      headline: sitter.headline,
      bio: sitter.bio,
      hourlyRate: sitter.hourlyRate,
      experienceYears: sitter.experienceYears,
      ageGroups: sitter.ageGroups,
      languages: sitter.languages,
      education: sitter.education,
      hasFirstAid: sitter.hasFirstAid,
      attributes: sitter.attributes,
      city: sitter.city,
      neighborhood: sitter.neighborhood,
      trustScore: sitter.trustScore,
      trustLevel: sitter.trustLevel,
      ratingAvg: sitter.ratingAvg,
      ratingCount: sitter.ratingCount,
      completedBookings: sitter.completedBookings,
      badges: sitter.badges.map((b) => b.code),
      criminalRecordValid: criminalValid,
      availability: sitter.availability,
    };
  }

  /** Crea/actualiza el perfil del canguro autenticado. */
  async upsertOwnProfile(userId: string, dto: SitterProfileDto) {
    const user = await this.prisma.client.user.findUnique({
      where: { id: userId },
      include: { sitterProfile: true },
    });
    if (!user) throw new NotFoundException();

    const sitter = await this.prisma.client.sitterProfile.upsert({
      where: { userId },
      create: {
        userId,
        headline: dto.headline,
        bio: dto.bio,
        hourlyRate: dto.hourlyRate,
        experienceYears: dto.experienceYears,
        ageGroups: dto.ageGroups,
        languages: dto.languages,
        education: dto.education,
        hasFirstAid: dto.hasFirstAid,
        attributes: dto.attributes,
        city: dto.city,
        neighborhood: dto.neighborhood,
        postalCode: dto.postalCode,
      },
      update: {
        headline: dto.headline,
        bio: dto.bio,
        hourlyRate: dto.hourlyRate,
        experienceYears: dto.experienceYears,
        ageGroups: dto.ageGroups,
        languages: dto.languages,
        education: dto.education,
        hasFirstAid: dto.hasFirstAid,
        attributes: dto.attributes,
        city: dto.city,
        neighborhood: dto.neighborhood,
        postalCode: dto.postalCode,
      },
    });

    // Guarda ubicación exacta + difuminada (PostGIS).
    await setSitterLocation(sitter.id, dto.lat, dto.lng);
    await this.trust.recomputeForSitter(sitter.id);

    return { id: sitter.id, status: sitter.status };
  }

  /** Reemplaza la disponibilidad semanal del canguro. */
  async setAvailability(userId: string, slots: AvailabilitySlotDto[]) {
    const sitter = await this.prisma.client.sitterProfile.findUnique({ where: { userId } });
    if (!sitter) throw new ForbiddenException('No tienes perfil de canguro');

    await this.prisma.client.$transaction([
      this.prisma.client.availability.deleteMany({ where: { sitterId: sitter.id } }),
      this.prisma.client.availability.createMany({
        data: slots.map((s) => ({ ...s, sitterId: sitter.id })),
      }),
    ]);
    return { count: slots.length };
  }
}
