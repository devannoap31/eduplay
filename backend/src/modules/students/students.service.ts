import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ActiveStatus, RoleType } from '@prisma/client';
import { CurrentUserData } from '../../common/decorators/current-user.decorator.js';
import { generateRandomToken, hashToken } from '../../common/utils/crypto.util.js';
import { buildSchoolWhereFilter, resolveScopedSchoolId } from '../../common/utils/tenant.util.js';
import { PrismaService } from '../../database/prisma.service.js';
import {
  BulkMoveStudentsDto,
  CreateStudentDto,
  UpdateStudentDto,
} from './dto/students.dto.js';

@Injectable()
export class StudentsService {
  constructor(private readonly prisma: PrismaService) {}

  private async getTeacherClassIds(user: CurrentUserData): Promise<string[] | null> {
    const isTeacherOnly =
      Boolean(user.roles?.includes(RoleType.TEACHER)) &&
      !user.roles?.includes(RoleType.ROOT) &&
      !user.roles?.includes(RoleType.SCHOOL_ADMIN);

    if (!isTeacherOnly) return null;

    const teacherProfile = await this.prisma.teacher?.findUnique?.({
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
    if (!teacherProfile) return null;
    const ids = new Set<string>(teacherProfile.classes.map((c) => c.id));
    for (const tc of teacherProfile.teacherClasses ?? []) {
      if (tc.class.status === ActiveStatus.ACTIVE) {
        ids.add(tc.class.id);
      }
    }
    return Array.from(ids);
  }

  async findAll(user: CurrentUserData, classId?: string) {
    const teacherClassIds = await this.getTeacherClassIds(user);
    const classFilter = teacherClassIds
      ? classId
        ? teacherClassIds.includes(classId)
          ? { classId }
          : { classId: '__none__' }
        : { classId: { in: teacherClassIds.length > 0 ? teacherClassIds : ['__none__'] } }
      : classId
        ? { classId }
        : {};

    return this.prisma.student.findMany({
      where: {
        ...buildSchoolWhereFilter(user),
        ...classFilter,
      },
      include: {
        school: { select: { id: true, name: true, code: true, stage: true } },
        class: { select: { id: true, name: true, level: true } },
      },
      orderBy: [{ studentNumber: 'asc' }, { fullName: 'asc' }],
    });
  }

  async create(dto: CreateStudentDto, user: CurrentUserData) {
    const schoolId = resolveScopedSchoolId(user, dto.schoolId);
    const teacherClassIds = await this.getTeacherClassIds(user);

    if (teacherClassIds && (!dto.classId || !teacherClassIds.includes(dto.classId))) {
      throw new ForbiddenException('Guru hanya dapat menambahkan siswa ke kelas yang diajarnya.');
    }

    if (dto.classId) {
      const targetClass = await this.prisma.class.findFirst({
        where: { id: dto.classId, schoolId },
      });
      if (!targetClass) {
        throw new BadRequestException('Kelas tidak ditemukan di sekolah ini');
      }
    }

    return this.prisma.student.create({
      data: {
        schoolId,
        classId: dto.classId,
        nisn: dto.nisn,
        studentNumber: dto.studentNumber,
        fullName: dto.fullName,
        nickname: dto.nickname ?? dto.fullName.split(' ')[0],
        gender: dto.gender,
        avatarAsset: dto.avatarAsset,
        status: ActiveStatus.ACTIVE,
      },
      include: {
        school: { select: { id: true, name: true, code: true, stage: true } },
        class: { select: { id: true, name: true, level: true } },
      },
    });
  }

  async update(id: string, dto: UpdateStudentDto, user: CurrentUserData) {
    const existing = await this.findScopedStudent(id, user);
    const teacherClassIds = await this.getTeacherClassIds(user);
    const isRoot = user.roles?.includes(RoleType.ROOT);
    const targetSchoolId =
      isRoot && dto.schoolId ? dto.schoolId : existing.schoolId;

    if (teacherClassIds && dto.classId && !teacherClassIds.includes(dto.classId)) {
      throw new ForbiddenException('Guru hanya dapat memindahkan siswa ke kelas yang diajarnya.');
    }

    if (isRoot && dto.schoolId && dto.schoolId !== existing.schoolId) {
      const targetSchool = await this.prisma.school.findFirst({
        where: { id: dto.schoolId, deletedAt: null },
      });
      if (!targetSchool) {
        throw new NotFoundException('Sekolah tujuan tidak ditemukan');
      }
    }

    if (dto.classId) {
      const targetClass = await this.prisma.class.findFirst({
        where: { id: dto.classId, schoolId: targetSchoolId },
      });
      if (!targetClass) {
        throw new BadRequestException('Kelas tidak ditemukan di sekolah ini');
      }
    }

    const updateData = {
      ...dto,
      ...(isRoot && dto.schoolId ? { schoolId: targetSchoolId } : {}),
    };

    return this.prisma.student.update({
      where: { id },
      data: updateData,
      include: {
        school: { select: { id: true, name: true, code: true, stage: true } },
        class: { select: { id: true, name: true, level: true } },
      },
    });
  }

  async remove(id: string, user: CurrentUserData) {
    await this.findScopedStudent(id, user);
    await this.prisma.student.delete({ where: { id } });
    return { deleted: true, id };
  }

  async bulkMove(dto: BulkMoveStudentsDto, user: CurrentUserData) {
    const isRoot = user.roles?.includes(RoleType.ROOT);

    if (!isRoot && dto.targetSchoolId && dto.targetSchoolId !== user.schoolId) {
      throw new ForbiddenException('Admin sekolah tidak dapat memindahkan siswa ke sekolah lain');
    }

    const targetSchoolId = resolveScopedSchoolId(user, dto.targetSchoolId);

    const targetClass = await this.prisma.class.findFirst({
      where: { id: dto.targetClassId, schoolId: targetSchoolId },
    });
    if (!targetClass) {
      throw new BadRequestException('Kelas tujuan tidak ditemukan pada sekolah yang dipilih');
    }

    if (!isRoot) {
      const foreignCount = await this.prisma.student.count({
        where: {
          id: { in: dto.studentIds },
          schoolId: { not: targetSchoolId },
        },
      });
      if (foreignCount > 0) {
        throw new ForbiddenException(
          'Terdapat siswa dari sekolah lain yang tidak dapat dipindahkan.',
        );
      }
    }

    const result = await this.prisma.student.updateMany({
      where: {
        id: { in: dto.studentIds },
        ...(isRoot ? {} : { schoolId: targetSchoolId }),
      },
      data: {
        schoolId: targetSchoolId,
        classId: dto.targetClassId,
      },
    });

    return { movedCount: result.count };
  }

  async createParentLinkingCode(
    studentId: string,
    user: CurrentUserData,
    expiresInDays = 7,
  ) {
    await this.findScopedStudent(studentId, user);

    const rawCode = generateRandomToken(4).toUpperCase();
    const expiresAt = new Date(Date.now() + expiresInDays * 24 * 60 * 60 * 1000);

    const created = await this.prisma.parentLinkingCode.create({
      data: {
        studentId,
        codeHash: hashToken(rawCode),
        expiresAt,
      },
    });

    return {
      id: created.id,
      studentId,
      code: rawCode,
      expiresAt: created.expiresAt,
    };
  }

  async revokeParentLinkingCode(
    studentId: string,
    codeId: string,
    user: CurrentUserData,
  ) {
    await this.findScopedStudent(studentId, user);

    const existing = await this.prisma.parentLinkingCode.findFirst({
      where: { id: codeId, studentId, revokedAt: null },
    });

    if (!existing) {
      throw new NotFoundException('Kode penghubung tidak ditemukan atau sudah dicabut');
    }

    await this.prisma.parentLinkingCode.update({
      where: { id: codeId },
      data: { revokedAt: new Date() },
    });

    return { revoked: true };
  }

  async createQuickAccessCode(
    studentId: string,
    user: CurrentUserData,
    expiresInDays = 30,
  ) {
    const student = await this.findScopedStudent(studentId, user);
    const levelLower = (student.class?.level ?? '').trim().toLowerCase();
    const isTk =
      student.school?.stage === 'TK' ||
      levelLower === 'paud' ||
      levelLower.startsWith('tk');
    if (isTk) {
      throw new BadRequestException(
        'Kode Quick Access Siswa tidak tersedia untuk siswa jenjang TK/PAUD.',
      );
    }

    const rawCode = generateRandomToken(4).toUpperCase();
    const expiresAt = new Date(Date.now() + expiresInDays * 24 * 60 * 60 * 1000);

    const created = await this.prisma.studentAccessCode.create({
      data: {
        studentId,
        codeHash: hashToken(rawCode),
        expiresAt,
        status: ActiveStatus.ACTIVE,
      },
    });

    return {
      id: created.id,
      studentId,
      code: rawCode,
      expiresAt: created.expiresAt,
    };
  }

  private async findScopedStudent(id: string, user: CurrentUserData) {
    const teacherClassIds = await this.getTeacherClassIds(user);
    const student = await this.prisma.student.findFirst({
      where: {
        id,
        ...buildSchoolWhereFilter(user),
        ...(teacherClassIds
          ? { classId: { in: teacherClassIds.length > 0 ? teacherClassIds : ['__none__'] } }
          : {}),
      },
      include: {
        school: { select: { stage: true } },
        class: { select: { level: true } },
      },
    });

    if (!student) {
      throw new NotFoundException('Siswa tidak ditemukan');
    }

    return student;
  }
}
