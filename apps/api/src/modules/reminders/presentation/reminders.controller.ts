import { Body, Controller, Delete, Get, Param, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CurrentUser, AuthenticatedUser } from '@common/decorators/current-user.decorator';
import { RemindersService } from '../application/reminders.service';
import { CreateReminderDto } from '../application/dto/create-reminder.dto';

@ApiTags('reminders')
@Controller()
export class RemindersController {
  constructor(private readonly reminders: RemindersService) {}

  @Post('events/:eventId/reminders')
  create(
    @CurrentUser() user: AuthenticatedUser,
    @Param('eventId') eventId: string,
    @Body() dto: CreateReminderDto,
  ) {
    return this.reminders.create(user.id, eventId, dto);
  }

  @Get('events/:eventId/reminders')
  findByEvent(@CurrentUser() user: AuthenticatedUser, @Param('eventId') eventId: string) {
    return this.reminders.findByEvent(user.id, eventId);
  }

  @Delete('reminders/:id')
  remove(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.reminders.remove(user.id, id);
  }
}
