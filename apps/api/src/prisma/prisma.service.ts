import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { prisma } from '@canguro/database';

/**
 * Expone el cliente Prisma singleton de @canguro/database como servicio inyectable.
 * Reutilizamos el singleton para no abrir conexiones duplicadas.
 */
@Injectable()
export class PrismaService implements OnModuleInit, OnModuleDestroy {
  readonly client = prisma;

  async onModuleInit() {
    await this.client.$connect();
  }

  async onModuleDestroy() {
    await this.client.$disconnect();
  }
}
