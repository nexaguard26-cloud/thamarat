import { IsEmail, IsNotEmpty, IsOptional, IsString, MinLength, IsPhoneNumber } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterDto {
  @ApiProperty({ example: 'admin@thamarat.org' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ example: 'P@ssw0rd123' })
  @IsString()
  @IsNotEmpty()
  @MinLength(8)
  password: string;

  @ApiProperty({ example: 'أحمد' })
  @IsString()
  @IsOptional()
  first_name_ar?: string;

  @ApiProperty({ example: 'Ahmad' })
  @IsString()
  @IsOptional()
  first_name_en?: string;

  @ApiProperty({ example: 'محمد' })
  @IsString()
  @IsOptional()
  last_name_ar?: string;

  @ApiProperty({ example: 'Mohammed' })
  @IsString()
  @IsOptional()
  last_name_en?: string;

  @ApiProperty({ example: '+967777123456' })
  @IsString()
  @IsOptional()
  phone?: string;
}
