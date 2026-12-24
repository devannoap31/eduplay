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
import { ModuleGuard } from '../../common/guards/module.guard.js';
import { RolesGuard } from '../../common/guards/roles.guard.js';
import { TenantGuard } from '../../common/guards/tenant.guard.js';
import { CreateSubjectDto, UpdateSubjectDto } from './dto/subjects.dto.js';
import { SubjectsService } from './subjects.service.js';

@Controller('subjects')
@UseGuards(JwtAuthGuard, RolesGuard, TenantGuard, ModuleGuard)
export class SubjectsController {
  constructor(private readonly subjectsService: SubjectsService) {}

  @Get()
  @Roles(RoleType.ROOT, RoleType.SCHOOL_ADMIN, RoleType.TEACHER)
  findAll(@CurrentUser() user: CurrentUserData) {
    return this.subjectsService.findAll(user);
  }

  @Post()
  @Roles(RoleType.ROOT, RoleType.SCHOOL_ADMIN)
  create(@Body() dto: CreateSubjectDto, @CurrentUser() user: CurrentUserData) {
    return this.subjectsService.create(dto, user);
  }

  @Patch(':id')
  @Roles(RoleType.ROOT, RoleType.SCHOOL_ADMIN)
  update(
    @Param('id') id: string,
    @Body() dto: UpdateSubjectDto,
    @CurrentUser() user: CurrentUserData,
  ) {
    return this.subjectsService.update(id, dto, user);
  }

  @Delete(':id')
  @Roles(RoleType.ROOT, RoleType.SCHOOL_ADMIN)
  remove(@Param('id') id: string, @CurrentUser() user: CurrentUserData) {
    return this.subjectsService.remove(id, user);
  }
}
