import { Injectable } from '@nestjs/common';
import { PrismaService } from '@infra/prisma/prisma.service';
import { EncryptionService } from '@infra/crypto/encryption.service';
import { UpdateCompanyDto } from './dto/update-company.dto';
import { ConnectWhatsappNumberDto } from './dto/connect-whatsapp-number.dto';

@Injectable()
export class CompaniesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly encryption: EncryptionService,
  ) {}

  findMe(companyId: string) {
    return this.prisma.company.findUniqueOrThrow({
      where: { id: companyId },
      include: { subscription: true },
    });
  }

  update(companyId: string, dto: UpdateCompanyDto) {
    return this.prisma.company.update({ where: { id: companyId }, data: dto });
  }

  listWhatsappNumbers(companyId: string) {
    return this.prisma.whatsappNumber.findMany({
      where: { companyId },
      select: { id: true, displayNumber: true, phoneNumberId: true, provider: true, isActive: true, createdAt: true },
    });
  }

  connectWhatsappNumber(companyId: string, dto: ConnectWhatsappNumberDto) {
    return this.prisma.whatsappNumber.create({
      data: {
        companyId,
        phoneNumberId: dto.phoneNumberId,
        displayNumber: dto.displayNumber,
        accessToken: this.encryption.encrypt(dto.accessToken),
      },
    });
  }
}
