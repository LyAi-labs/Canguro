import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CRIMINAL_RECORD_MAX_AGE_MONTHS, type CriminalRecordDto } from '@canguro/shared';
import { PrismaService } from '../prisma/prisma.service';
import { TrustService } from '../trust/trust.service';

// Vigencia del resultado tras la emisión del certificado penal: 90 días.
const CRIMINAL_RECORD_VALIDITY_DAYS = 90;

/**
 * Servicio de VERIFICACIÓN (KYC + certificado penal). Ver PRD §12.
 *
 * CRÍTICO RGPD: NUNCA se almacena el PDF del certificado penal. Se persiste
 * únicamente el RESULTADO en el modelo `Verification` (type=CRIMINAL_RECORD):
 * status, issuedAt, expiresAt y `reference` = CSV (código seguro de verificación).
 * El CSV permite re-comprobar el certificado en la sede del Ministerio sin
 * conservar el documento, minimizando el dato (privacy by design).
 */
@Injectable()
export class VerificationService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly trust: TrustService,
  ) {}

  /** Devuelve el perfil de canguro del usuario o lanza si no existe. */
  private async requireSitter(userId: string) {
    const sitter = await this.prisma.client.sitterProfile.findUnique({ where: { userId } });
    if (!sitter) throw new ForbiddenException('No tienes perfil de canguro');
    return sitter;
  }

  /**
   * Inicia el flujo de verificación de identidad (KYC).
   *
   * STUB: aquí se integra Stripe Identity creando una VerificationSession real
   * (`stripe.identity.verificationSessions.create`) y devolviendo su `url`.
   * No se realiza la llamada todavía: Stripe Identity tiene coste por verificación,
   * y procesar lotes de KYC requiere autorización de costes TIER 1 (≥ $0.10).
   */
  async startIdentity(userId: string) {
    const sitter = await this.requireSitter(userId);

    // Registramos/actualizamos la verificación de identidad en estado PENDING.
    const existing = await this.prisma.client.verification.findFirst({
      where: { sitterId: sitter.id, type: 'IDENTITY' },
    });
    if (existing) {
      await this.prisma.client.verification.update({
        where: { id: existing.id },
        data: { status: 'PENDING', provider: 'stripe_identity' },
      });
    } else {
      await this.prisma.client.verification.create({
        data: {
          sitterId: sitter.id,
          type: 'IDENTITY',
          status: 'PENDING',
          provider: 'stripe_identity',
        },
      });
    }

    return { provider: 'stripe_identity', sessionUrl: '<stub:stripe_identity_session_url>' };
  }

  /**
   * Alta del certificado penal por parte del canguro.
   * Recibe el CSV (reference) y la fecha de emisión; valida vigencia y persiste
   * SOLO el resultado en estado IN_REVIEW (revisión manual del admin).
   */
  async submitCriminalRecord(userId: string, dto: CriminalRecordDto) {
    const sitter = await this.requireSitter(userId);

    // Vigencia del certificado al subirlo: no puede tener más de N meses.
    const maxAge = new Date();
    maxAge.setMonth(maxAge.getMonth() - CRIMINAL_RECORD_MAX_AGE_MONTHS);
    if (dto.issuedAt < maxAge) {
      throw new BadRequestException(
        `El certificado debe haberse emitido en los últimos ${CRIMINAL_RECORD_MAX_AGE_MONTHS} meses`,
      );
    }
    if (dto.issuedAt > new Date()) {
      throw new BadRequestException('La fecha de emisión no puede ser futura');
    }

    // expiresAt = issuedAt + 90 días (caducidad del resultado en la plataforma).
    const expiresAt = new Date(dto.issuedAt);
    expiresAt.setDate(expiresAt.getDate() + CRIMINAL_RECORD_VALIDITY_DAYS);

    const existing = await this.prisma.client.verification.findFirst({
      where: { sitterId: sitter.id, type: 'CRIMINAL_RECORD' },
    });

    // Persistimos SOLO el resultado: reference=CSV, issuedAt, expiresAt. Nunca el PDF.
    const verification = existing
      ? await this.prisma.client.verification.update({
          where: { id: existing.id },
          data: {
            status: 'IN_REVIEW',
            provider: 'mjusticia',
            reference: dto.reference,
            issuedAt: dto.issuedAt,
            expiresAt,
          },
        })
      : await this.prisma.client.verification.create({
          data: {
            sitterId: sitter.id,
            type: 'CRIMINAL_RECORD',
            status: 'IN_REVIEW',
            provider: 'mjusticia',
            reference: dto.reference,
            issuedAt: dto.issuedAt,
            expiresAt,
          },
        });

    // Auditoría: registramos el envío del certificado (trazabilidad RGPD).
    await this.prisma.client.auditLog.create({
      data: {
        actorId: userId,
        action: 'submit_criminal_record',
        targetType: 'Verification',
        targetId: verification.id,
        metadata: { sitterId: sitter.id, issuedAt: dto.issuedAt, expiresAt },
      },
    });

    return { id: verification.id, status: verification.status, expiresAt };
  }

  /**
   * Aprobación por un admin de una verificación concreta del canguro.
   * Marca la Verification como VERIFIED y, si IDENTITY y CRIMINAL_RECORD están
   * ambas VERIFIED (y el penal vigente), activa el SitterProfile.
   */
  async approve(adminUserId: string, sitterId: string, type: string) {
    const sitter = await this.prisma.client.sitterProfile.findUnique({
      where: { id: sitterId },
      include: { verifications: true },
    });
    if (!sitter) throw new NotFoundException('Canguro no encontrado');

    const verification = sitter.verifications.find((v) => v.type === type);
    if (!verification) throw new NotFoundException('Verificación no encontrada');

    await this.prisma.client.verification.update({
      where: { id: verification.id },
      data: { status: 'VERIFIED' },
    });

    // Recalculamos verificaciones tras la aprobación.
    const verifications = await this.prisma.client.verification.findMany({
      where: { sitterId: sitter.id },
    });
    const identityOk = verifications.some(
      (v) => v.type === 'IDENTITY' && v.status === 'VERIFIED',
    );
    const criminalOk = verifications.some(
      (v) =>
        v.type === 'CRIMINAL_RECORD' &&
        v.status === 'VERIFIED' &&
        (!v.expiresAt || v.expiresAt > new Date()),
    );

    // Solo se activa el canguro cuando identidad y penal vigente están verificados.
    let status = sitter.status;
    if (identityOk && criminalOk) {
      const updated = await this.prisma.client.sitterProfile.update({
        where: { id: sitter.id },
        data: { status: 'ACTIVE' },
      });
      status = updated.status;
    }

    // Recalcula el Trust Score con las nuevas señales de verificación.
    await this.trust.recomputeForSitter(sitter.id);

    // Auditoría: acceso/gestión de datos sensibles del certificado penal.
    await this.prisma.client.auditLog.create({
      data: {
        actorId: adminUserId,
        action: 'access_criminal_record',
        targetType: 'Verification',
        targetId: verification.id,
        metadata: { sitterId: sitter.id, type, approved: true },
      },
    });

    return { sitterId: sitter.id, type, status, identityOk, criminalOk };
  }

  /** Estado de las verificaciones del canguro autenticado (sin datos sensibles). */
  async getMine(userId: string) {
    const sitter = await this.requireSitter(userId);

    const verifications = await this.prisma.client.verification.findMany({
      where: { sitterId: sitter.id },
      select: {
        type: true,
        status: true,
        issuedAt: true,
        expiresAt: true,
        updatedAt: true,
      },
      orderBy: { type: 'asc' },
    });

    return { sitterId: sitter.id, status: sitter.status, verifications };
  }
}
