import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CurrentUser, AuthenticatedUser } from '@common/decorators/current-user.decorator';
import { AutomationsService } from '../application/automations.service';
import { CreateAutomationDto } from '../application/dto/create-automation.dto';

@ApiTags('automations')
@Controller('automations')
export class AutomationsController {
  constructor(private readonly automations: AutomationsService) {}

  @Post()
  create(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateAutomationDto) {
    return this.automations.create(user.companyId, dto);
  }

  @Get()
  findAll(@CurrentUser() user: AuthenticatedUser) {
    return this.automations.findAll(user.companyId);
  }

  @Patch(':id')
  update(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: Partial<CreateAutomationDto> & { isActive?: boolean },
  ) {
    return this.automations.update(user.companyId, id, dto);
  }

  @Delete(':id')
  remove(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.automations.remove(user.companyId, id);
  }

  @Get(':id/runs')
  runs(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.automations.runs(user.companyId, id);
  }
}
