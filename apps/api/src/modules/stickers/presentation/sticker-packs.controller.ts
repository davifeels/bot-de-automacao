import { Body, Controller, Get, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CurrentUser, AuthenticatedUser } from '@common/decorators/current-user.decorator';
import { StickerPacksService } from '../application/sticker-packs.service';
import { CreateStickerPackDto } from '../application/dto/create-sticker-pack.dto';

@ApiTags('stickers')
@Controller('sticker-packs')
export class StickerPacksController {
  constructor(private readonly packs: StickerPacksService) {}

  @Post()
  create(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateStickerPackDto) {
    return this.packs.create(user.id, dto);
  }

  @Get()
  findAll(@CurrentUser() user: AuthenticatedUser) {
    return this.packs.findAll(user.id);
  }
}
