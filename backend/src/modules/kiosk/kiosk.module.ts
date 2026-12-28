import { Module } from '@nestjs/common';
import { KioskGuard } from '../../common/guards/kiosk.guard.js';
import { GameCenterModule } from '../game-center/game-center.module.js';
import { GameSessionsModule } from '../game-sessions/game-sessions.module.js';
import { GameAccessController } from './kiosk.controller.js';
import { KioskService } from './kiosk.service.js';

@Module({
  imports: [GameSessionsModule, GameCenterModule],
  controllers: [GameAccessController],
  providers: [KioskService, KioskGuard],
  exports: [KioskService, KioskGuard],
})
export class KioskModule {}
