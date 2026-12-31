import { Body, Controller, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { RoleType } from '@prisma/client';
import { CurrentUser, type CurrentUserData } from '../../common/decorators/current-user.decorator.js';
import { RequireModule } from '../../common/decorators/require-module.decorator.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { ModuleGuard } from '../../common/guards/module.guard.js';
import { RolesGuard } from '../../common/guards/roles.guard.js';
import { TenantGuard } from '../../common/guards/tenant.guard.js';
import { CreateObservationDto } from './dto/reports.dto.js';
import { ReportsService } from './reports.service.js';

@Controller()
@UseGuards(JwtAuthGuard, RolesGuard, TenantGuard)
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('reports/summary')
  @Roles(RoleType.SCHOOL_ADMIN, RoleType.TEACHER)
  getSummary(
    @CurrentUser() user: CurrentUserData,
    @Query('period') period?: string,
    @Query('date') date?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.reportsService.getSummary(user, {
      period: period?.trim() || undefined,
      date: date?.trim() || undefined,
      startDate: startDate?.trim() || undefined,
      endDate: endDate?.trim() || undefined,
    });
  }

  @Get('reports/game-scores')
  @Roles(RoleType.SCHOOL_ADMIN, RoleType.TEACHER)
  getGameScores(
    @CurrentUser() user: CurrentUserData,
    @Query('gameSlug') gameSlug?: string,
    @Query('studentId') studentId?: string,
    @Query('period') period?: string,
    @Query('date') date?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('limit') limit?: string,
  ) {
    const parsedLimit = limit ? Number.parseInt(limit, 10) : 200;
    return this.reportsService.getGameScores(user, {
      gameSlug: gameSlug?.trim() || undefined,
      studentId: studentId?.trim() || undefined,
      period: period?.trim() || undefined,
      date: date?.trim() || undefined,
      startDate: startDate?.trim() || undefined,
      endDate: endDate?.trim() || undefined,
      limit: Number.isNaN(parsedLimit) ? 200 : Math.min(500, Math.max(1, parsedLimit)),
    });
  }

  @Get('reports/students/:studentId')
  @Roles(RoleType.SCHOOL_ADMIN, RoleType.TEACHER)
  getStudentReport(
    @Param('studentId') studentId: string,
    @CurrentUser() user: CurrentUserData,
    @Query('period') period?: string,
    @Query('date') date?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.reportsService.getStudentReport(studentId, user, {
      period: period?.trim() || undefined,
      date: date?.trim() || undefined,
      startDate: startDate?.trim() || undefined,
      endDate: endDate?.trim() || undefined,
    });
  }

  @Get('tk/students/:studentId/observations')
  @UseGuards(ModuleGuard)
  @RequireModule('M10')
  @Roles(RoleType.SCHOOL_ADMIN, RoleType.TEACHER)
  listObservations(
    @Param('studentId') studentId: string,
    @CurrentUser() user: CurrentUserData,
  ) {
    return this.reportsService.listObservations(studentId, user);
  }

  @Post('tk/students/:studentId/observations')
  @UseGuards(ModuleGuard)
  @RequireModule('M10')
  @Roles(RoleType.SCHOOL_ADMIN, RoleType.TEACHER)
  createObservation(
    @Param('studentId') studentId: string,
    @Body() dto: CreateObservationDto,
    @CurrentUser() user: CurrentUserData,
  ) {
    return this.reportsService.createObservation(studentId, dto, user);
  }
}
