import { Module } from '@nestjs/common';
import { GameCenterController } from './game-center.controller.js';
import { GameCenterService } from './game-center.service.js';

@Module({
  controllers: [GameCenterController],
  providers: [GameCenterService],
  exports: [GameCenterService],
})
export class GameCenterModule {}
