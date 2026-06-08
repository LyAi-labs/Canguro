import {
  Controller,
  Headers,
  Param,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import { CurrentUser, type JwtUser } from '../common/current-user.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PaymentsService } from './payments.service';

@Controller('payments')
export class PaymentsController {
  constructor(private readonly payments: PaymentsService) {}

  /** Canguro: crea/recupera su cuenta Express y obtiene el account link. */
  @Post('connect/onboard')
  @UseGuards(JwtAuthGuard)
  onboard(@CurrentUser() user: JwtUser) {
    return this.payments.onboardConnect(user.userId);
  }

  /** Familia: crea el PaymentIntent (destination charge) de una reserva. */
  @Post('bookings/:bookingId/intent')
  @UseGuards(JwtAuthGuard)
  createIntent(@CurrentUser() user: JwtUser, @Param('bookingId') bookingId: string) {
    return this.payments.createIntent(user.userId, bookingId);
  }

  /** Libera el payout (incluida la propina) cuando la reserva está liquidable. */
  @Post('release/:bookingId')
  @UseGuards(JwtAuthGuard)
  release(@CurrentUser() user: JwtUser, @Param('bookingId') bookingId: string) {
    return this.payments.releasePayout(user.userId, bookingId);
  }

  /**
   * Webhook de Stripe — SIN auth (Stripe no envía JWT). La autenticidad se
   * verifica por firma en el servicio.
   *
   * Necesita el cuerpo CRUDO para validar la firma. TODO: si la firma falla por
   * cuerpo ya parseado, habilitar `rawBody: true` en main.ts
   * (NestFactory.create(AppModule, { rawBody: true })) y leer `req.rawBody`.
   */
  @Post('webhook')
  webhook(
    @Req() req: Request & { rawBody?: Buffer },
    @Headers('stripe-signature') signature?: string,
  ) {
    const raw = req.rawBody ?? (req.body as Buffer | string);
    return this.payments.handleWebhook(raw, signature);
  }
}
