import {
  Body,
  Controller,
  Get,
  Param,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { RoleType } from '@prisma/client';
import { CurrentUser, type CurrentUserData } from '../../common/decorators/current-user.decorator.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../common/guards/roles.guard.js';
import { TenantGuard } from '../../common/guards/tenant.guard.js';
import { ToggleModuleDto } from './dto/platform-admin.dto.js';
import { PlatformAdminService } from './platform-admin.service.js';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
export class PlatformAdminController {
  constructor(private readonly platformAdminService: PlatformAdminService) {}

  @Get('schools/:schoolId/modules')
  @UseGuards(TenantGuard)
  @Roles(RoleType.ROOT, RoleType.SCHOOL_ADMIN)
  getSchoolModules(@Param('schoolId') schoolId: string) {
    return this.platformAdminService.getSchoolModules(schoolId);
  }

  @Put('schools/:schoolId/modules/:moduleCode')
  @Roles(RoleType.ROOT)
  setSchoolModule(
    @Param('schoolId') schoolId: string,
    @Param('moduleCode') moduleCode: string,
    @Body() dto: ToggleModuleDto,
    @CurrentUser() user: CurrentUserData,
  ) {
    return this.platformAdminService.setSchoolModule(
      schoolId,
      moduleCode,
      dto,
      user.id,
    );
  }

  @Get('audit-logs')
  @Roles(RoleType.ROOT)
  getAuditLogs(
    @Query('schoolId') schoolId?: string,
    @Query('limit') limit?: string,
  ) {
    const parsedLimit = limit ? Number.parseInt(limit, 10) : 50;
    return this.platformAdminService.getAuditLogs(
      schoolId,
      Number.isNaN(parsedLimit) ? 50 : parsedLimit,
    );
  }
}
