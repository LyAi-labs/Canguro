import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { ReviewDto } from '@canguro/shared';
import { ReviewDirection } from '@canguro/database';
import { PrismaService } from '../prisma/prisma.service';
import { TrustService } from '../trust/trust.service';

/** Ventana tras la cual una reseña se publica aunque la contraparte no haya respondido (double-blind). */
const REVIEW_BLIND_WINDOW_DAYS = 14;

@Injectable()
export class ReviewsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly trust: TrustService,
  ) {}

  /**
   * Crea una reseña sobre una Booking COMPLETED.
   * Solo el participante (familia o canguro) puede reseñar; la dirección se infiere de su rol.
   * Se crea con published=false. Si la contraparte ya reseñó, se publican ambas (double-blind).
   */
  async create(userId: string, dto: ReviewDto) {
    const booking = await this.prisma.client.booking.findUnique({
      where: { id: dto.bookingId },
      include: { sitter: true, family: true },
    });
    if (!booking) throw new NotFoundException('Reserva no encontrada');
    if (booking.status !== 'COMPLETED') {
      throw new BadRequestException('Solo puedes reseñar reservas completadas');
    }

    // Verificación de autoría: el usuario debe haber participado en la reserva.
    const isSitter = booking.sitter.userId === userId;
    const isFamily = booking.family.userId === userId;
    if (!isSitter && !isFamily) {
      throw new ForbiddenException('No participaste en esta reserva');
    }

    // La dirección y el sujeto se derivan del rol del autor.
    const direction = isFamily
      ? ReviewDirection.FAMILY_TO_SITTER
      : ReviewDirection.SITTER_TO_FAMILY;
    const subjectId = isFamily ? booking.sitter.userId : booking.family.userId;

    // Una reseña por dirección y reserva (refuerza el @@unique del schema).
    const existing = await this.prisma.client.review.findUnique({
      where: { bookingId_direction: { bookingId: booking.id, direction } },
    });
    if (existing) throw new BadRequestException('Ya has reseñado esta reserva');

    const review = await this.prisma.client.review.create({
      data: {
        bookingId: booking.id,
        authorId: userId,
        subjectId,
        direction,
        rating: dto.rating,
        publicText: dto.publicText,
        privateStructured: dto.privateStructured,
        published: false,
      },
    });

    // Double-blind: si ya existen ambas direcciones, se publican las dos.
    const reviews = await this.prisma.client.review.findMany({
      where: { bookingId: booking.id },
    });
    if (reviews.length === 2 && reviews.some((r) => !r.published)) {
      await this.publishBooking(booking.id);
    }

    return review;
  }

  /** Reseñas públicas (published=true) recibidas por un canguro. */
  async listForSitter(sitterId: string) {
    const sitter = await this.prisma.client.sitterProfile.findUnique({
      where: { id: sitterId },
    });
    if (!sitter) throw new NotFoundException('Canguro no encontrado');

    return this.prisma.client.review.findMany({
      where: {
        subjectId: sitter.userId,
        direction: ReviewDirection.FAMILY_TO_SITTER,
        published: true,
      },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        rating: true,
        publicText: true,
        createdAt: true,
      },
    });
  }

  /**
   * Publica reseñas cuya ventana de double-blind ha expirado (solo existe una dirección
   * y han pasado >= REVIEW_BLIND_WINDOW_DAYS). Pensado para ejecución periódica.
   * TODO: invocar desde un cron (p. ej. @nestjs/schedule, diario) — aún no programado.
   */
  async publishExpired() {
    const cutoff = new Date(Date.now() - REVIEW_BLIND_WINDOW_DAYS * 24 * 60 * 60 * 1000);

    const stale = await this.prisma.client.review.findMany({
      where: { published: false, createdAt: { lte: cutoff } },
    });

    let publishedCount = 0;
    for (const review of stale) {
      await this.publishReview(review.id);
      publishedCount += 1;
    }
    return { published: publishedCount };
  }

  /** Publica ambas reseñas de una reserva (cierre double-blind). */
  private async publishBooking(bookingId: string) {
    const reviews = await this.prisma.client.review.findMany({
      where: { bookingId, published: false },
    });
    for (const review of reviews) {
      await this.publishReview(review.id);
    }
  }

  /**
   * Marca una reseña como publicada. Si es family->canguro, recalcula
   * ratingAvg/ratingCount del SitterProfile y refresca el Trust Score.
   */
  private async publishReview(reviewId: string) {
    const review = await this.prisma.client.review.update({
      where: { id: reviewId },
      data: { published: true },
    });

    if (review.direction === ReviewDirection.FAMILY_TO_SITTER) {
      await this.refreshSitterRating(review.subjectId);
    }
    return review;
  }

  /** Recalcula la media/recuento de un canguro a partir de sus reseñas publicadas. */
  private async refreshSitterRating(sitterUserId: string) {
    const sitter = await this.prisma.client.sitterProfile.findUnique({
      where: { userId: sitterUserId },
    });
    if (!sitter) return;

    const agg = await this.prisma.client.review.aggregate({
      where: {
        subjectId: sitterUserId,
        direction: ReviewDirection.FAMILY_TO_SITTER,
        published: true,
      },
      _avg: { rating: true },
      _count: { rating: true },
    });

    await this.prisma.client.sitterProfile.update({
      where: { id: sitter.id },
      data: {
        ratingAvg: agg._avg.rating ?? 0,
        ratingCount: agg._count.rating,
      },
    });

    // El Trust Score depende de la reputación: recalcular tras actualizar la media.
    await this.trust.recomputeForSitter(sitter.id);
  }
}
