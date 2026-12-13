import { IsString, IsOptional, IsIn, IsDateString, IsNumber, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateSponsorshipDto {
  @IsString()
  recipient_user_id: string;

  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  message?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  amount?: number;

  @IsOptional()
  @IsString()
  currency?: string;

  @IsOptional()
  @IsDateString()
  start_date?: string;

  @IsOptional()
  @IsDateString()
  end_date?: string;
}

export class UpdateSponsorshipStatusDto {
  @IsString()
  @IsIn(['Proposed', 'Pending', 'Active', 'Completed', 'Cancelled'])
  status: string;
}
