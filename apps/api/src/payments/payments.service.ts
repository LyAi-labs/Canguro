import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import Stripe from 'stripe';
import { PrismaService } from '../prisma/prisma.service';

/**
 * Módulo PAGOS — Stripe Connect (destination charges), ver PRD §11.
 *
 * Modelo de dinero:
 *  - La familia paga el `total` (PaymentIntent sobre la cuenta de plataforma).
 *  - `application_fee_amount` = comisión de plataforma (Payment.applicationFee).
 *  - `transfer_data.destination` = cuenta Express del canguro (destination charge).
 *  - El payout al canguro se RETIENE (HELD) hasta que la booking esté COMPLETED y
 *    pase `heldUntil` (ventana de disputa). Entonces se RELEASED.
 *  - Las propinas (`tip`) van íntegras al canguro: 0% comisión.
 *
 * ⚠️ COSTE (TIER 1): procesar pagos reales mueve dinero y genera comisiones de
 * Stripe. Cualquier ejecución contra llaves de producción requiere autorización
 * explícita del fundador. En dev (sin STRIPE_SECRET_KEY) todo es simulado.
 */
@Injectable()
export class PaymentsService {
  private readonly logger = new Logger(PaymentsService.name);
  private readonly stripe: Stripe | null;
  private readonly webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  constructor(private readonly prisma: PrismaService) {
    // Instanciamos Stripe SOLO si hay llave. Modo dev seguro sin llave.
    const key = process.env.STRIPE_SECRET_KEY;
    this.stripe = key ? new Stripe(key, { apiVersion: '2024-06-20' }) : null;
    if (!this.stripe) {
      this.logger.warn('Stripe no configurado — modo dev: los pagos serán simulados.');
    }
  }

  /** Devuelve la instancia o lanza un error claro si no hay llave. */
  private requireStripe(): Stripe {
    if (!this.stripe) throw new ServiceUnavailableException('Stripe no configurado');
    return this.stripe;
  }

  /** ¿Operamos en modo dev (sin llave)? */
  private get devMode(): boolean {
    return this.stripe === null;
  }

  // ─────────────────────────── Connect onboarding ───────────────────────────

  /**
   * Crea/recupera la cuenta Express del canguro y devuelve un account link de
   * onboarding. En dev (sin llave) devuelve un stub con una URL simulada.
   */
  async onboardConnect(userId: string) {
    const sitter = await this.prisma.client.sitterProfile.findUnique({ where: { userId } });
    if (!sitter) throw new ForbiddenException('No tienes perfil de canguro');

    let account = await this.prisma.client.stripeAccount.findUnique({ where: { userId } });

    // ── Dev: no hay llave → cuenta y link simulados, persistidos igualmente. ──
    if (this.devMode) {
      if (!account) {
        account = await this.prisma.client.stripeAccount.create({
          data: { userId, stripeAccountId: `acct_dev_${userId.slice(0, 8)}` },
        });
      }
      return {
        stripeAccountId: account.stripeAccountId,
        url: `https://connect.stripe.test/onboarding/${account.stripeAccountId}`,
        simulated: true,
      };
    }

    // ── Real: crea la cuenta Express si aún no existe y persístela. ──
    const stripe = this.requireStripe();
    if (!account) {
      const user = await this.prisma.client.user.findUnique({ where: { id: userId } });
      const created = await stripe.accounts.create({
        type: 'express',
        country: 'ES',
        email: user?.email,
        capabilities: {
          card_payments: { requested: true },
          transfers: { requested: true },
        },
        business_type: 'individual',
      });
      account = await this.prisma.client.stripeAccount.create({
        data: { userId, stripeAccountId: created.id },
      });
    }

    const base = process.env.WEB_URL?.split(',')[0] ?? 'http://localhost:3000';
    const link = await stripe.accountLinks.create({
      account: account.stripeAccountId,
      refresh_url: `${base}/sitter/payments/refresh`,
      return_url: `${base}/sitter/payments/return`,
      type: 'account_onboarding',
    });

    return { stripeAccountId: account.stripeAccountId, url: link.url, simulated: false };
  }

  // ─────────────────────────── PaymentIntent (cobro familia) ───────────────────────────

