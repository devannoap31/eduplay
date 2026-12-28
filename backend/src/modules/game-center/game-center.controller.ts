import { Body, Controller, Delete, Get, Param, Put, Query, UseGuards } from '@nestjs/common';
import { EducationStage, RoleType } from '@prisma/client';
import { RequireModule } from '../../common/decorators/require-module.decorator.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { ModuleGuard } from '../../common/guards/module.guard.js';
import { RolesGuard } from '../../common/guards/roles.guard.js';
import { TenantGuard } from '../../common/guards/tenant.guard.js';
import { SaveGameConfigurationsDto } from './dto/game-center.dto.js';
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

  @Put(':slug/configurations')
  @UseGuards(JwtAuthGuard, RolesGuard, TenantGuard, ModuleGuard)
  @RequireModule('M13')
  @Roles(RoleType.ROOT, RoleType.SCHOOL_ADMIN, RoleType.TEACHER)
  saveConfigurations(
    @Param('slug') slug: string,
    @Body() dto: SaveGameConfigurationsDto,
  ) {
    return this.gameCenterService.saveConfigurations(slug, dto);
  }

  @Delete(':slug/configurations')
  @UseGuards(JwtAuthGuard, RolesGuard, TenantGuard, ModuleGuard)
  @RequireModule('M13')
  @Roles(RoleType.ROOT, RoleType.SCHOOL_ADMIN, RoleType.TEACHER)
  resetConfigurations(@Param('slug') slug: string) {
    return this.gameCenterService.resetConfigurations(slug);
  }
}
