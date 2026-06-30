import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '@infra/prisma/prisma.service';
import { TokenService, TokenPair } from './token.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

const SALT_ROUNDS = 12;

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly tokens: TokenService,
  ) {}

  async register(dto: RegisterDto, ip?: string): Promise<TokenPair> {
    const existing = await this.prisma.user.findFirst({ where: { email: dto.email } });
    if (existing) {
      throw new ConflictException('E-mail já cadastrado');
    }

    const passwordHash = await bcrypt.hash(dto.password, SALT_ROUNDS);

    const { company, user } = await this.prisma.$transaction(async (tx) => {
      const company = await tx.company.create({ data: { name: dto.companyName } });
      const user = await tx.user.create({
        data: {
          companyId: company.id,
          name: dto.name,
          email: dto.email,
          phoneNumber: dto.phoneNumber,
          passwordHash,
          role: 'OWNER',
        },
      });
      await tx.subscription.create({ data: { companyId: company.id, plan: 'FREE', status: 'TRIALING' } });
      return { company, user };
    });

    return this.issueTokenPair(user.id, company.id, user.role, user.phoneNumber, ip);
  }

  async login(dto: LoginDto, ip?: string): Promise<TokenPair> {
    const user = await this.prisma.user.findFirst({ where: { email: dto.email } });
    if (!user || !user.passwordHash || !(await bcrypt.compare(dto.password, user.passwordHash))) {
      throw new UnauthorizedException('Credenciais inválidas');
    }

    return this.issueTokenPair(user.id, user.companyId, user.role, user.phoneNumber, ip);
  }

  async refresh(rawRefreshToken: string, ip?: string): Promise<TokenPair> {
    const { userId, newRawToken } = await this.tokens.rotateRefreshToken(rawRefreshToken, ip);
    const user = await this.prisma.user.findUniqueOrThrow({ where: { id: userId } });

    const accessToken = this.tokens.signAccessToken({
      sub: user.id,
      companyId: user.companyId,
      role: user.role,
      phoneNumber: user.phoneNumber,
    });

    return { accessToken, refreshToken: newRawToken };
  }

  async logout(rawRefreshToken: string): Promise<void> {
    await this.tokens.revokeRefreshToken(rawRefreshToken);
  }

  async logoutAll(userId: string): Promise<void> {
    await this.tokens.revokeAllForUser(userId);
  }

  private async issueTokenPair(
    userId: string,
    companyId: string,
    role: string,
    phoneNumber: string,
    ip?: string,
  ): Promise<TokenPair> {
    const accessToken = this.tokens.signAccessToken({ sub: userId, companyId, role, phoneNumber });
    const refreshToken = await this.tokens.issueRefreshToken(userId, ip);
    return { accessToken, refreshToken };
  }
}
