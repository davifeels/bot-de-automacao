import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CurrentUser, AuthenticatedUser } from '@common/decorators/current-user.decorator';
import { PrismaService } from '@infra/prisma/prisma.service';

@ApiTags('dashboard')
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('stats')
  async stats(@CurrentUser() user: AuthenticatedUser) {
    const [totalUsers, totalEvents, totalTransactions, totalClients] = await Promise.all([
      this.prisma.user.count({ where: { companyId: user.companyId } }),
      this.prisma.event.count({ where: { user: { companyId: user.companyId } } }),
      this.prisma.transaction.count({ where: { user: { companyId: user.companyId } } }),
      this.prisma.client.count({ where: { user: { companyId: user.companyId } } }),
    ]);

    return { totalUsers, totalEvents, totalTransactions, totalClients };
  }
}
