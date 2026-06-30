import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { CurrentUser, AuthenticatedUser } from '@common/decorators/current-user.decorator';
import { Roles } from '@common/decorators/roles.decorator';
import { PrismaService } from '@infra/prisma/prisma.service';

@ApiTags('audit-logs')
@Controller('audit-logs')
export class AuditLogController {
  constructor(private readonly prisma: PrismaService) {}

  @Roles(UserRole.OWNER, UserRole.ADMIN)
  @Get()
  findAll(@CurrentUser() user: AuthenticatedUser, @Query('page') page = 1, @Query('pageSize') pageSize = 20) {
    return this.prisma.auditLog.findMany({
      where: { companyId: user.companyId },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    });
  }
}
