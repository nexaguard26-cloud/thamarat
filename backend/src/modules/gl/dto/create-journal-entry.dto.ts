import { Type } from 'class-transformer';
import { IsArray, IsDateString, IsOptional, IsString, ValidateNested } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { CreateBatchDto } from './create-batch.dto';
import { CreateEntryDto } from './create-entry.dto';

export class CreateJournalEntryDto {
  @ApiProperty({ type: CreateBatchDto })
  @ValidateNested()
  @Type(() => CreateBatchDto)
  batch: Partial<CreateBatchDto>;

  @ApiProperty({ type: [CreateEntryDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateEntryDto)
  entries: CreateEntryDto[];
}
