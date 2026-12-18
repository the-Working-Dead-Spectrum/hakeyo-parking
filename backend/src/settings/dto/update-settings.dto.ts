import { IsNumber, IsString, IsOptional, IsBoolean, Min, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateSettingsDto {
  @ApiProperty({ example: 2000, required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  ratePer24h?: number;

  @ApiProperty({ example: 'XOF', required: false, maxLength: 3 })
  @IsOptional()
  @IsString()
  @MaxLength(3)
  currency?: string;

  @ApiProperty({ example: 'Africa/Abidjan', required: false, maxLength: 50 })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  timezone?: string;

  @ApiProperty({ example: 'HAKEYO', required: false, maxLength: 100 })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  parkingName?: string;

  @ApiProperty({ example: false, required: false })
  @IsOptional()
  @IsBoolean()
  smsEnabled?: boolean;

  @ApiProperty({ example: 'mock', required: false, maxLength: 50 })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  smsProvider?: string;
}