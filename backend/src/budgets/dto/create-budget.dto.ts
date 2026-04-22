import { IsString, IsNotEmpty, IsNumber, IsOptional } from 'class-validator';

export class CreateBudgetDto {
  @IsString()
  @IsOptional()
  categoryId?: string;

  @IsNumber()
  amount: number;

  @IsString()
  @IsNotEmpty()
  month: string;
}
