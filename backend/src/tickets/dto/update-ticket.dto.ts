import { IsString, IsNumber, IsEnum, IsOptional, IsDateString, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { TicketStatus } from '@prisma/client';

export class UpdateTicketDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  vehiclePlate?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsDateString()
  entryTime?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsDateString()
  exitTime?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  durationHours?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  amount?: number;

  @ApiProperty({ enum: TicketStatus, example: TicketStatus.PENDING, required: false })
  @IsOptional()
  @IsEnum(TicketStatus)
  status?: TicketStatus;
}