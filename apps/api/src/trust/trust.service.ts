import { Injectable } from '@nestjs/common';
import { computeTrustScore, trustLevel, type TrustSignals } from '@canguro/shared';
import { PrismaService } from '../prisma/prisma.service';

/**
 * Recalcula el Trust Score de un canguro a partir de señales de la BD.
 * Se llama tras eventos relevantes (verificación, reserva completada, reseña).
 */
@Injectable()
export class TrustService {
  constructor(private readonly prisma: PrismaService) {}

  async recomputeForSitter(sitterId: string): Promise<number> {
    const sitter = await this.prisma.client.sitterProfile.findUnique({
      where: { id: sitterId },
      include: { verifications: true },
    });
    if (!sitter) return 0;

    const has = (type: string, status = 'VERIFIED') =>
      sitter.verifications.some((v) => v.type === type && v.status === status);

    const criminalValid = sitter.verifications.some(
      (v) =>
        v.type === 'CRIMINAL_RECORD' &&
        v.status === 'VERIFIED' &&
        (!v.expiresAt || v.expiresAt > new Date()),
    );

    const referencesVerified = sitter.verifications.filter(
      (v) => v.type === 'REFERENCE' && v.status === 'VERIFIED',
    ).length;

    const monthsActive = Math.max(
      0,
      Math.round((Date.now() - sitter.createdAt.getTime()) / (1000 * 60 * 60 * 24 * 30)),
    );

    const signals: TrustSignals = {
      emailVerified: has('EMAIL'),
      phoneVerified: has('PHONE'),
      identityVerified: has('IDENTITY'),
      criminalRecordValid: criminalValid,
      firstAid: sitter.hasFirstAid,
      referencesVerified,
      meetGreetsCompleted: 0, // se incrementará con eventos de booking
      completedBookings: sitter.completedBookings,
      ratingAvg: sitter.ratingAvg,
      ratingCount: sitter.ratingCount,
      monthsActive,
      responseRate: 0.9,
      cancellations: 0,
      noShows: 0,
      reports: 0,
    };

    const score = computeTrustScore(signals);
    const level = trustLevel(score);

    await this.prisma.client.sitterProfile.update({
      where: { id: sitterId },
      data: { trustScore: score, trustLevel: level },
    });

    return score;
  }
}
