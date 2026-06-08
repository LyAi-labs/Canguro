import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { Logger } from '@nestjs/common';
import helmet from 'helmet';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { cors: false });

  app.use(helmet());
  app.enableCors({
    origin: (process.env.WEB_URL ?? 'http://localhost:3000').split(','),
    credentials: true,
  });
  app.setGlobalPrefix('api', { exclude: ['health'] });
  // Validación: usamos ZodValidationPipe por ruta (esquemas de @canguro/shared),
  // no class-validator. Por eso no se registra un ValidationPipe global.

  const port = Number(process.env.API_PORT ?? 4000);
  await app.listen(port, '0.0.0.0');
  Logger.log(`🧸 Canguro API escuchando en :${port}`, 'Bootstrap');
}

bootstrap();
