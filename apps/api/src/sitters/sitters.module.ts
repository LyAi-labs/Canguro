import { Module } from '@nestjs/common';
import { TrustModule } from '../trust/trust.module';
import { SittersController } from './sitters.controller';
import { SittersService } from './sitters.service';

@Module({
  imports: [TrustModule],
  controllers: [SittersController],
  providers: [SittersService],
  exports: [SittersService],
})
export class SittersModule {}
