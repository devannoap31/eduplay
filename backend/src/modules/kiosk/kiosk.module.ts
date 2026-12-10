import { Module } from '@nestjs/common';
import { KioskGuard } from '../../common/guards/kiosk.guard.js';
import { GameSessionsModule } from '../game-sessions/game-sessions.module.js';
import { KioskController, TkKioskAdminController } from './kiosk.controller.js';
import { KioskService } from './kiosk.service.js';

@Module({
  imports: [GameSessionsModule],
  controllers: [TkKioskAdminController, KioskController],
  providers: [KioskService, KioskGuard],
  exports: [KioskService, KioskGuard],
})
export class KioskModule {}
