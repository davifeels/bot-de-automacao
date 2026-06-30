import { Body, Controller, Get, Patch, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { CurrentUser, AuthenticatedUser } from '@common/decorators/current-user.decorator';
import { Roles } from '@common/decorators/roles.decorator';
import { CompaniesService } from '../application/companies.service';
import { UpdateCompanyDto } from '../application/dto/update-company.dto';
import { ConnectWhatsappNumberDto } from '../application/dto/connect-whatsapp-number.dto';

@ApiTags('companies')
@Controller('companies')
export class CompaniesController {
  constructor(private readonly companies: CompaniesService) {}

  @Get('me')
  findMe(@CurrentUser() user: AuthenticatedUser) {
    return this.companies.findMe(user.companyId);
  }

  @Roles(UserRole.OWNER, UserRole.ADMIN)
  @Patch('me')
  update(@CurrentUser() user: AuthenticatedUser, @Body() dto: UpdateCompanyDto) {
    return this.companies.update(user.companyId, dto);
  }

  @Get('me/whatsapp-numbers')
  listWhatsappNumbers(@CurrentUser() user: AuthenticatedUser) {
    return this.companies.listWhatsappNumbers(user.companyId);
  }

  @Roles(UserRole.OWNER, UserRole.ADMIN)
  @Post('me/whatsapp-numbers')
  connectWhatsappNumber(@CurrentUser() user: AuthenticatedUser, @Body() dto: ConnectWhatsappNumberDto) {
    return this.companies.connectWhatsappNumber(user.companyId, dto);
  }
}
