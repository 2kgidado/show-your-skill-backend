import { IsString, IsOptional, IsIn } from 'class-validator';

export class CreatePostDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  caption?: string;

  @IsOptional()
  @IsString()
  skill_id?: string;

  @IsOptional()
  @IsIn(['Public', 'Followers', 'Private'])
  visibility?: string;

  @IsOptional()
  @IsIn(['Active', 'Draft', 'Archived'])
  status?: string;
}
