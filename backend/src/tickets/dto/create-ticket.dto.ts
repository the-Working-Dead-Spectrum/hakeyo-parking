import { IsString, IsNumber, IsEnum, IsOptional, IsDateString, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { VehicleType, TicketStatus } from '@prisma/client';

export class CreateTicketDto {
  @ApiProperty({ example: 'AB-123-CD' })
  @IsString()
  vehiclePlate: string;

  @ApiProperty({ enum: VehicleType, example: VehicleType.CAR })
  @IsEnum(VehicleType)
  vehicleType: VehicleType;

  @ApiProperty({ example: '2025-01-15T08:00:00.000Z' })
  @IsDateString()
  entryTime: string;

  @ApiProperty({ example: '2025-01-15T18:00:00.000Z' })
  @IsDateString()
  exitTime: string;

  @ApiProperty({ example: 10 })
  @IsNumber()
  @Min(0)
  durationHours: number;

  @ApiProperty({ example: 2000 })
  @IsNumber()
  @Min(0)
  amount: number;

  @ApiProperty({ enum: TicketStatus, example: TicketStatus.PENDING, required: false })
  @IsOptional()
  @IsEnum(TicketStatus)
  status?: TicketStatus;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  vehicleId?: string;
}