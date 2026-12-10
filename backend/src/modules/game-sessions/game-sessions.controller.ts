import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { RoleType } from '@prisma/client';
import { CurrentUser, type CurrentUserData } from '../../common/decorators/current-user.decorator.js';
import { RequireModule } from '../../common/decorators/require-module.decorator.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { ModuleGuard } from '../../common/guards/module.guard.js';
import { RolesGuard } from '../../common/guards/roles.guard.js';
import { TenantGuard } from '../../common/guards/tenant.guard.js';
import { resolveScopedSchoolId } from '../../common/utils/tenant.util.js';
import { CreateGameSessionDto, RecordScoreDto } from './dto/game-sessions.dto.js';
import { GameSessionsService } from './game-sessions.service.js';

@Controller('game-sessions')
@UseGuards(JwtAuthGuard, RolesGuard, TenantGuard, ModuleGuard)
@RequireModule('M08')
export class GameSessionsController {
  constructor(private readonly gameSessionsService: GameSessionsService) {}

  @Post()
  @Roles(RoleType.ROOT, RoleType.SCHOOL_ADMIN, RoleType.TEACHER)
  create(@Body() dto: CreateGameSessionDto, @CurrentUser() user: CurrentUserData) {
    const schoolId = resolveScopedSchoolId(user, dto.schoolId);
    return this.gameSessionsService.createSession(schoolId, dto, user.id);
  }

  @Get(':id')
  @Roles(RoleType.ROOT, RoleType.SCHOOL_ADMIN, RoleType.TEACHER)
  findOne(@Param('id') id: string, @CurrentUser() user: CurrentUserData) {
    const isRoot = user.roles?.includes(RoleType.ROOT);
    return this.gameSessionsService.findOne(id, isRoot ? undefined : user.schoolId);
  }

  @Post(':id/scores')
  @Roles(RoleType.ROOT, RoleType.SCHOOL_ADMIN, RoleType.TEACHER, RoleType.STUDENT)
  recordScore(
    @Param('id') id: string,
    @Body() dto: RecordScoreDto,
    @CurrentUser() user: CurrentUserData,
  ) {
    const isRoot = user.roles?.includes(RoleType.ROOT);
    return this.gameSessionsService.recordScore(id, isRoot ? undefined : user.schoolId, dto);
  }

  @Patch(':id/complete')
  @Roles(RoleType.ROOT, RoleType.SCHOOL_ADMIN, RoleType.TEACHER)
  complete(@Param('id') id: string, @CurrentUser() user: CurrentUserData) {
    const isRoot = user.roles?.includes(RoleType.ROOT);
    return this.gameSessionsService.completeSession(id, isRoot ? undefined : user.schoolId);
  }
}
