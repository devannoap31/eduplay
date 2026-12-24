import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { EducationStage, Prisma } from '@prisma/client';
import { PrismaService } from '../../database/prisma.service.js';
import { ToggleModuleDto } from './dto/platform-admin.dto.js';

const TK_DISALLOWED_MODULES = new Set(['M04', 'M05', 'M08', 'M09']);

@Injectable()
export class PlatformAdminService {
  constructor(private readonly prisma: PrismaService) {}

  async getSchoolModules(schoolId: string) {
    const school = await this.prisma.school.findFirst({
      where: { id: schoolId, deletedAt: null },
    });

    if (!school) {
      throw new NotFoundException('Sekolah tidak ditemukan');
    }

    return this.prisma.schoolModule.findMany({
      where: { schoolId },
      orderBy: { moduleCode: 'asc' },
    });
  }

  async setSchoolModule(
    schoolId: string,
    moduleCode: string,
    dto: ToggleModuleDto,
    actorId: string,
  ) {
    const school = await this.prisma.school.findFirst({
      where: { id: schoolId, deletedAt: null },
    });

    if (!school) {
      throw new NotFoundException('Sekolah tidak ditemukan');
    }

    if (
      school.stage === EducationStage.TK &&
      dto.isEnabled &&
      TK_DISALLOWED_MODULES.has(moduleCode)
    ) {
      throw new ForbiddenException(
        `Modul ${moduleCode} tidak tersedia untuk sekolah jenjang TK.`,
      );
    }

    const configJson = dto.config
      ? (dto.config as Prisma.InputJsonValue)
      : undefined;

    const record = await this.prisma.schoolModule.upsert({
      where: {
        schoolId_moduleCode: { schoolId, moduleCode },
      },
      update: {
        isEnabled: dto.isEnabled,
        ...(configJson !== undefined ? { config: configJson } : {}),
      },
      create: {
        schoolId,
        moduleCode,
        isEnabled: dto.isEnabled,
        ...(configJson !== undefined ? { config: configJson } : {}),
      },
    });

    await this.prisma.auditLog.create({
      data: {
        schoolId,
        actorId,
        action: 'MODULE_TOGGLED',
        target: `${schoolId}:${moduleCode}`,
        metadata: { moduleCode, isEnabled: dto.isEnabled },
      },
    });

    return record;
  }

  async getAuditLogs(schoolId?: string, limit = 50) {
    return this.prisma.auditLog.findMany({
      where: schoolId ? { schoolId } : undefined,
      include: {
        actor: {
          select: { id: true, fullName: true, email: true },
        },
        school: {
          select: { id: true, code: true, name: true },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: Math.min(Math.max(limit, 1), 200),
    });
  }
}
