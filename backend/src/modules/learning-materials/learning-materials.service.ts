import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ActiveStatus, MaterialType, Prisma, RoleType } from '@prisma/client';
import { CurrentUserData } from '../../common/decorators/current-user.decorator.js';
import { PrismaService } from '../../database/prisma.service.js';
import { CreateMaterialDto, UpdateMaterialDto } from './dto/learning-materials.dto.js';

const MATERIAL_INCLUDE = {
  subject: { select: { id: true, code: true, name: true, schoolId: true, gradeLevels: true } },
  teacher: {
    include: { user: { select: { id: true, fullName: true } } },
  },
  targetClasses: {
    include: {
      class: { select: { id: true, name: true, level: true } },
    },
  },
} as const;

@Injectable()
export class LearningMaterialsService {
  constructor(private readonly prisma: PrismaService) {}

  private async getTeacherProfileAndClassIds(
    user: CurrentUserData,
  ): Promise<{ teacherId: string | null; classIds: string[] | null }> {
    const isTeacherOnly =
      Boolean(user.roles?.includes(RoleType.TEACHER)) &&
      !user.roles?.includes(RoleType.ROOT) &&
      !user.roles?.includes(RoleType.SCHOOL_ADMIN);

    const teacher = await this.prisma.teacher?.findUnique?.({
      where: { userId: user.id },
      include: {
        classes: {
          where: { status: ActiveStatus.ACTIVE },
          select: { id: true },
        },
        teacherClasses: {
          select: { class: { select: { id: true, status: true } } },
        },
      },
    });

    if (!isTeacherOnly) {
      return { teacherId: teacher?.id ?? null, classIds: null };
    }

    if (!teacher) {
      return { teacherId: null, classIds: [] };
    }

    const ids = new Set<string>(teacher.classes.map((c) => c.id));
    for (const tc of teacher.teacherClasses ?? []) {
      if (tc.class.status === ActiveStatus.ACTIVE) {
        ids.add(tc.class.id);
      }
    }
    return { teacherId: teacher.id, classIds: Array.from(ids) };
  }

  private async validateTargetClasses(
    schoolId: string,
    gradeLevels: unknown,
    classIds: string[] | undefined,
    teacherClassIds: string[] | null,
  ): Promise<string[]> {
    const cleaned = Array.from(new Set((classIds ?? []).filter(Boolean)));
    if (cleaned.length === 0) {
      throw new BadRequestException('Pilih minimal 1 kelas tujuan materi.');
    }

    const foundClasses = await this.prisma.class.findMany({
      where: { id: { in: cleaned }, schoolId },
      select: { id: true, name: true, level: true },
    });

    if (foundClasses.length !== cleaned.length) {
      throw new BadRequestException('Terdapat kelas tujuan yang tidak ditemukan di sekolah ini.');
    }

    if (teacherClassIds !== null) {
      const unauthorized = foundClasses.filter((c) => !teacherClassIds.includes(c.id));
      if (unauthorized.length > 0) {
        throw new ForbiddenException(
          `Guru tidak memiliki akses ke kelas: ${unauthorized.map((c) => c.name).join(', ')}.`,
        );
      }
    }

    if (Array.isArray(gradeLevels) && gradeLevels.length > 0) {
      const allowed = new Set(
        gradeLevels.filter((g): g is string => typeof g === 'string').map((g) => g.trim().toLowerCase()),
      );
      const invalid = foundClasses.filter((c) => !allowed.has(c.level.trim().toLowerCase()));
      if (invalid.length > 0) {
        throw new BadRequestException(
          `Kelas "${invalid.map((c) => c.name).join(', ')}" tidak sesuai dengan jenjang mata pelajaran yang dipilih.`,
        );
      }
    }

    return cleaned;
  }

  async findAll(user: CurrentUserData, subjectId?: string) {
    const isRoot = user.roles?.includes(RoleType.ROOT);
    const { teacherId, classIds } = await this.getTeacherProfileAndClassIds(user);

    return this.prisma.learningMaterial.findMany({
      where: {
        ...(subjectId ? { subjectId } : {}),
        ...(isRoot ? {} : { subject: { schoolId: user.schoolId ?? '__none__' } }),
        ...(classIds !== null
          ? {
              OR: [
                ...(teacherId ? [{ teacherId }] : []),
                ...(classIds.length > 0
                  ? [{ targetClasses: { some: { classId: { in: classIds } } } }]
                  : []),
              ],
            }
          : {}),
      },
      include: MATERIAL_INCLUDE,
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(dto: CreateMaterialDto, user: CurrentUserData) {
    const isRoot = user.roles?.includes(RoleType.ROOT);

    const subject = await this.prisma.subject.findUnique({
      where: { id: dto.subjectId },
    });

    if (!subject) {
      throw new NotFoundException('Mata pelajaran tidak ditemukan');
    }

    if (!isRoot && subject.schoolId !== user.schoolId) {
      throw new ForbiddenException('Mata pelajaran bukan milik sekolah Anda');
    }

    const { teacherId, classIds: teacherClassIds } =
      await this.getTeacherProfileAndClassIds(user);

    const validatedClassIds = await this.validateTargetClasses(
      subject.schoolId,
      subject.gradeLevels,
      dto.classIds,
      teacherClassIds,
    );

    return this.prisma.learningMaterial.create({
      data: {
        subjectId: dto.subjectId,
        teacherId: teacherId ?? undefined,
        title: dto.title,
        description: dto.description,
        type: dto.type ?? MaterialType.DOCUMENT,
        contentUrl: dto.contentUrl,
        metadata: dto.metadata ? (dto.metadata as Prisma.InputJsonValue) : undefined,
        status: ActiveStatus.ACTIVE,
        targetClasses: {
          create: validatedClassIds.map((classId) => ({ classId })),
        },
      },
      include: MATERIAL_INCLUDE,
    });
  }

  async update(id: string, dto: UpdateMaterialDto, user: CurrentUserData) {
    const isRoot = user.roles?.includes(RoleType.ROOT);

    const existing = await this.prisma.learningMaterial.findUnique({
      where: { id },
      include: { subject: { select: { schoolId: true, gradeLevels: true } } },
    });

    if (!existing) {
      throw new NotFoundException('Materi tidak ditemukan');
    }

    if (!isRoot && existing.subject.schoolId !== user.schoolId) {
      throw new ForbiddenException('Akses lintas sekolah ditolak');
    }

    let validatedClassIds: string[] | undefined;
    if (dto.classIds !== undefined) {
      const { classIds: teacherClassIds } = await this.getTeacherProfileAndClassIds(user);
      validatedClassIds = await this.validateTargetClasses(
        existing.subject.schoolId,
        existing.subject.gradeLevels,
        dto.classIds,
        teacherClassIds,
      );
    }

    return this.prisma.$transaction(async (tx) => {
      if (validatedClassIds !== undefined) {
        await tx.learningMaterialClass.deleteMany({ where: { materialId: id } });
        await tx.learningMaterialClass.createMany({
          data: validatedClassIds.map((classId) => ({ materialId: id, classId })),
          skipDuplicates: true,
        });
      }

      return tx.learningMaterial.update({
        where: { id },
        data: {
          title: dto.title,
          description: dto.description,
          type: dto.type,
          contentUrl: dto.contentUrl,
          status: dto.status,
          ...(dto.metadata !== undefined
            ? { metadata: dto.metadata as Prisma.InputJsonValue }
            : {}),
        },
        include: MATERIAL_INCLUDE,
      });
    });
  }
}
