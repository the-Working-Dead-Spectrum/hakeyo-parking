import { IsString, IsEnum, IsNumber, Min, IsOptional, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { PaymentMethod } from '@prisma/client';

export class CreatePaymentDto {
  @ApiProperty({ example: 'uuid-of-ticket' })
  @IsString()
  ticketId: string;

  @ApiProperty({ enum: PaymentMethod, example: PaymentMethod.CASH })
  @IsEnum(PaymentMethod)
  method: PaymentMethod;

  @ApiProperty({ example: 2000 })
  @IsNumber()
  @Min(1)
  amount: number;

  @ApiProperty({ example: 'MP250115001', required: false, maxLength: 50 })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  reference?: string;

  @ApiProperty({ example: 'Paid in cash', required: false, maxLength: 500 })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  notes?: string;
}