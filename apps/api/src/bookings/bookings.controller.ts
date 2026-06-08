import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { createBookingSchema, type CreateBookingDto } from '@canguro/shared';
import type { BookingStatus } from '@canguro/database';
import { z } from 'zod';
import { ZodValidationPipe } from '../common/zod-validation.pipe';
import { CurrentUser, type JwtUser } from '../common/current-user.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { BookingsService } from './bookings.service';

const transitionSchema = z.object({
  status: z.enum([
    'ACCEPTED', 'MEET_GREET', 'CONFIRMED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'DISPUTED',
  ]),
  reason: z.string().max(500).optional(),
});

@Controller('bookings')
@UseGuards(JwtAuthGuard)
export class BookingsController {
  constructor(private readonly bookings: BookingsService) {}

  @Post()
  create(
    @CurrentUser() user: JwtUser,
    @Body(new ZodValidationPipe(createBookingSchema)) dto: CreateBookingDto,
  ) {
    return this.bookings.create(user.userId, dto);
  }

  @Get('mine')
  listMine(@CurrentUser() user: JwtUser) {
    return this.bookings.listMine(user.userId);
  }

  @Patch(':id/status')
  transition(
    @CurrentUser() user: JwtUser,
    @Param('id') id: string,
    @Body(new ZodValidationPipe(transitionSchema)) dto: { status: BookingStatus; reason?: string },
  ) {
    return this.bookings.transition(user.userId, id, dto.status, dto.reason);
  }
}