  /**
   * Crea un PaymentIntent (destination charge) para que la familia autorice el
   * pago de una booking. La comisión de plataforma va en `application_fee_amount`
   * y el resto se transfiere a la cuenta Express del canguro.
   *
   * En dev (sin llave) devuelve un intent simulado y marca AUTHORIZED igualmente.
   */
  async createIntent(userId: string, bookingId: string) {
    const family = await this.prisma.client.familyProfile.findUnique({ where: { userId } });
    if (!family) throw new ForbiddenException('Necesitas un perfil de familia');

    const booking = await this.prisma.client.booking.findUnique({
      where: { id: bookingId },
      include: { payment: true, sitter: true },
    });
    if (!booking) throw new NotFoundException('Reserva no encontrada');
    if (booking.familyId !== family.id) throw new ForbiddenException('No es tu reserva');
    if (!booking.payment) throw new BadRequestException('La reserva no tiene pago asociado');
    if (booking.payment.status !== 'REQUIRES_PAYMENT') {
      throw new BadRequestException(`El pago ya está en estado ${booking.payment.status}`);
    }

    // ── Dev: intent simulado, se marca AUTHORIZED para poder seguir el flujo. ──
    if (this.devMode) {
      const fakeIntentId = `pi_dev_${bookingId.slice(0, 8)}`;
      const payment = await this.prisma.client.payment.update({
        where: { id: booking.payment.id },
        data: { stripePaymentIntentId: fakeIntentId, status: 'AUTHORIZED' },
      });
      return {
        paymentIntentId: fakeIntentId,
        clientSecret: `${fakeIntentId}_secret_dev`,
        status: payment.status,
        simulated: true,
      };
    }

    // ── Real: la cuenta del canguro debe existir para recibir la transferencia. ──
    const sitterAccount = await this.prisma.client.stripeAccount.findUnique({
      where: { userId: booking.sitter.userId },
    });
    if (!sitterAccount) {
      throw new BadRequestException('El canguro aún no ha completado el onboarding de pagos');
    }

    const stripe = this.requireStripe();
    const intent = await stripe.paymentIntents.create({
      amount: booking.payment.amount, // céntimos, incluye comisión familia
      currency: 'eur',
      capture_method: 'automatic',
      application_fee_amount: booking.payment.applicationFee,
      transfer_data: { destination: sitterAccount.stripeAccountId },
      metadata: { bookingId: booking.id, paymentId: booking.payment.id },
    });

    const payment = await this.prisma.client.payment.update({
      where: { id: booking.payment.id },
      data: { stripePaymentIntentId: intent.id, status: 'AUTHORIZED' },
    });

    return {
      paymentIntentId: intent.id,
      clientSecret: intent.client_secret,
      status: payment.status,
      simulated: false,
    };
  }

  // ─────────────────────────── Release del payout ───────────────────────────

  /**
   * Libera el payout al canguro cuando la booking está COMPLETED y `heldUntil`
   * ya pasó. En destination charges el dinero ya viajó con el cargo, así que el
   * "release" levanta la retención de la transferencia (transfer separada o
   * `transfer_data` ya aplicado). Marca el Payment como RELEASED.
   *
   * Las propinas (`tip`) se transfieren íntegras: 0% comisión.
   */
  async releasePayout(userId: string, bookingId: string) {
    const booking = await this.prisma.client.booking.findUnique({
      where: { id: bookingId },
      include: { payment: true, sitter: true, family: true },
    });
    if (!booking) throw new NotFoundException('Reserva no encontrada');
    if (!booking.payment) throw new BadRequestException('La reserva no tiene pago asociado');

    // Solo las partes de la reserva pueden disparar la liberación.
    const isParty = booking.sitter.userId === userId || booking.family.userId === userId;
    if (!isParty) throw new ForbiddenException();

    if (booking.status !== 'COMPLETED') {
      throw new BadRequestException('La reserva aún no está COMPLETED');
    }
    if (booking.payment.status === 'RELEASED') {
      throw new BadRequestException('El payout ya fue liberado');
    }
    if (booking.payment.status !== 'HELD' && booking.payment.status !== 'AUTHORIZED') {
      throw new BadRequestException(`No se puede liberar desde ${booking.payment.status}`);
    }
    if (booking.payment.heldUntil && booking.payment.heldUntil > new Date()) {
      throw new BadRequestException('La ventana de retención aún no ha terminado');
    }

    let transferId: string | undefined;

    // ── Real: transfiere la propina aparte (0% comisión). El cuerpo del payout
    // ya viajó vía transfer_data del PaymentIntent. ──
    if (!this.devMode) {
      const sitterAccount = await this.prisma.client.stripeAccount.findUnique({
        where: { userId: booking.sitter.userId },
      });
      if (!sitterAccount) {
        throw new BadRequestException('El canguro no tiene cuenta de pagos');
      }
      const stripe = this.requireStripe();
      if (booking.payment.tip > 0) {
        const transfer = await stripe.transfers.create({
          amount: booking.payment.tip,
          currency: 'eur',
          destination: sitterAccount.stripeAccountId,
          metadata: { bookingId: booking.id, kind: 'tip' },
        });
        transferId = transfer.id;
      }
    }

    const payment = await this.prisma.client.payment.update({
      where: { id: booking.payment.id },
      data: {
        status: 'RELEASED',
        releasedAt: new Date(),
        ...(transferId ? { stripeTransferId: transferId } : {}),
      },
    });

    return {
      paymentId: payment.id,
      status: payment.status,
      releasedAt: payment.releasedAt,
      tipTransferId: transferId ?? null,
      simulated: this.devMode,
    };
  }

