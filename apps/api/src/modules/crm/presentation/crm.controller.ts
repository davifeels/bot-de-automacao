import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CurrentUser, AuthenticatedUser } from '@common/decorators/current-user.decorator';
import { CrmService } from '../application/crm.service';
import { CreateClientDto } from '../application/dto/create-client.dto';
import { CreateInteractionDto } from '../application/dto/create-interaction.dto';

@ApiTags('crm')
@Controller()
export class CrmController {
  constructor(private readonly crm: CrmService) {}

  @Post('clients')
  create(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateClientDto) {
    return this.crm.create(user.id, dto);
  }

  @Get('clients')
  findAll(@CurrentUser() user: AuthenticatedUser, @Query('q') q?: string) {
    return this.crm.findAll(user.id, q);
  }

  @Get('clients/:id')
  findOne(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.crm.findOne(user.id, id);
  }

  @Patch('clients/:id')
  update(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string, @Body() dto: Partial<CreateClientDto>) {
    return this.crm.update(user.id, id, dto);
  }

  @Post('clients/:id/interactions')
  addInteraction(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: CreateInteractionDto,
  ) {
    return this.crm.addInteraction(user.id, id, dto);
  }
}
