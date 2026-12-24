import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ActiveStatus, EducationStage, RoleType } from '@prisma/client';
import { CurrentUserData } from '../../common/decorators/current-user.decorator.js';
import { hashPassword } from '../../common/utils/crypto.util.js';
import { buildSchoolWhereFilter, resolveScopedSchoolId } from '../../common/utils/tenant.util.js';
import { PrismaService } from '../../database/prisma.service.js';
import { CreateTeacherDto, UpdateTeacherDto } from './dto/teachers.dto.js';

const TEACHER_INCLUDE = {
  user: {
    select: { id: true, email: true, username: true, fullName: true, status: true },
  },
  school: {
    select: { id: true, name: true, code: true, stage: true },
  },
  classes: {
    select: { id: true, name: true, level: true },
  },
  teacherSubjects: {
    include: {
      subject: {
        select: { id: true, code: true, name: true, gradeLevels: true },
      },
    },
  },
  teacherClasses: {
    include: {
      class: {
        select: { id: true, name: true, level: true },
      },
    },
  },
} as const;

@Injectable()
export class TeachersService {
  constructor(private readonly prisma: PrismaService) {}

  private async validateAssignmentsForSchool(
    schoolId: string,
    subjectIds: string[] | undefined,
    classIds: string[] | undefined,
    isCreate: boolean,
  ): Promise<{ subjectIds?: string[]; classIds?: string[] }> {
    const school = await this.prisma.school?.findUnique?.({
      where: { id: schoolId },
      select: { id: true, stage: true },
    });

    if (!school) {
      throw new NotFoundException('Sekolah tidak ditemukan');
    }

    const isNonTk = school.stage === EducationStage.SD || school.stage === EducationStage.SMP;
    if (!isNonTk) {
      return {
        subjectIds: [],
        classIds: [],
      };
    }

    const cleanSubjectIds =
      subjectIds !== undefined ? Array.from(new Set(subjectIds.filter(Boolean))) : undefined;
    const cleanClassIds =
      classIds !== undefined ? Array.from(new Set(classIds.filter(Boolean))) : undefined;

    if (isCreate && (!cleanSubjectIds || cleanSubjectIds.length === 0)) {
      throw new BadRequestException('Pilih minimal 1 mata pelajaran untuk guru SD/SMP.');
    }
    if (isCreate && (!cleanClassIds || cleanClassIds.length === 0)) {
      throw new BadRequestException('Pilih minimal 1 kelas untuk guru SD/SMP.');
    }

    if (cleanSubjectIds !== undefined && cleanSubjectIds.length === 0) {
      throw new BadRequestException('Pilih minimal 1 mata pelajaran untuk guru SD/SMP.');
    }
    if (cleanClassIds !== undefined && cleanClassIds.length === 0) {
      throw new BadRequestException('Pilih minimal 1 kelas untuk guru SD/SMP.');
    }

    let selectedSubjects: Array<{ id: string; gradeLevels: unknown }> = [];
    if (cleanSubjectIds && cleanSubjectIds.length > 0) {
      selectedSubjects = await this.prisma.subject.findMany({
        where: { id: { in: cleanSubjectIds }, schoolId },
        select: { id: true, gradeLevels: true },
      });
      if (selectedSubjects.length !== cleanSubjectIds.length) {
        throw new BadRequestException('Terdapat mata pelajaran yang tidak ditemukan di sekolah ini.');
      }
    }

    if (cleanClassIds && cleanClassIds.length > 0) {
      const selectedClasses = await this.prisma.class.findMany({
        where: { id: { in: cleanClassIds }, schoolId },
        select: { id: true, name: true, level: true },
      });
      if (selectedClasses.length !== cleanClassIds.length) {
        throw new BadRequestException('Terdapat kelas yang tidak ditemukan di sekolah ini.');
      }

      if (selectedSubjects.length > 0) {
        const allowedLevels = new Set<string>();
        let hasAnyGradeLevelFilter = false;
        for (const subj of selectedSubjects) {
          if (Array.isArray(subj.gradeLevels) && subj.gradeLevels.length > 0) {
            hasAnyGradeLevelFilter = true;
            for (const lvl of subj.gradeLevels) {
              if (typeof lvl === 'string' && lvl.trim()) {
                allowedLevels.add(lvl.trim().toLowerCase());
              }
            }
          }
        }
        if (hasAnyGradeLevelFilter) {
          const invalidClasses = selectedClasses.filter(
            (cls) => !allowedLevels.has(cls.level.trim().toLowerCase()),
          );
          if (invalidClasses.length > 0) {
            throw new BadRequestException(
              `Kelas "${invalidClasses.map((c) => c.name).join(', ')}" tidak sesuai dengan jenjang mata pelajaran yang dipilih.`,
            );
          }
        }
      }
    }

    return {
      subjectIds: cleanSubjectIds,
      classIds: cleanClassIds,
    };
  }

