import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class ConnectWhatsappNumberDto {
  @ApiProperty({ description: 'phone_number_id retornado pela Meta ao configurar o número na Cloud API' })
  @IsString()
  phoneNumberId: string;

  @ApiProperty({ example: '+5511999999999' })
  @IsString()
  displayNumber: string;

  @ApiProperty({ description: 'Access token permanente do número (será criptografado em repouso)' })
  @IsString()
  accessToken: string;
}
