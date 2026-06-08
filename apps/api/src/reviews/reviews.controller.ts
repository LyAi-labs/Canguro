import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { reviewSchema, type ReviewDto } from '@canguro/shared';
import { ZodValidationPipe } from '../common/zod-validation.pipe';
import { CurrentUser, type JwtUser } from '../common/current-user.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ReviewsService } from './reviews.service';

@Controller('reviews')
export class ReviewsController {
  constructor(private readonly reviews: ReviewsService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  create(
    @CurrentUser() user: JwtUser,
    @Body(new ZodValidationPipe(reviewSchema)) dto: ReviewDto,
  ) {
    return this.reviews.create(user.userId, dto);
  }

  @Get('sitter/:sitterId')
  listForSitter(@Param('sitterId') sitterId: string) {
    return this.reviews.listForSitter(sitterId);
  }
}
