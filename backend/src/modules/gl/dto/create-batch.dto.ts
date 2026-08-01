import { IsDateString, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateBatchDto {
  @ApiProperty()
  @IsDateString()
  batch_date: Date;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  description_ar?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  description_en?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  source_type?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  source_reference?: string;
}
