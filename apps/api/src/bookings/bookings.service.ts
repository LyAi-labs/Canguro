import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { computePrice, type CreateBookingDto } from '@canguro/shared';
import type { BookingStatus } from '@canguro/database';
import { PrismaService } from '../prisma/prisma.service';
import { TrustService } from '../trust/trust.service';

@Injectable()
export class BookingsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly trust: TrustService,
  ) {}

  async create(userId: string, dto: CreateBookingDto) {
    const family = await this.prisma.client.familyProfile.findUnique({ where: { userId } });
    if (!family) throw new ForbiddenException('Necesitas un perfil de familia');

    const sitter = await this.prisma.client.sitterProfile.findUnique({
      where: { id: dto.sitterId },
      include: { verifications: true },
    });
    if (!sitter) throw new NotFoundException('Canguro no encontrado');

    // GATE DE SEGURIDAD: sin certificado penal vigente no se puede reservar.
    const criminalValid = sitter.verifications.some(
      (v) =>
        v.type === 'CRIMINAL_RECORD' &&
        v.status === 'VERIFIED' &&
        (!v.expiresAt || v.expiresAt > new Date()),
    );
    if (sitter.status !== 'ACTIVE' || !criminalValid) {
      throw new BadRequestException('Este canguro aún no está verificado para aceptar reservas');
    }

    const price = computePrice(sitter.hourlyRate, dto.startAt, dto.endAt);
    if (price.hours <= 0) throw new BadRequestException('Duración inválida');

    const booking = await this.prisma.client.booking.create({
      data: {
        familyId: family.id,
        sitterId: sitter.id,
        requestId: dto.requestId,
        status: 'REQUESTED',
        startAt: dto.startAt,
        endAt: dto.endAt,
        childrenCount: dto.childrenCount,
        ageGroups: dto.ageGroups,
        address: dto.address, // TODO: cifrar a nivel app antes de persistir
        hourlyRate: sitter.hourlyRate,
        hours: price.hours,
        subtotal: price.subtotal,
        familyFee: price.familyFee,
        sitterFee: price.sitterFee,
        total: price.total,
        sitterPayout: price.sitterPayout,
        payment: {
          create: {
            status: 'REQUIRES_PAYMENT',
            amount: price.total,
            applicationFee: price.platformRevenue,
          },
        },
      },
      include: { payment: true },
    });

    return booking;
  }

  async listMine(userId: string) {
    const [family, sitter] = await Promise.all([
      this.prisma.client.familyProfile.findUnique({ where: { userId } }),
      this.prisma.client.sitterProfile.findUnique({ where: { userId } }),
    ]);

    return this.prisma.client.booking.findMany({
      where: {
        OR: [
          family ? { familyId: family.id } : undefined,
          sitter ? { sitterId: sitter.id } : undefined,
        ].filter(Boolean) as object[],
      },
      orderBy: { startAt: 'desc' },
      include: { payment: true },
    });
  }

  /** Transición de estado validada (máquina de estados de la reserva). */
  async transition(userId: string, bookingId: string, to: BookingStatus, reason?: string) {
    const booking = await this.prisma.client.booking.findUnique({
      where: { id: bookingId },
      include: { sitter: true, family: true },
    });
    if (!booking) throw new NotFoundException();

    const isSitter = booking.sitter.userId === userId;
    const isFamily = booking.family.userId === userId;
    if (!isSitter && !isFamily) throw new ForbiddenException();

    const allowed: Record<BookingStatus, BookingStatus[]> = {
      REQUESTED: ['ACCEPTED', 'CANCELLED'],
      ACCEPTED: ['MEET_GREET', 'CONFIRMED', 'CANCELLED'],
      MEET_GREET: ['CONFIRMED', 'CANCELLED'],
      CONFIRMED: ['IN_PROGRESS', 'CANCELLED'],
      IN_PROGRESS: ['COMPLETED', 'DISPUTED'],
      COMPLETED: [],
      CANCELLED: [],
      DISPUTED: ['COMPLETED', 'CANCELLED'],
    };
    if (!allowed[booking.status].includes(to)) {
      throw new BadRequestException(`Transición no permitida: ${booking.status} → ${to}`);
    }

    // Reglas de quién puede hacer qué.
    if (to === 'ACCEPTED' && !isSitter) throw new ForbiddenException('Solo el canguro acepta');

    const data: { status: BookingStatus; cancelledBy?: string; cancelReason?: string } = {
      status: to,
    };
    if (to === 'CANCELLED') {
      data.cancelledBy = userId;
      data.cancelReason = reason;
    }

    const updated = await this.prisma.client.booking.update({
      where: { id: bookingId },
      data,
    });

    // Al completar: incrementa contador y recalcula Trust Score; programa liberación del payout.
    if (to === 'COMPLETED') {
      await this.prisma.client.sitterProfile.update({
        where: { id: booking.sitterId },
        data: { completedBookings: { increment: 1 } },
      });
      await this.prisma.client.payment.updateMany({
        where: { bookingId },
        data: {
          status: 'HELD',
          heldUntil: new Date(Date.now() + 1000 * 60 * 60 * 24), // 24h ventana disputa
        },
      });
      await this.trust.recomputeForSitter(booking.sitterId);
    }

    return updated;
  }
}
