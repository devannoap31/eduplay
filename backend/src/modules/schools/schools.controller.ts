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
import { Roles } from '../../common/decorators/roles.decorator.js';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../common/guards/roles.guard.js';
import { TenantGuard } from '../../common/guards/tenant.guard.js';
import {
  CreateSchoolAdminDto,
  CreateSchoolDto,
  UpdateMySchoolCodeDto,
  UpdateSchoolDto,
  UpdateSchoolGameAccessDto,
  UpdateSchoolStatusDto,
  UpdateSchoolSubscriptionDto,
} from './dto/schools.dto.js';
import { SchoolsService } from './schools.service.js';

@Controller('schools')
@UseGuards(JwtAuthGuard, RolesGuard)
export class SchoolsController {
  constructor(private readonly schoolsService: SchoolsService) {}

  @Get()
  @Roles(RoleType.ROOT, RoleType.SCHOOL_ADMIN, RoleType.TEACHER)
  findAll(@CurrentUser() user: CurrentUserData) {
    return this.schoolsService.findAll(user);
  }

  @Get(':schoolId')
  @UseGuards(TenantGuard)
  @Roles(RoleType.ROOT, RoleType.SCHOOL_ADMIN, RoleType.TEACHER)
  findOne(@Param('schoolId') schoolId: string) {
    return this.schoolsService.findOne(schoolId);
  }

  @Post()
  @Roles(RoleType.ROOT)
  create(@Body() dto: CreateSchoolDto, @CurrentUser() user: CurrentUserData) {
    return this.schoolsService.create(dto, user.id);
  }

  @Patch('my-school/code')
  @Roles(RoleType.SCHOOL_ADMIN)
  updateMySchoolCode(
    @Body() dto: UpdateMySchoolCodeDto,
    @CurrentUser() user: CurrentUserData,
  ) {
    return this.schoolsService.updateMySchoolCode(user, dto.code);
  }

  @Patch(':id')
  @Roles(RoleType.ROOT)
  update(
    @Param('id') id: string,
    @Body() dto: UpdateSchoolDto,
    @CurrentUser() user: CurrentUserData,
  ) {
    return this.schoolsService.update(id, dto, user.id);
  }

  @Patch(':id/status')
  @Roles(RoleType.ROOT)
  updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateSchoolStatusDto,
    @CurrentUser() user: CurrentUserData,
  ) {
    return this.schoolsService.updateStatus(id, dto.status, user.id);
  }

  @Post(':schoolId/admins')
  @Roles(RoleType.ROOT)
  createAdmin(
    @Param('schoolId') schoolId: string,
    @Body() dto: CreateSchoolAdminDto,
    @CurrentUser() user: CurrentUserData,
  ) {
    return this.schoolsService.createSchoolAdmin(schoolId, dto, user.id);
  }

  @Patch(':id/subscription')
  @Roles(RoleType.ROOT)
  updateSubscription(
    @Param('id') id: string,
    @Body() dto: UpdateSchoolSubscriptionDto,
    @CurrentUser() user: CurrentUserData,
  ) {
    return this.schoolsService.updateSubscription(id, dto.plan, user.id);
  }

  @Patch(':id/games/:gameSlug')
  @Roles(RoleType.ROOT)
  setGameAccess(
    @Param('id') id: string,
    @Param('gameSlug') gameSlug: string,
    @Body() dto: UpdateSchoolGameAccessDto,
    @CurrentUser() user: CurrentUserData,
  ) {
    return this.schoolsService.setGameAccess(id, gameSlug, dto.isEnabled, user.id);
  }

  @Delete(':id')
  @Roles(RoleType.ROOT)
  remove(@Param('id') id: string, @CurrentUser() user: CurrentUserData) {
    return this.schoolsService.remove(id, user.id);
  }
}
