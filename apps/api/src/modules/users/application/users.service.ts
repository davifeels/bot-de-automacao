import { Injectable, NotFoundException } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { PrismaService } from '@infra/prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  create(companyId: string, dto: CreateUserDto) {
    return this.prisma.user.create({
      data: { companyId, ...dto, role: dto.role ?? UserRole.OPERATOR },
    });
  }

  findAll(companyId: string, page = 1, pageSize = 20) {
    return this.prisma.$transaction([
      this.prisma.user.findMany({
        where: { companyId },
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.user.count({ where: { companyId } }),
    ]).then(([data, total]) => ({ data, meta: { total, page, pageSize } }));
  }

  async findOne(companyId: string, id: string) {
    const user = await this.prisma.user.findFirst({ where: { id, companyId } });
    if (!user) throw new NotFoundException('Usuário não encontrado');
    return user;
  }

  async update(companyId: string, id: string, dto: Partial<CreateUserDto>) {
    await this.findOne(companyId, id);
    return this.prisma.user.update({ where: { id }, data: dto });
  }

  async deactivate(companyId: string, id: string) {
    await this.findOne(companyId, id);
    return this.prisma.user.update({ where: { id }, data: { status: 'INACTIVE' } });
  }
}
