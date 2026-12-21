import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ActiveStatus, RoleType } from '@prisma/client';
import { CurrentUser, type CurrentUserData } from '../../common/decorators/current-user.decorator.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { ModuleGuard } from '../../common/guards/module.guard.js';
import { RolesGuard } from '../../common/guards/roles.guard.js';
import { TenantGuard } from '../../common/guards/tenant.guard.js';
import { ClassesService } from './classes.service.js';
import { CreateClassDto, UpdateClassDto } from './dto/classes.dto.js';

@Controller('classes')
@UseGuards(JwtAuthGuard, RolesGuard, TenantGuard, ModuleGuard)
export class ClassesController {
  constructor(private readonly classesService: ClassesService) {}

  @Get()
  @Roles(RoleType.ROOT, RoleType.SCHOOL_ADMIN, RoleType.TEACHER)
  findAll(
    @CurrentUser() user: CurrentUserData,
    @Query('teacherId') teacherId?: string,
    @Query('status') status?: ActiveStatus,
  ) {
    return this.classesService.findAll(user, { teacherId, status });
  }

  @Post()
  @Roles(RoleType.ROOT, RoleType.SCHOOL_ADMIN)
  create(@Body() dto: CreateClassDto, @CurrentUser() user: CurrentUserData) {
    return this.classesService.create(dto, user);
  }

  @Patch(':id')
  @Roles(RoleType.ROOT, RoleType.SCHOOL_ADMIN)
  update(
    @Param('id') id: string,
    @Body() dto: UpdateClassDto,
    @CurrentUser() user: CurrentUserData,
  ) {
    return this.classesService.update(id, dto, user);
  }

  @Delete(':id')
  @Roles(RoleType.ROOT, RoleType.SCHOOL_ADMIN)
  remove(@Param('id') id: string, @CurrentUser() user: CurrentUserData) {
    return this.classesService.remove(id, user);
  }
}
