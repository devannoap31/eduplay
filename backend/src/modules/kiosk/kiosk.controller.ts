import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { RoleType } from '@prisma/client';
import { CurrentUser, type CurrentUserData } from '../../common/decorators/current-user.decorator.js';
import { KioskContext, type KioskContextData } from '../../common/decorators/kiosk-context.decorator.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { KioskGuard } from '../../common/guards/kiosk.guard.js';
import { RolesGuard } from '../../common/guards/roles.guard.js';
import { TenantGuard } from '../../common/guards/tenant.guard.js';
import { CreateGameSessionDto, RecordScoreDto } from '../game-sessions/dto/game-sessions.dto.js';
import { GameSessionsService } from '../game-sessions/game-sessions.service.js';
import { CreateKioskTokenDto, VerifyKioskPinDto } from './dto/kiosk.dto.js';
import { KioskService } from './kiosk.service.js';

@Controller('tk')
@UseGuards(JwtAuthGuard, RolesGuard, TenantGuard)
export class TkKioskAdminController {
  constructor(private readonly kioskService: KioskService) {}

  @Get('classes/:classId/kiosk-tokens')
  @Roles(RoleType.ROOT, RoleType.SCHOOL_ADMIN, RoleType.TEACHER)
  listTokens(@Param('classId') classId: string, @CurrentUser() user: CurrentUserData) {
    return this.kioskService.listClassTokens(classId, user);
  }

  @Post('classes/:classId/kiosk-tokens')
  @Roles(RoleType.ROOT, RoleType.SCHOOL_ADMIN, RoleType.TEACHER)
  createToken(
    @Param('classId') classId: string,
    @Body() dto: CreateKioskTokenDto,
    @CurrentUser() user: CurrentUserData,
  ) {
    return this.kioskService.createClassToken(classId, dto, user);
  }

  @Delete('kiosk-tokens/:id')
  @Roles(RoleType.ROOT, RoleType.SCHOOL_ADMIN, RoleType.TEACHER)
  revokeToken(@Param('id') id: string, @CurrentUser() user: CurrentUserData) {
    return this.kioskService.revokeToken(id, user);
  }
}

@Controller('kiosk')
@UseGuards(KioskGuard)
export class KioskController {
  constructor(
    private readonly kioskService: KioskService,
    private readonly gameSessionsService: GameSessionsService,
  ) {}

  @Get('session')
  getSession(@KioskContext() kiosk: KioskContextData) {
    return this.kioskService.getKioskSession(kiosk);
  }

  @Get('students')
  getStudents(@KioskContext() kiosk: KioskContextData) {
    return this.kioskService.getKioskStudents(kiosk);
  }

  @Post('verify-pin')
  verifyPin(@KioskContext() kiosk: KioskContextData, @Body() dto: VerifyKioskPinDto) {
    return this.kioskService.verifySupervisorPin(kiosk, dto.pin);
  }

  @Post('game-sessions')
  createGameSession(
    @KioskContext() kiosk: KioskContextData,
    @Body() dto: CreateGameSessionDto,
  ) {
    return this.gameSessionsService.createSession(kiosk.schoolId, {
      ...dto,
      classId: kiosk.classId,
    });
  }

  @Post('game-sessions/:id/scores')
  recordScore(
    @KioskContext() kiosk: KioskContextData,
    @Param('id') id: string,
    @Body() dto: RecordScoreDto,
  ) {
    return this.gameSessionsService.recordScore(id, kiosk.schoolId, dto);
  }

  @Patch('game-sessions/:id/complete')
  completeGameSession(
    @KioskContext() kiosk: KioskContextData,
    @Param('id') id: string,
  ) {
    return this.gameSessionsService.completeSession(id, kiosk.schoolId);
  }
}
