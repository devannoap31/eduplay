import { Body, Controller, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { RoleType } from '@prisma/client';
import { CurrentUser, type CurrentUserData } from '../../common/decorators/current-user.decorator.js';
import { KioskContext, type KioskContextData } from '../../common/decorators/kiosk-context.decorator.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { KioskGuard } from '../../common/guards/kiosk.guard.js';
import { RolesGuard } from '../../common/guards/roles.guard.js';
import { TenantGuard } from '../../common/guards/tenant.guard.js';
import { SubmitGuidedWritingResultDto } from './dto/guided-writing.dto.js';
import { GuidedWritingService } from './guided-writing.service.js';

@Controller('games/guided-writing')
export class GuidedWritingController {
  constructor(private readonly guidedWritingService: GuidedWritingService) {}

  @Get('classes')
  @UseGuards(KioskGuard)
  getKioskClasses(@KioskContext() kiosk: KioskContextData) {
    return this.guidedWritingService.getKioskClasses(kiosk);
  }

  @Get('students')
  @UseGuards(KioskGuard)
  getKioskStudents(
    @KioskContext() kiosk: KioskContextData,
    @Query('classId') classId?: string,
  ) {
    return this.guidedWritingService.getKioskStudents(kiosk, classId);
  }

  @Post('results')
  @UseGuards(KioskGuard)
  submitResult(
    @KioskContext() kiosk: KioskContextData,
    @Body() dto: SubmitGuidedWritingResultDto,
  ) {
    return this.guidedWritingService.submitResult(kiosk, dto);
  }

  @Get('progress')
  @UseGuards(JwtAuthGuard, RolesGuard, TenantGuard)
  @Roles(RoleType.ROOT, RoleType.SCHOOL_ADMIN, RoleType.TEACHER)
  getOverviewProgress(
    @CurrentUser() user: CurrentUserData,
    @Query('classId') classId?: string,
  ) {
    return this.guidedWritingService.getOverviewProgress(user, classId);
  }

  @Get('students/:studentId/progress')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(
    RoleType.ROOT,
    RoleType.SCHOOL_ADMIN,
    RoleType.TEACHER,
    RoleType.PARENT,
    RoleType.STUDENT,
  )
  getStudentProgress(
    @Param('studentId') studentId: string,
    @CurrentUser() user: CurrentUserData,
  ) {
    return this.guidedWritingService.getStudentProgress(studentId, user);
  }
}
