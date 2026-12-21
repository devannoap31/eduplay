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
import { RoleType } from '@prisma/client';
import { CurrentUser, type CurrentUserData } from '../../common/decorators/current-user.decorator.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { ModuleGuard } from '../../common/guards/module.guard.js';
import { RolesGuard } from '../../common/guards/roles.guard.js';
import { TenantGuard } from '../../common/guards/tenant.guard.js';
import {
  BulkMoveStudentsDto,
  CreateCodeOptionsDto,
  CreateStudentDto,
  UpdateStudentDto,
} from './dto/students.dto.js';
import { StudentsService } from './students.service.js';

@Controller('students')
@UseGuards(JwtAuthGuard, RolesGuard, TenantGuard, ModuleGuard)
export class StudentsController {
  constructor(private readonly studentsService: StudentsService) {}

  @Get()
  @Roles(RoleType.ROOT, RoleType.SCHOOL_ADMIN, RoleType.TEACHER)
  findAll(@CurrentUser() user: CurrentUserData, @Query('classId') classId?: string) {
    return this.studentsService.findAll(user, classId);
  }

  @Post()
  @Roles(RoleType.ROOT, RoleType.SCHOOL_ADMIN, RoleType.TEACHER)
  create(@Body() dto: CreateStudentDto, @CurrentUser() user: CurrentUserData) {
    return this.studentsService.create(dto, user);
  }

  @Post('bulk-move')
  @Roles(RoleType.ROOT, RoleType.SCHOOL_ADMIN)
  bulkMove(@Body() dto: BulkMoveStudentsDto, @CurrentUser() user: CurrentUserData) {
    return this.studentsService.bulkMove(dto, user);
  }

  @Patch(':id')
  @Roles(RoleType.ROOT, RoleType.SCHOOL_ADMIN, RoleType.TEACHER)
  update(
    @Param('id') id: string,
    @Body() dto: UpdateStudentDto,
    @CurrentUser() user: CurrentUserData,
  ) {
    return this.studentsService.update(id, dto, user);
  }

  @Delete(':id')
  @Roles(RoleType.ROOT, RoleType.SCHOOL_ADMIN, RoleType.TEACHER)
  remove(@Param('id') id: string, @CurrentUser() user: CurrentUserData) {
    return this.studentsService.remove(id, user);
  }

  @Post(':id/parent-codes')
  @Roles(RoleType.ROOT, RoleType.SCHOOL_ADMIN, RoleType.TEACHER)
  createParentCode(
    @Param('id') id: string,
    @Body() dto: CreateCodeOptionsDto,
    @CurrentUser() user: CurrentUserData,
  ) {
    return this.studentsService.createParentLinkingCode(id, user, dto?.expiresInDays);
  }

  @Delete(':id/parent-codes/:codeId')
  @Roles(RoleType.ROOT, RoleType.SCHOOL_ADMIN, RoleType.TEACHER)
  revokeParentCode(
    @Param('id') id: string,
    @Param('codeId') codeId: string,
    @CurrentUser() user: CurrentUserData,
  ) {
    return this.studentsService.revokeParentLinkingCode(id, codeId, user);
  }

  @Post(':id/quick-access-code')
  @Roles(RoleType.ROOT, RoleType.SCHOOL_ADMIN, RoleType.TEACHER)
  createQuickAccessCode(
    @Param('id') id: string,
    @Body() dto: CreateCodeOptionsDto,
    @CurrentUser() user: CurrentUserData,
  ) {
    return this.studentsService.createQuickAccessCode(id, user, dto?.expiresInDays);
  }
}
