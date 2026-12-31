import { Module } from '@nestjs/common';
import { MediaModule } from '../media/media.module.js';
import { GameCenterController } from './game-center.controller.js';
import { GameCenterService } from './game-center.service.js';
import { PictureWordMatchQuestionsController } from './picture-word-match-questions.controller.js';
import { PictureWordMatchQuestionsService } from './picture-word-match-questions.service.js';

@Module({
  imports: [MediaModule],
  controllers: [GameCenterController, PictureWordMatchQuestionsController],
  providers: [GameCenterService, PictureWordMatchQuestionsService],
  exports: [GameCenterService, PictureWordMatchQuestionsService],
})
export class GameCenterModule {}
