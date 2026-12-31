import { Body, Controller, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { RoleType } from '@prisma/client';
import { CurrentUser, type CurrentUserData } from '../../common/decorators/current-user.decorator.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../common/guards/roles.guard.js';
import { LinkChildDto, RegisterParentDto } from './dto/parents.dto.js';
import { ParentsService } from './parents.service.js';

@Controller('parent')
export class ParentsController {
  constructor(private readonly parentsService: ParentsService) {}

  @Post('register')
  register(@Body() dto: RegisterParentDto) {
    return this.parentsService.register(dto);
  }

  @Post('link-child')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleType.PARENT)
  linkChild(@CurrentUser() user: CurrentUserData, @Body() dto: LinkChildDto) {
    return this.parentsService.linkChild(user.id, dto);
  }

  @Get('children')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleType.PARENT)
  getChildren(@CurrentUser() user: CurrentUserData) {
    return this.parentsService.getChildren(user.id);
  }

  @Get('children/:studentId/progress')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleType.PARENT)
  getChildProgress(
    @CurrentUser() user: CurrentUserData,
    @Param('studentId') studentId: string,
    @Query('period') period?: string,
    @Query('date') date?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.parentsService.getChildProgress(user.id, studentId, {
      period: period?.trim() || undefined,
      date: date?.trim() || undefined,
      startDate: startDate?.trim() || undefined,
      endDate: endDate?.trim() || undefined,
    });
  }
}
