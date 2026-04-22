import { Module } from '@nestjs/common';
import { SmsController } from './sms.controller.js';
import { SmsService } from './sms.service.js';
import { OllamaService } from './ollama.service.js';

@Module({
  controllers: [SmsController],
  providers: [SmsService, OllamaService],
  exports: [SmsService],
})
export class SmsModule {}