  // ─────────────────────────── Webhook ───────────────────────────

  /**
   * Procesa un evento de Stripe. Valida la firma con STRIPE_WEBHOOK_SECRET si
   * está configurado; en dev (sin llave/secret) acepta el payload tal cual.
   *
   * @param rawBody  Buffer/string crudo del cuerpo — necesario para validar la
   *   firma. TODO: si Express no entrega rawBody, habilitar `rawBody: true` al
   *   crear la app en main.ts (NestFactory.create(AppModule, { rawBody: true }))
   *   y leerlo desde `req.rawBody`.
   * @param signature cabecera `stripe-signature`.
   */
  async handleWebhook(rawBody: Buffer | string, signature?: string) {
    let event: Stripe.Event;

    if (this.stripe && this.webhookSecret) {
      if (!signature) throw new BadRequestException('Falta la firma de Stripe');
      try {
        event = this.stripe.webhooks.constructEvent(rawBody, signature, this.webhookSecret);
      } catch (err) {
        this.logger.warn(`Firma de webhook inválida: ${(err as Error).message}`);
        throw new BadRequestException('Firma de webhook inválida');
      }
    } else {
      // Dev: sin secret no podemos validar firma; parseamos el payload directamente.
      this.logger.warn('Webhook sin validación de firma (modo dev).');
      const text = Buffer.isBuffer(rawBody) ? rawBody.toString('utf8') : rawBody;
      event = JSON.parse(text || '{}') as Stripe.Event;
    }

    await this.applyEvent(event);
    return { received: true, type: event.type };
  }

  /** Aplica el efecto de un evento sobre el Payment correspondiente. */
  private async applyEvent(event: Stripe.Event) {
    switch (event.type) {
      case 'payment_intent.succeeded': {
        const intent = event.data.object as Stripe.PaymentIntent;
        await this.prisma.client.payment.updateMany({
          where: { stripePaymentIntentId: intent.id },
          data: { status: 'AUTHORIZED' },
        });
        break;
      }
      case 'payment_intent.payment_failed': {
        const intent = event.data.object as Stripe.PaymentIntent;
        await this.prisma.client.payment.updateMany({
          where: { stripePaymentIntentId: intent.id },
          data: { status: 'FAILED' },
        });
        break;
      }
      case 'charge.refunded': {
        const charge = event.data.object as Stripe.Charge;
        const intentId =
          typeof charge.payment_intent === 'string' ? charge.payment_intent : undefined;
        if (intentId) {
          await this.prisma.client.payment.updateMany({
            where: { stripePaymentIntentId: intentId },
            data: { status: 'REFUNDED', refundedAmount: charge.amount_refunded },
          });
        }
        break;
      }
      case 'account.updated': {
        // Sincroniza el estado de onboarding de la cuenta Express del canguro.
        const acct = event.data.object as Stripe.Account;
        await this.prisma.client.stripeAccount.updateMany({
          where: { stripeAccountId: acct.id },
          data: {
            chargesEnabled: acct.charges_enabled ?? false,
            payoutsEnabled: acct.payouts_enabled ?? false,
            detailsSubmitted: acct.details_submitted ?? false,
          },
        });
        break;
      }
      default:
        this.logger.debug(`Evento de Stripe no manejado: ${event.type}`);
    }
  }
}
