import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { createHash, randomUUID } from 'node:crypto';
import { PrismaService } from '@infra/prisma/prisma.service';

export interface JwtPayload {
  sub: string; // userId
  companyId: string;
  role: string;
  phoneNumber: string;
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

@Injectable()
export class TokenService {
  constructor(
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
    private readonly prisma: PrismaService,
  ) {}

  signAccessToken(payload: JwtPayload): string {
    return this.jwt.sign(payload, {
      privateKey: this.config.get<string>('JWT_PRIVATE_KEY'),
      algorithm: 'RS256',
      expiresIn: this.config.get<number>('JWT_ACCESS_TTL'),
    });
  }

  /** Gera um refresh token opaco, persiste apenas o hash (SHA-256) e retorna o valor em claro ao chamador. */
  async issueRefreshToken(userId: string, createdByIp?: string): Promise<string> {
    const rawToken = randomUUID() + randomUUID();
    const tokenHash = this.hash(rawToken);
    const ttlDays = this.config.get<number>('JWT_REFRESH_TTL_DAYS')!;

    await this.prisma.refreshToken.create({
      data: {
        userId,
        tokenHash,
        createdByIp,
        expiresAt: new Date(Date.now() + ttlDays * 24 * 60 * 60 * 1000),
      },
    });

    return rawToken;
  }

  /**
   * Valida e rotaciona um refresh token. Se o token apresentado já tiver sido
   * usado anteriormente (replacedBy preenchido), trata como possível roubo e
   * revoga todas as sessões do usuário (reuse detection).
   */
  async rotateRefreshToken(rawToken: string, createdByIp?: string): Promise<{ userId: string; newRawToken: string }> {
    const tokenHash = this.hash(rawToken);
    const existing = await this.prisma.refreshToken.findUnique({ where: { tokenHash } });

    if (!existing || existing.revokedAt || existing.expiresAt < new Date()) {
      throw new Error('Refresh token inválido ou expirado');
    }

    if (existing.replacedBy) {
      await this.prisma.refreshToken.updateMany({
        where: { userId: existing.userId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
      throw new Error('Reuso de refresh token detectado — todas as sessões foram revogadas');
    }

    const newRawToken = randomUUID() + randomUUID();
    const newTokenHash = this.hash(newRawToken);
    const ttlDays = this.config.get<number>('JWT_REFRESH_TTL_DAYS')!;

    await this.prisma.$transaction([
      this.prisma.refreshToken.update({
        where: { id: existing.id },
        data: { revokedAt: new Date(), replacedBy: newTokenHash },
      }),
      this.prisma.refreshToken.create({
        data: {
          userId: existing.userId,
          tokenHash: newTokenHash,
          createdByIp,
          expiresAt: new Date(Date.now() + ttlDays * 24 * 60 * 60 * 1000),
        },
      }),
    ]);

    return { userId: existing.userId, newRawToken };
  }

  async revokeRefreshToken(rawToken: string): Promise<void> {
    await this.prisma.refreshToken.updateMany({
      where: { tokenHash: this.hash(rawToken), revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  async revokeAllForUser(userId: string): Promise<void> {
    await this.prisma.refreshToken.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  private hash(value: string): string {
    return createHash('sha256').update(value).digest('hex');
  }
}
