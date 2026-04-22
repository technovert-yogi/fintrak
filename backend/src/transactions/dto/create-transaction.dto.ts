import { IsString, IsNotEmpty, IsNumber, IsOptional, IsEnum, IsDateString } from 'class-validator';
import { TransactionType, TransactionSource } from '../../../generated/prisma/client.js';

export class CreateTransactionDto {
  @IsString()
  @IsNotEmpty()
  categoryId: string;

  @IsEnum(TransactionType)
  type: TransactionType;

  @IsNumber()
  amount: number;

  @IsString()
  @IsNotEmpty()
  merchant: string;

  @IsString()
  @IsOptional()
  note?: string;

  @IsDateString()
  date: string;

  @IsEnum(TransactionSource)
  @IsOptional()
  source?: TransactionSource;
}
