import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { RoleType } from '@prisma/client';
import { CurrentUser, type CurrentUserData } from '../../common/decorators/current-user.decorator.js';
import { KioskContext, type KioskContextData } from '../../common/decorators/kiosk-context.decorator.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { KioskGuard } from '../../common/guards/kiosk.guard.js';
import { RolesGuard } from '../../common/guards/roles.guard.js';
import { CreateGameSessionDto, RecordScoreDto } from '../game-sessions/dto/game-sessions.dto.js';
import { GameSessionsService } from '../game-sessions/game-sessions.service.js';
import { PictureWordMatchQuestionsService } from '../game-center/picture-word-match-questions.service.js';
import { UpsertMyAccessCodeDto, UpsertSortItConfigDto, VerifyAccessCodeDto } from './dto/kiosk.dto.js';
import { KioskService } from './kiosk.service.js';

@Controller('game-access')
export class GameAccessController {
  constructor(
    private readonly kioskService: KioskService,
    private readonly gameSessionsService: GameSessionsService,
    private readonly pwmQuestionsService: PictureWordMatchQuestionsService,
  ) {}

  @Get('my-code')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleType.SCHOOL_ADMIN, RoleType.TEACHER)
  getMyCode(@CurrentUser() user: CurrentUserData) {
    return this.kioskService.getMyAccessCode(user);
  }

  @Put('my-code')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleType.SCHOOL_ADMIN, RoleType.TEACHER)
  upsertMyCode(
    @Body() dto: UpsertMyAccessCodeDto,
    @CurrentUser() user: CurrentUserData,
  ) {
    return this.kioskService.upsertMyAccessCode(dto, user);
  }

  @Post('verify')
  verify(@Body() dto: VerifyAccessCodeDto) {
    return this.kioskService.verifyAccessCode(dto.code);
  }

  @Get('students')
  @UseGuards(KioskGuard)
  getStudents(@KioskContext() kiosk: KioskContextData) {
    return this.kioskService.getScopedStudents(kiosk);
  }

  @Get('sort-it-config')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleType.ROOT, RoleType.SCHOOL_ADMIN, RoleType.TEACHER)
  getMySortItConfig(@CurrentUser() user: CurrentUserData) {
    return this.kioskService.getGameConfigForUser(user.id, 'sort-it');
  }

  @Put('sort-it-config')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleType.ROOT, RoleType.SCHOOL_ADMIN, RoleType.TEACHER)
  upsertMySortItConfig(
    @Body() dto: UpsertSortItConfigDto,
    @CurrentUser() user: CurrentUserData,
  ) {
    return this.kioskService.upsertGameConfigForUser(user.id, 'sort-it', dto.configData);
  }

  @Get('sort-it-config/kiosk')
  @UseGuards(KioskGuard)
  getKioskSortItConfig(@KioskContext() kiosk: KioskContextData) {
    return this.kioskService.getGameConfigForKiosk(kiosk, 'sort-it');
  }

  @Get('games/picture-word-match/questions')
  @UseGuards(KioskGuard)
  async getPictureWordMatchQuestions(@KioskContext() kiosk: KioskContextData) {
    await this.kioskService.assertGameEnabled(kiosk.schoolId, 'picture-word-match');
    return this.pwmQuestionsService.findActiveForKiosk(kiosk);
  }

  @Post('sessions')
  @UseGuards(KioskGuard)
  async createGameSession(
    @KioskContext() kiosk: KioskContextData,
    @Body() dto: CreateGameSessionDto,
  ) {
    await this.kioskService.assertGameEnabled(kiosk.schoolId, dto.gameSlug);
    return this.gameSessionsService.createSession(kiosk.schoolId, {
      ...dto,
      classId: dto.classId ?? kiosk.classIds?.[0],
    });
  }

  @Post('sessions/:id/scores')
  @UseGuards(KioskGuard)
  recordScore(
    @KioskContext() kiosk: KioskContextData,
    @Param('id') id: string,
    @Body() dto: RecordScoreDto,
  ) {
    return this.gameSessionsService.recordScore(id, kiosk.schoolId, dto);
  }

  @Patch('sessions/:id/complete')
  @UseGuards(KioskGuard)
  completeGameSession(
    @KioskContext() kiosk: KioskContextData,
    @Param('id') id: string,
  ) {
    return this.gameSessionsService.completeSession(id, kiosk.schoolId);
  }
}
