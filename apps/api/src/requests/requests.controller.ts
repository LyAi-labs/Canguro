import { Body, Controller, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { careRequestSchema, type CareRequestDto } from '@canguro/shared';
import { z } from 'zod';
import { ZodValidationPipe } from '../common/zod-validation.pipe';
import { CurrentUser, type JwtUser } from '../common/current-user.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RequestsService } from './requests.service';

// Query del feed de peticiones cercanas (coerción desde querystring).
const openQuerySchema = z.object({
  lat: z.coerce.number().min(-90).max(90),
  lng: z.coerce.number().min(-180).max(180),
  radiusMeters: z.coerce.number().int().min(100).max(50000).default(5000),
});
type OpenQueryDto = z.infer<typeof openQuerySchema>;

// Candidatura del canguro a una petición.
const applySchema = z.object({
  message: z.string().max(1000).optional(),
  proposedRate: z.number().int().min(500).max(10000).optional(),
});
type ApplyDto = z.infer<typeof applySchema>;

@Controller('requests')
@UseGuards(JwtAuthGuard)
export class RequestsController {
  constructor(private readonly requests: RequestsService) {}

  @Post()
  create(
    @CurrentUser() user: JwtUser,
    @Body(new ZodValidationPipe(careRequestSchema)) dto: CareRequestDto,
  ) {
    return this.requests.create(user.userId, dto);
  }

  @Get('open')
  listOpen(@Query(new ZodValidationPipe(openQuerySchema)) query: OpenQueryDto) {
    return this.requests.listOpenNearby(query);
  }

  @Get('mine')
  listMine(@CurrentUser() user: JwtUser) {
    return this.requests.listMine(user.userId);
  }

  @Post(':id/apply')
  apply(
    @CurrentUser() user: JwtUser,
    @Param('id') id: string,
    @Body(new ZodValidationPipe(applySchema)) dto: ApplyDto,
  ) {
    return this.requests.apply(user.userId, id, dto.message, dto.proposedRate);
  }

  @Post(':id/applications/:appId/accept')
  accept(
    @CurrentUser() user: JwtUser,
    @Param('id') id: string,
    @Param('appId') appId: string,
  ) {
    return this.requests.acceptApplication(user.userId, id, appId);
  }
}
