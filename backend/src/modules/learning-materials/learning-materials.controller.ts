import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { RoleType } from '@prisma/client';
import { CurrentUser, type CurrentUserData } from '../../common/decorators/current-user.decorator.js';
import { RequireModule } from '../../common/decorators/require-module.decorator.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { ModuleGuard } from '../../common/guards/module.guard.js';
import { RolesGuard } from '../../common/guards/roles.guard.js';
import { TenantGuard } from '../../common/guards/tenant.guard.js';
import { CreateMaterialDto, UpdateMaterialDto } from './dto/learning-materials.dto.js';
import { LearningMaterialsService } from './learning-materials.service.js';

@Controller('materials')
@UseGuards(JwtAuthGuard, RolesGuard, TenantGuard, ModuleGuard)
@RequireModule('M04')
export class LearningMaterialsController {
  constructor(private readonly materialsService: LearningMaterialsService) {}

  @Get()
  @Roles(RoleType.ROOT, RoleType.SCHOOL_ADMIN, RoleType.TEACHER, RoleType.STUDENT)
  findAll(@CurrentUser() user: CurrentUserData, @Query('subjectId') subjectId?: string) {
    return this.materialsService.findAll(user, subjectId);
  }

  @Post()
  @Roles(RoleType.ROOT, RoleType.SCHOOL_ADMIN, RoleType.TEACHER)
  create(@Body() dto: CreateMaterialDto, @CurrentUser() user: CurrentUserData) {
    return this.materialsService.create(dto, user);
  }

  @Patch(':id')
  @Roles(RoleType.ROOT, RoleType.SCHOOL_ADMIN, RoleType.TEACHER)
  update(
    @Param('id') id: string,
    @Body() dto: UpdateMaterialDto,
    @CurrentUser() user: CurrentUserData,
  ) {
    return this.materialsService.update(id, dto, user);
  }
}
