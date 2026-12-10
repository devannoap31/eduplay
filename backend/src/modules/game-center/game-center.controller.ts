import { Controller, Get, Param, Query } from '@nestjs/common';
import { EducationStage } from '@prisma/client';
import { GameCenterService } from './game-center.service.js';

@Controller('games')
export class GameCenterController {
  constructor(private readonly gameCenterService: GameCenterService) {}

  @Get()
  findAll(@Query('stage') stage?: EducationStage) {
    return this.gameCenterService.findAll(stage);
  }

  @Get(':slug')
  findBySlug(@Param('slug') slug: string) {
    return this.gameCenterService.findBySlug(slug);
  }
}