  findAll(user: CurrentUserData) {
    return this.prisma.teacher.findMany({
      where: buildSchoolWhereFilter(user),
      include: TEACHER_INCLUDE,
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(dto: CreateTeacherDto, user: CurrentUserData) {
    const schoolId = resolveScopedSchoolId(user, dto.schoolId);

    const existing = await this.prisma.user.findFirst({
      where: {
        OR: [
          { email: dto.email },
          ...(dto.username ? [{ username: dto.username }] : []),
        ],
      },
    });

    if (existing) {
      throw new ConflictException('Email atau username sudah digunakan');
    }

    const validated = await this.validateAssignmentsForSchool(
      schoolId,
      dto.subjectIds,
      dto.classIds,
      true,
    );

    return this.prisma.$transaction(async (tx) => {
      const teacherRole = await tx.role.findUniqueOrThrow({
        where: { name: RoleType.TEACHER },
      });

      const createdUser = await tx.user.create({
        data: {
          email: dto.email,
          username: dto.username,
          passwordHash: hashPassword(dto.password),
          fullName: dto.fullName,
          status: ActiveStatus.ACTIVE,
        },
      });

      await tx.userRole.create({
        data: {
          userId: createdUser.id,
          roleId: teacherRole.id,
        },
      });

      await tx.schoolMembership.create({
        data: {
          userId: createdUser.id,
          schoolId,
          roleType: RoleType.TEACHER,
          status: ActiveStatus.ACTIVE,
        },
      });

      const createdTeacher = await tx.teacher.create({
        data: {
          userId: createdUser.id,
          schoolId,
          nip: dto.nip,
          specialty: dto.specialty,
          status: ActiveStatus.ACTIVE,
        },
      });

      if (validated.subjectIds && validated.subjectIds.length > 0) {
        await tx.teacherSubject.createMany({
          data: validated.subjectIds.map((subjectId) => ({
            teacherId: createdTeacher.id,
            subjectId,
          })),
          skipDuplicates: true,
        });
      }

      if (validated.classIds && validated.classIds.length > 0) {
        await tx.teacherClass.createMany({
          data: validated.classIds.map((classId) => ({
            teacherId: createdTeacher.id,
            classId,
          })),
          skipDuplicates: true,
        });
      }

      return tx.teacher.findUniqueOrThrow({
        where: { id: createdTeacher.id },
        include: TEACHER_INCLUDE,
      });
    });
  }

  async update(id: string, dto: UpdateTeacherDto, user: CurrentUserData) {
    const existing = await this.prisma.teacher.findFirst({
      where: { id, ...buildSchoolWhereFilter(user) },
      include: { user: true },
    });

    if (!existing) {
      throw new NotFoundException('Data guru tidak ditemukan');
    }

    const isRoot = Boolean(user.roles?.includes(RoleType.ROOT));
    const targetSchoolId = isRoot && dto.schoolId ? dto.schoolId : existing.schoolId;

    if (isRoot && dto.schoolId && dto.schoolId !== existing.schoolId) {
      const targetSchool = await this.prisma.school.findFirst({
        where: { id: dto.schoolId, deletedAt: null },
      });
      if (!targetSchool) {
        throw new NotFoundException('Sekolah tujuan tidak ditemukan');
      }
    }

    if (
      dto.email &&
      dto.email.trim().toLowerCase() !== (existing.user.email ?? '').toLowerCase()
    ) {
      const duplicateEmail = await this.prisma.user.findUnique({
        where: { email: dto.email.trim().toLowerCase() },
      });
      if (duplicateEmail && duplicateEmail.id !== existing.userId) {
        throw new ConflictException(`Email "${dto.email}" sudah digunakan oleh akun lain`);
      }
    }

    const shouldUpdateAssignments =
      dto.subjectIds !== undefined ||
      dto.classIds !== undefined ||
      (isRoot && dto.schoolId && dto.schoolId !== existing.schoolId);

    const validated = shouldUpdateAssignments
      ? await this.validateAssignmentsForSchool(
          targetSchoolId,
          dto.subjectIds,
          dto.classIds,
          Boolean(isRoot && dto.schoolId && dto.schoolId !== existing.schoolId),
        )
      : {};

    return this.prisma.$transaction(async (tx) => {
      const userUpdate: { fullName?: string; email?: string; passwordHash?: string } = {};
      if (dto.fullName !== undefined) userUpdate.fullName = dto.fullName.trim();
      if (dto.email !== undefined) userUpdate.email = dto.email.trim().toLowerCase();
      if (dto.password) userUpdate.passwordHash = hashPassword(dto.password);

      if (Object.keys(userUpdate).length > 0) {
        await tx.user.update({
          where: { id: existing.userId },
          data: userUpdate,
        });
      }

      if (isRoot && dto.schoolId && dto.schoolId !== existing.schoolId) {
        await tx.schoolMembership.deleteMany({
          where: {
            userId: existing.userId,
            schoolId: existing.schoolId,
            roleType: RoleType.TEACHER,
          },
        });
        await tx.schoolMembership.upsert({
          where: {
            userId_schoolId_roleType: {
              userId: existing.userId,
              schoolId: targetSchoolId,
              roleType: RoleType.TEACHER,
            },
          },
          update: { status: ActiveStatus.ACTIVE },
          create: {
            userId: existing.userId,
            schoolId: targetSchoolId,
            roleType: RoleType.TEACHER,
            status: ActiveStatus.ACTIVE,
          },
        });
        await tx.class.updateMany({
          where: { teacherId: id, schoolId: existing.schoolId },
          data: { teacherId: null },
        });
      }

      if (validated.subjectIds !== undefined) {
        await tx.teacherSubject.deleteMany({ where: { teacherId: id } });
        if (validated.subjectIds.length > 0) {
          await tx.teacherSubject.createMany({
            data: validated.subjectIds.map((subjectId) => ({ teacherId: id, subjectId })),
            skipDuplicates: true,
          });
        }
      }

      if (validated.classIds !== undefined) {
        await tx.teacherClass.deleteMany({ where: { teacherId: id } });
        if (validated.classIds.length > 0) {
          await tx.teacherClass.createMany({
            data: validated.classIds.map((classId) => ({ teacherId: id, classId })),
            skipDuplicates: true,
          });
        }
      }

      return tx.teacher.update({
        where: { id },
        data: {
          schoolId: targetSchoolId,
          ...(dto.nip !== undefined ? { nip: dto.nip || null } : {}),
          ...(dto.specialty !== undefined ? { specialty: dto.specialty || null } : {}),
        },
        include: TEACHER_INCLUDE,
      });
    });
  }

  async remove(id: string, user: CurrentUserData) {
    const existing = await this.prisma.teacher.findFirst({
      where: { id, ...buildSchoolWhereFilter(user) },
    });

    if (!existing) {
      throw new NotFoundException('Data guru tidak ditemukan');
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.class.updateMany({
        where: { teacherId: id },
        data: { teacherId: null },
      });

      await tx.schoolMembership.deleteMany({
        where: {
          userId: existing.userId,
          schoolId: existing.schoolId,
          roleType: RoleType.TEACHER,
        },
      });

      await tx.teacher.delete({ where: { id } });

      const remainingMemberships = await tx.schoolMembership.count({
        where: { userId: existing.userId },
      });
      const isRootUser = await tx.userRole.count({
        where: { userId: existing.userId, role: { name: RoleType.ROOT } },
      });

      if (remainingMemberships === 0 && isRootUser === 0) {
        await tx.user.delete({ where: { id: existing.userId } });
      }
    });

    return { deleted: true, id };
  }
}
