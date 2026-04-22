import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { SmsService } from './sms.service.js';
import { ParseSmsDto } from './dto/parse-sms.dto.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import type { User } from '../../generated/prisma/client.js';

@Controller('sms')
@UseGuards(JwtAuthGuard)
export class SmsController {
  constructor(private smsService: SmsService) {}

  @Post('parse')
  parse(@CurrentUser() user: User, @Body() dto: ParseSmsDto) {
    return this.smsService.parseSms(user.id, dto.smsBody);
  }
}
