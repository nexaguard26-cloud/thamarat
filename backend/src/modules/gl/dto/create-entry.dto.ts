import {
  IsDateString,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Min,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CreateEntryDto {
  @ApiProperty()
  @IsUUID()
  batch_id: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  entry_number?: string;

  @ApiProperty()
  @IsDateString()
  entry_date: Date;

  @ApiProperty()
  @IsString()
  description_ar: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  description_en?: string;

  @ApiProperty()
  @IsUUID()
  account_id: string;

  @ApiProperty({ required: false })
  @IsUUID()
  @IsOptional()
  fund_id?: string;

  @ApiProperty({ required: false })
  @IsUUID()
  @IsOptional()
  project_id?: string;

  @ApiProperty({ default: 0 })
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  debit_amount?: number = 0;

  @ApiProperty({ default: 0 })
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  credit_amount?: number = 0;

  @ApiProperty({ default: 'YER' })
  @IsString()
  @IsOptional()
  currency?: string = 'YER';

  @ApiProperty({ default: 1 })
  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  exchange_rate?: number = 1;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  line_memo?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  source_type?: string;

  @ApiProperty({ required: false })
  @IsUUID()
  @IsOptional()
  source_id?: string;
}
