import { Body, Controller, Get, Param, Put, UseGuards } from '@nestjs/common';
import {
  availabilitySlotSchema,
  sitterProfileSchema,
  type AvailabilitySlotDto,
  type SitterProfileDto,
} from '@canguro/shared';
import { z } from 'zod';
import { ZodValidationPipe } from '../common/zod-validation.pipe';
import { CurrentUser, type JwtUser } from '../common/current-user.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { SittersService } from './sitters.service';

const availabilityListSchema = z.array(availabilitySlotSchema);

@Controller('sitters')
export class SittersController {
  constructor(private readonly sitters: SittersService) {}

  @Get(':id')
  getProfile(@Param('id') id: string) {
    return this.sitters.getPublicProfile(id);
  }

  @Put('me/profile')
  @UseGuards(JwtAuthGuard)
  upsertProfile(
    @CurrentUser() user: JwtUser,
    @Body(new ZodValidationPipe(sitterProfileSchema)) dto: SitterProfileDto,
  ) {
    return this.sitters.upsertOwnProfile(user.userId, dto);
  }

  @Put('me/availability')
  @UseGuards(JwtAuthGuard)
  setAvailability(
    @CurrentUser() user: JwtUser,
    @Body(new ZodValidationPipe(availabilityListSchema)) slots: AvailabilitySlotDto[],
  ) {
    return this.sitters.setAvailability(user.userId, slots);
  }
}
