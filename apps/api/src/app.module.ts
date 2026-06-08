import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { SittersModule } from './sitters/sitters.module';
import { SearchModule } from './search/search.module';
import { BookingsModule } from './bookings/bookings.module';
import { TrustModule } from './trust/trust.module';
import { ReviewsModule } from './reviews/reviews.module';
import { RequestsModule } from './requests/requests.module';
import { VerificationModule } from './verification/verification.module';
import { PaymentsModule } from './payments/payments.module';
import { MessagingModule } from './messaging/messaging.module';
import { HealthController } from './health.controller';

@Module({
  imports: [
    PrismaModule,
    AuthModule,
    SittersModule,
    SearchModule,
    BookingsModule,
    TrustModule,
    ReviewsModule,
    RequestsModule,
    VerificationModule,
    PaymentsModule,
    MessagingModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
