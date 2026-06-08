import { Body, Controller, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { messageSchema, type MessageDto } from '@canguro/shared';
import { z } from 'zod';
import { ZodValidationPipe } from '../common/zod-validation.pipe';
import { CurrentUser, type JwtUser } from '../common/current-user.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { MessagingService } from './messaging.service';

// Alta de conversación: la familia abre el canal con un canguro concreto.
const createConversationSchema = z.object({
  sitterId: z.string().uuid(),
  bookingId: z.string().uuid().optional(),
});
type CreateConversationDto = z.infer<typeof createConversationSchema>;

@Controller()
@UseGuards(JwtAuthGuard)
export class MessagingController {
  constructor(private readonly messaging: MessagingService) {}

  /** Conversaciones del usuario autenticado (familia o canguro). */
  @Get('conversations')
  list(@CurrentUser() user: JwtUser) {
    return this.messaging.listConversations(user.userId);
  }

  /** Mensajes paginados de una conversación (cursor temporal `before`). */
  @Get('conversations/:id/messages')
  messages(
    @CurrentUser() user: JwtUser,
    @Param('id') id: string,
    @Query('before') before?: string,
    @Query('limit') limit?: string,
  ) {
    return this.messaging.listMessages(user.userId, id, before, limit ? Number(limit) : undefined);
  }

  /** Crea o recupera la conversación familia↔canguro (idempotente). */
  @Post('conversations')
  create(
    @CurrentUser() user: JwtUser,
    @Body(new ZodValidationPipe(createConversationSchema)) dto: CreateConversationDto,
  ) {
    return this.messaging.getOrCreateConversation(user.userId, dto.sitterId, dto.bookingId);
  }

  /** Envía un mensaje vía REST (aplica el filtro anti-contacto en el service). */
  @Post('messages')
  send(
    @CurrentUser() user: JwtUser,
    @Body(new ZodValidationPipe(messageSchema)) dto: MessageDto,
  ) {
    return this.messaging.createMessage(user.userId, dto);
  }
}
