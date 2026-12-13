import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { RoleType } from '@prisma/client';
import { CurrentUser, type CurrentUserData } from '../../common/decorators/current-user.decorator.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { ModuleGuard } from '../../common/guards/module.guard.js';
import { RolesGuard } from '../../common/guards/roles.guard.js';
import { TenantGuard } from '../../common/guards/tenant.guard.js';
import { CreateTeacherDto } from './dto/teachers.dto.js';
import { TeachersService } from './teachers.service.js';

@Controller('teachers')
@UseGuards(JwtAuthGuard, RolesGuard, TenantGuard, ModuleGuard)
export class TeachersController {
  constructor(private readonly teachersService: TeachersService) {}

  @Get()
  @Roles(RoleType.ROOT, RoleType.SCHOOL_ADMIN, RoleType.TEACHER)
  findAll(@CurrentUser() user: CurrentUserData) {
    return this.teachersService.findAll(user);
  }

  @Post()
  @Roles(RoleType.ROOT, RoleType.SCHOOL_ADMIN)
  create(@Body() dto: CreateTeacherDto, @CurrentUser() user: CurrentUserData) {
    return this.teachersService.create(dto, user);
  }
}
