import { IsEmail, IsString, MinLength, IsOptional, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { UserRole } from '../../auth/dto/register.dto';

export class CreateUserDto {
  @ApiProperty({ example: 'agent@parking.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'password123', minLength: 6 })
  @IsString()
  @MinLength(6)
  password: string;

  @ApiProperty({ example: 'John Doe' })
  @IsString()
  @MinLength(2)
  name: string;

  @ApiProperty({ enum: UserRole, example: UserRole.AGENT, required: false })
  @IsOptional()
  @IsEnum(UserRole)
  role?: UserRole;
}