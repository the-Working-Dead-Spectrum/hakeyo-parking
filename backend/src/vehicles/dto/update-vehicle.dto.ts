import { IsString, IsEnum, MinLength, MaxLength, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { VehicleType, VehicleStatus } from '@prisma/client';

export class UpdateVehicleDto {
  @ApiProperty({ example: 'AB-123-CD', minLength: 2, maxLength: 20, required: false })
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(20)
  plate?: string;

  @ApiProperty({ enum: VehicleType, example: VehicleType.CAR, required: false })
  @IsOptional()
  @IsEnum(VehicleType)
  type?: VehicleType;

  @ApiProperty({ enum: VehicleStatus, example: VehicleStatus.PARKED, required: false })
  @IsOptional()
  @IsEnum(VehicleStatus)
  status?: VehicleStatus;
}