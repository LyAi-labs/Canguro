import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import type { MessageDto } from '@canguro/shared';
import { PrismaService } from '../prisma/prisma.service';

/**
 * FILTRO ANTI-CONTACTO (anti-desintermediación + seguridad).
 *
 * Mientras una conversación no esté respaldada por una reserva CONFIRMADA, no
 * permitimos intercambiar datos de contacto directos. Esto evita que familia y
 * canguro se salten la plataforma (perdiendo trazabilidad, pagos y garantías de
 * seguridad como el certificado penal). Una vez la reserva está confirmada el
 * canal es legítimo y dejamos pasar el texto íntegro.
 *
 * Bloqueamos: teléfonos españoles (9 dígitos, con o sin prefijo +34 / 0034) y
 * cualquier email. La sanitización ocurre ANTES de persistir, así nunca queda
 * el dato sensible en BD.
 */
const PHONE_RE = /(?:\+34|0034)?[\s.-]?(?:\b\d{3}[\s.-]?\d{3}[\s.-]?\d{3}\b|\b\d{9}\b)/g;
const EMAIL_RE = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;
const REDACTED = '[oculto]';

@Injectable()
export class MessagingService {
  constructor(private readonly prisma: PrismaService) {}

  /** Resuelve el perfil (familia o canguro) del usuario autenticado. */
  private async getProfiles(userId: string) {
    const [family, sitter] = await Promise.all([
      this.prisma.client.familyProfile.findUnique({ where: { userId } }),
      this.prisma.client.sitterProfile.findUnique({ where: { userId } }),
    ]);
    return { family, sitter };
  }

  /** Lista las conversaciones del usuario (como familia o como canguro). */
  async listConversations(userId: string) {
    const { family, sitter } = await this.getProfiles(userId);
    if (!family && !sitter) return [];

    return this.prisma.client.conversation.findMany({
      where: {
        OR: [
          family ? { familyId: family.id } : undefined,
          sitter ? { sitterId: sitter.id } : undefined,
        ].filter(Boolean) as object[],
      },
      orderBy: { lastMessageAt: 'desc' },
      include: {
        family: { include: { user: { select: { firstName: true, avatarUrl: true } } } },
        sitter: { include: { user: { select: { firstName: true, avatarUrl: true } } } },
        messages: { take: 1, orderBy: { createdAt: 'desc' } },
      },
    });
  }

  /** Verifica que el usuario participa en la conversación y la devuelve. */
  async assertParticipant(userId: string, conversationId: string) {
    const conversation = await this.prisma.client.conversation.findUnique({
      where: { id: conversationId },
      include: {
        family: { select: { userId: true } },
        sitter: { select: { userId: true } },
        booking: { select: { status: true } },
      },
    });
    if (!conversation) throw new NotFoundException('Conversación no encontrada');

    const isParticipant =
      conversation.family.userId === userId || conversation.sitter.userId === userId;
    if (!isParticipant) throw new ForbiddenException('No participas en esta conversación');

    return conversation;
  }

  /** Mensajes de una conversación, paginado simple por cursor temporal. */
  async listMessages(userId: string, conversationId: string, before?: string, limit = 30) {
    await this.assertParticipant(userId, conversationId);

    return this.prisma.client.message.findMany({
      where: {
        conversationId,
        ...(before ? { createdAt: { lt: new Date(before) } } : {}),
      },
      orderBy: { createdAt: 'desc' },
      take: Math.min(Math.max(limit, 1), 100),
    });
  }

  /**
   * Crea o recupera la conversación familia↔canguro. Idempotente: el índice
   * único (familyId, sitterId) garantiza una sola conversación por pareja.
   */
  async getOrCreateConversation(userId: string, sitterId: string, bookingId?: string) {
    const family = await this.prisma.client.familyProfile.findUnique({ where: { userId } });
    if (!family) throw new ForbiddenException('Necesitas un perfil de familia');

    const sitter = await this.prisma.client.sitterProfile.findUnique({ where: { id: sitterId } });
    if (!sitter) throw new NotFoundException('Canguro no encontrado');

    return this.prisma.client.conversation.upsert({
      where: { familyId_sitterId: { familyId: family.id, sitterId: sitter.id } },
      create: { familyId: family.id, sitterId: sitter.id, bookingId },
      update: bookingId ? { bookingId } : {},
    });
  }

  /**
   * Persiste un mensaje. Si la conversación NO está respaldada por una reserva
   * confirmada, aplica el filtro anti-contacto sobre el body antes de guardar.
   * Actualiza lastMessageAt para el ordenado de la bandeja.
   */
  async createMessage(senderId: string, dto: MessageDto) {
    const conversation = await this.assertParticipant(senderId, dto.conversationId);

    const reservaConfirmada =
      !!conversation.bookingId && conversation.booking?.status === 'CONFIRMED';

    let body = dto.body;
    if (!reservaConfirmada) {
      // Anti-desintermediación: ocultamos teléfonos y emails hasta que haya
      // reserva confirmada. Nunca persistimos el dato sensible original.
      body = body.replace(PHONE_RE, REDACTED).replace(EMAIL_RE, REDACTED);
    }

    const [message] = await this.prisma.client.$transaction([
      this.prisma.client.message.create({
        data: {
          conversationId: dto.conversationId,
          senderId,
          body,
          imageUrl: dto.imageUrl,
        },
      }),
      this.prisma.client.conversation.update({
        where: { id: dto.conversationId },
        data: { lastMessageAt: new Date() },
      }),
    ]);

    return message;
  }
}
