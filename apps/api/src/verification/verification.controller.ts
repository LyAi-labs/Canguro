import { Body, Controller, ForbiddenException, Get, Param, Post, UseGuards } from '@nestjs/common';
import { criminalRecordSchema, type CriminalRecordDto } from '@canguro/shared';
import { z } from 'zod';
import { ZodValidationPipe } from '../common/zod-validation.pipe';
import { CurrentUser, type JwtUser } from '../common/current-user.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { VerificationService } from './verification.service';

// Tipos de verificación aprobables manualmente por un admin.
const approveSchema = z.object({
  type: z.enum(['IDENTITY', 'CRIMINAL_RECORD', 'FIRST_AID', 'REFERENCE', 'EMAIL', 'PHONE']),
});

@Controller('verification')
@UseGuards(JwtAuthGuard)
export class VerificationController {
  constructor(private readonly verification: VerificationService) {}

  /** Inicia el KYC de identidad (canguro). Devuelve la URL de la sesión (stub). */
  @Post('identity/start')
  startIdentity(@CurrentUser() user: JwtUser) {
    return this.verification.startIdentity(user.userId);
  }

  /** Alta del certificado penal: solo CSV + fecha de emisión (nunca el PDF). */
  @Post('criminal-record')
  submitCriminalRecord(
    @CurrentUser() user: JwtUser,
    @Body(new ZodValidationPipe(criminalRecordSchema)) dto: CriminalRecordDto,
  ) {
    return this.verification.submitCriminalRecord(user.userId, dto);
  }

  /** Aprobación de una verificación (solo ADMIN). */
  @Post(':sitterId/approve')
  approve(
    @CurrentUser() user: JwtUser,
    @Param('sitterId') sitterId: string,
    @Body(new ZodValidationPipe(approveSchema)) dto: { type: string },
  ) {
    if (!user.roles?.includes('ADMIN')) {
      throw new ForbiddenException('Solo un administrador puede aprobar verificaciones');
    }
    return this.verification.approve(user.userId, sitterId, dto.type);
  }

  /** Estado de las verificaciones del canguro autenticado. */
  @Get('me')
  getMine(@CurrentUser() user: JwtUser) {
    return this.verification.getMine(user.userId);
  }
}
