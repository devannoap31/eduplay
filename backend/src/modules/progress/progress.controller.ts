import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { RoleType } from '@prisma/client';
import { CurrentUser, type CurrentUserData } from '../../common/decorators/current-user.decorator.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../common/guards/roles.guard.js';
import { TenantGuard } from '../../common/guards/tenant.guard.js';
import { ProgressService } from './progress.service.js';

@Controller('progress')
@UseGuards(JwtAuthGuard, RolesGuard, TenantGuard)
export class ProgressController {
  constructor(private readonly progressService: ProgressService) {}

  @Get('students/:studentId')
  @Roles(RoleType.ROOT, RoleType.SCHOOL_ADMIN, RoleType.TEACHER, RoleType.STUDENT)
  getStudentProgress(
    @Param('studentId') studentId: string,
    @CurrentUser() user: CurrentUserData,
  ) {
    return this.progressService.getStudentProgress(studentId, user);
  }
}
