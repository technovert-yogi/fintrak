import { IsString, IsNotEmpty, MinLength } from 'class-validator';

export class ParseSmsDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(10)
  smsBody: string;
}
