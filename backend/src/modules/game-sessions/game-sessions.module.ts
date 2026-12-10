import { Module } from '@nestjs/common';
import { GameSessionsController } from './game-sessions.controller.js';
import { GameSessionsService } from './game-sessions.service.js';

@Module({
  controllers: [GameSessionsController],
  providers: [GameSessionsService],
  exports: [GameSessionsService],
})
export class GameSessionsModule {}
