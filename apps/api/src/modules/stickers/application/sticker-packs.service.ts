import { Injectable } from '@nestjs/common';
import { PrismaService } from '@infra/prisma/prisma.service';
import { CreateStickerPackDto } from './dto/create-sticker-pack.dto';

@Injectable()
export class StickerPacksService {
  constructor(private readonly prisma: PrismaService) {}

  create(userId: string, dto: CreateStickerPackDto) {
    return this.prisma.stickerPack.create({ data: { userId, name: dto.name } });
  }

  findAll(userId: string) {
    return this.prisma.stickerPack.findMany({
      where: { userId },
      include: { stickers: true },
      orderBy: { createdAt: 'desc' },
    });
  }
}
