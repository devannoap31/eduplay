import { Module } from '@nestjs/common';
import { GameSessionsController } from './game-sessions.controller.js';
import { GameSessionGateway } from './game-session.gateway.js';
import { GameSessionsService } from './game-sessions.service.js';

@Module({
  controllers: [GameSessionsController],
  providers: [GameSessionsService, GameSessionGateway],
  exports: [GameSessionsService, GameSessionGateway],
})
export class GameSessionsModule {}
