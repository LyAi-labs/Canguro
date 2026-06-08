import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as argon2 from 'argon2';
import type { LoginDto, RegisterDto } from '@canguro/shared';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.prisma.client.user.findUnique({ where: { email: dto.email } });
    if (existing) throw new ConflictException('El email ya está registrado');

    const passwordHash = await argon2.hash(dto.password, { type: argon2.argon2id });

    const user = await this.prisma.client.user.create({
      data: {
        email: dto.email,
        passwordHash,
        firstName: dto.firstName,
        lastName: dto.lastName,
        roles: [dto.role],
        locale: dto.locale,
        // Perfil base según rol.
        ...(dto.role === 'SITTER'
          ? { sitterProfile: { create: {} } }
          : { familyProfile: { create: {} } }),
      },
    });

    return this.issueTokens(user.id, user.email, user.roles);
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.client.user.findUnique({ where: { email: dto.email } });
    if (!user?.passwordHash) throw new UnauthorizedException('Credenciales inválidas');

    const ok = await argon2.verify(user.passwordHash, dto.password);
    if (!ok) throw new UnauthorizedException('Credenciales inválidas');

    return this.issueTokens(user.id, user.email, user.roles);
  }

  async me(userId: string) {
    const user = await this.prisma.client.user.findUnique({
      where: { id: userId },
      select: {
        id: true, email: true, firstName: true, lastName: true, roles: true,
        locale: true, avatarUrl: true, emailVerified: true, phoneVerified: true,
        sitterProfile: { select: { id: true, status: true, trustScore: true, trustLevel: true } },
        familyProfile: { select: { id: true } },
      },
    });
    if (!user) throw new UnauthorizedException();
    return user;
  }

  private async issueTokens(userId: string, email: string, roles: string[]) {
    const payload = { sub: userId, email, roles };
    const [accessToken, refreshToken] = await Promise.all([
      this.jwt.signAsync(payload, {
        secret: process.env.JWT_ACCESS_SECRET ?? 'dev-access',
        expiresIn: Number(process.env.JWT_ACCESS_TTL ?? 900),
      }),
      this.jwt.signAsync(payload, {
        secret: process.env.JWT_REFRESH_SECRET ?? 'dev-refresh',
        expiresIn: Number(process.env.JWT_REFRESH_TTL ?? 2_592_000),
      }),
    ]);
    return { accessToken, refreshToken, user: { id: userId, email, roles } };
  }
}
