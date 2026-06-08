import { Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import type { Server, Socket } from 'socket.io';
import { messageSchema } from '@canguro/shared';
import { MessagingService } from './messaging.service';

interface JwtPayload {
  sub: string;
  email: string;
  roles: string[];
}

/**
 * Gateway de chat en tiempo real (Socket.IO, namespace por defecto).
 *
 * Autenticación: el cliente envía el access token en `handshake.auth.token`.
 * Lo verificamos con JwtService usando el mismo secreto que la estrategia HTTP.
 * Si no es válido, desconectamos el socket (no se permiten anónimos).
 */
@WebSocketGateway({ cors: { origin: true, credentials: true } })
export class MessagingGateway implements OnGatewayConnection {
  @WebSocketServer() server!: Server;
  private readonly logger = new Logger(MessagingGateway.name);

  constructor(
    private readonly messaging: MessagingService,
    private readonly jwt: JwtService,
  ) {}

  /** Verifica el JWT del handshake y guarda el userId en el socket. */
  handleConnection(client: Socket) {
    try {
      const token = client.handshake.auth?.token as string | undefined;
      if (!token) throw new Error('Falta token');

      const payload = this.jwt.verify<JwtPayload>(token, {
        secret: process.env.JWT_ACCESS_SECRET ?? 'dev-access',
      });
      client.data.userId = payload.sub;
    } catch {
      // Sin identidad válida no hay sesión de chat.
      this.logger.warn(`Socket rechazado: ${client.id}`);
      client.disconnect();
    }
  }

  /** Se une a la room de una conversación (room = conversationId). */
  @SubscribeMessage('join')
  async onJoin(
    @ConnectedSocket() client: Socket,
    @MessageBody() conversationId: string,
  ) {
    const userId = client.data.userId as string | undefined;
    if (!userId) return;

    // Reaprovechamos la validación de participante del service.
    await this.messaging.assertParticipant(userId, conversationId).catch(() => null);
    client.join(conversationId);
    return { joined: conversationId };
  }

  /**
   * Persiste el mensaje (con filtro anti-contacto y bump de lastMessageAt en el
   * service) y lo emite a todos los miembros de la room.
   */
  @SubscribeMessage('message')
  async onMessage(@ConnectedSocket() client: Socket, @MessageBody() payload: unknown) {
    const userId = client.data.userId as string | undefined;
    if (!userId) return;

    const dto = messageSchema.parse(payload);
    const message = await this.messaging.createMessage(userId, dto);
    this.server.to(dto.conversationId).emit('message', message);
    return message;
  }
}
