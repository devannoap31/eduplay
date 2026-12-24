import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ActiveStatus, EducationStage, RoleType } from '@prisma/client';
import { CurrentUserData } from '../../common/decorators/current-user.decorator.js';
import { buildSchoolWhereFilter, resolveScopedSchoolId } from '../../common/utils/tenant.util.js';
import { PrismaService } from '../../database/prisma.service.js';
import { CreateSubjectDto, UpdateSubjectDto } from './dto/subjects.dto.js';

const ALLOWED_LEVELS_BY_STAGE: Record<EducationStage, string[]> = {
  TK: [],
  SD: ['Kelas 1', 'Kelas 2', 'Kelas 3', 'Kelas 4', 'Kelas 5', 'Kelas 6'],
  SMP: ['Kelas 7', 'Kelas 8', 'Kelas 9'],
};

function normalizeAndValidateGradeLevels(
  gradeLevels: string[] | undefined,
  stage: EducationStage,
): string[] | undefined {
  if (gradeLevels === undefined) return undefined;
  const allowed = ALLOWED_LEVELS_BY_STAGE[stage] ?? [];
  const cleaned = Array.from(new Set(gradeLevels.map((g) => g.trim()).filter(Boolean)));
  const invalid = cleaned.filter((g) => !allowed.includes(g));
  if (invalid.length > 0) {
    throw new BadRequestException(
      `Jenjang kelas "${invalid.join(', ')}" tidak sesuai untuk sekolah jenjang ${stage}. Opsi yang valid: ${allowed.join(', ')}.`,
    );
  }
  return cleaned;
}

@Injectable()
export class SubjectsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(user: CurrentUserData) {
    return this.prisma.subject.findMany({
      where: buildSchoolWhereFilter(user),
      include: {
        school: {
          select: { id: true, name: true, code: true, stage: true },
        },
      },
      orderBy: { name: 'asc' },
    });
  }

  async create(dto: CreateSubjectDto, user: CurrentUserData) {
    const schoolId = resolveScopedSchoolId(user, dto.schoolId);

    const school = await this.prisma.school?.findUnique?.({
      where: { id: schoolId },
      select: { stage: true },
    });
    if (school?.stage === EducationStage.TK) {
      throw new ForbiddenException(
        'Mata pelajaran tidak tersedia untuk sekolah jenjang TK.',
      );
    }

    const existing = await this.prisma.subject.findUnique({
      where: { schoolId_code: { schoolId, code: dto.code } },
    });

    if (existing) {
      throw new ConflictException(`Kode mapel "${dto.code}" sudah ada di sekolah ini`);
    }

    const effectiveStage = dto.stage ?? school?.stage ?? EducationStage.SD;
    const validatedGradeLevels = normalizeAndValidateGradeLevels(
      dto.gradeLevels,
      school?.stage ?? effectiveStage,
    );

    return this.prisma.subject.create({
      data: {
        schoolId,
        code: dto.code,
        name: dto.name,
        description: dto.description,
        stage: effectiveStage,
        ...(validatedGradeLevels ? { gradeLevels: validatedGradeLevels } : {}),
        status: ActiveStatus.ACTIVE,
      },
      include: {
        school: {
          select: { id: true, name: true, code: true, stage: true },
        },
      },
    });
  }

  async update(id: string, dto: UpdateSubjectDto, user: CurrentUserData) {
    const existing = await this.prisma.subject.findFirst({
      where: { id, ...buildSchoolWhereFilter(user) },
    });

    if (!existing) {
      throw new NotFoundException('Mata pelajaran tidak ditemukan');
    }

    const isRoot = Boolean(user.roles?.includes(RoleType.ROOT));
    const targetSchoolId = isRoot && dto.schoolId ? dto.schoolId : existing.schoolId;

    let targetStage = existing.stage;
    if (isRoot && dto.schoolId && dto.schoolId !== existing.schoolId) {
      const targetSchool = await this.prisma.school?.findFirst?.({
        where: { id: dto.schoolId, deletedAt: null },
        select: { stage: true },
      });
      if (!targetSchool) {
        throw new NotFoundException('Sekolah tujuan tidak ditemukan');
      }
      if (targetSchool.stage === EducationStage.TK) {
        throw new ForbiddenException(
          'Mata pelajaran tidak tersedia untuk sekolah jenjang TK.',
        );
      }
      targetStage = targetSchool.stage;
    }

    const validatedGradeLevels = normalizeAndValidateGradeLevels(
      dto.gradeLevels,
      targetStage,
    );

    const targetCode = dto.code ? dto.code.trim().toUpperCase() : existing.code;
    if (targetSchoolId !== existing.schoolId || targetCode !== existing.code) {
      const duplicate = await this.prisma.subject.findUnique({
        where: { schoolId_code: { schoolId: targetSchoolId, code: targetCode } },
      });
      if (duplicate && duplicate.id !== id) {
        throw new ConflictException(`Kode mapel "${targetCode}" sudah ada di sekolah ini`);
      }
    }

    return this.prisma.subject.update({
      where: { id },
      data: {
        ...(isRoot && dto.schoolId ? { schoolId: targetSchoolId } : {}),
        ...(dto.code !== undefined ? { code: targetCode } : {}),
        ...(dto.name !== undefined ? { name: dto.name.trim() } : {}),
        ...(dto.description !== undefined ? { description: dto.description } : {}),
        ...(dto.stage !== undefined ? { stage: dto.stage } : targetStage !== existing.stage ? { stage: targetStage } : {}),
        ...(validatedGradeLevels !== undefined ? { gradeLevels: validatedGradeLevels } : {}),
        ...(dto.status !== undefined ? { status: dto.status } : {}),
      },
      include: {
        school: {
          select: { id: true, name: true, code: true, stage: true },
        },
      },
    });
  }

  async remove(id: string, user: CurrentUserData) {
    const existing = await this.prisma.subject.findFirst({
      where: { id, ...buildSchoolWhereFilter(user) },
    });

    if (!existing) {
      throw new NotFoundException('Mata pelajaran tidak ditemukan');
    }

    await this.prisma.subject.delete({ where: { id } });
    return { deleted: true, id };
  }
}
