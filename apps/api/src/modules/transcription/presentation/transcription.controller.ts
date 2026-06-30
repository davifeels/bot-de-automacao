import { Controller, Get, Param } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CurrentUser, AuthenticatedUser } from '@common/decorators/current-user.decorator';
import { TranscriptionService } from '../application/transcription.service';

@ApiTags('transcription')
@Controller('transcriptions')
export class TranscriptionController {
  constructor(private readonly transcription: TranscriptionService) {}

  @Get(':id')
  findOne(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.transcription.findOne(user.id, id);
  }
}
