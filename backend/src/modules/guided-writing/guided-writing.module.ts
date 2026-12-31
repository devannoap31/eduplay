import { Module } from '@nestjs/common';
import { KioskModule } from '../kiosk/kiosk.module.js';
import { GuidedWritingController } from './guided-writing.controller.js';
import { GuidedWritingService } from './guided-writing.service.js';

@Module({
  imports: [KioskModule],
  controllers: [GuidedWritingController],
  providers: [GuidedWritingService],
  exports: [GuidedWritingService],
})
export class GuidedWritingModule {}
