import { IsNumber } from 'class-validator';

export class UpdateBudgetDto {
  @IsNumber()
  amount: number;
}
