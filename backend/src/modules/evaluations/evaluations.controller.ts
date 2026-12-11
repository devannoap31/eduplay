import {
  Body,
  Controller,
  Get,
  Param,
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
import {
  CreateAssignmentDto,
  CreateQuizDto,
  SubmitQuizAttemptDto,
} from './dto/evaluations.dto.js';
import { EvaluationsService } from './evaluations.service.js';

@Controller()
@UseGuards(JwtAuthGuard, RolesGuard, TenantGuard, ModuleGuard)
@RequireModule('M09')
export class EvaluationsController {
  constructor(private readonly evaluationsService: EvaluationsService) {}

  @Get('quizzes')
  @Roles(RoleType.ROOT, RoleType.SCHOOL_ADMIN, RoleType.TEACHER, RoleType.STUDENT)
  findAllQuizzes(@CurrentUser() user: CurrentUserData) {
    return this.evaluationsService.findAllQuizzes(user);
  }

  @Get('quizzes/:id')
  @Roles(RoleType.ROOT, RoleType.SCHOOL_ADMIN, RoleType.TEACHER, RoleType.STUDENT)
  findOneQuiz(@Param('id') id: string, @CurrentUser() user: CurrentUserData) {
    return this.evaluationsService.findOneQuiz(id, user);
  }

  @Post('quizzes')
  @Roles(RoleType.ROOT, RoleType.SCHOOL_ADMIN, RoleType.TEACHER)
  createQuiz(@Body() dto: CreateQuizDto, @CurrentUser() user: CurrentUserData) {
    return this.evaluationsService.createQuiz(dto, user);
  }

  @Post('quizzes/:id/attempt')
  @Roles(RoleType.ROOT, RoleType.SCHOOL_ADMIN, RoleType.TEACHER, RoleType.STUDENT)
  submitAttempt(
    @Param('id') id: string,
    @Body() dto: SubmitQuizAttemptDto,
    @CurrentUser() user: CurrentUserData,
  ) {
    return this.evaluationsService.submitAttempt(id, dto, user);
  }

  @Get('assignments')
  @Roles(RoleType.ROOT, RoleType.SCHOOL_ADMIN, RoleType.TEACHER, RoleType.STUDENT)
  findAllAssignments(
    @CurrentUser() user: CurrentUserData,
    @Query('classId') classId?: string,
  ) {
    return this.evaluationsService.findAllAssignments(user, classId);
  }

  @Post('assignments')
  @Roles(RoleType.ROOT, RoleType.SCHOOL_ADMIN, RoleType.TEACHER)
  createAssignment(
    @Body() dto: CreateAssignmentDto,
    @CurrentUser() user: CurrentUserData,
  ) {
    return this.evaluationsService.createAssignment(dto, user);
  }
}
