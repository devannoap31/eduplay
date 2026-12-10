import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ActiveStatus } from '@prisma/client';
import { CurrentUserData } from '../../common/decorators/current-user.decorator.js';
import { generateRandomToken, hashToken } from '../../common/utils/crypto.util.js';
import { buildSchoolWhereFilter, resolveScopedSchoolId } from '../../common/utils/tenant.util.js';
import { PrismaService } from '../../database/prisma.service.js';
import { CreateStudentDto, UpdateStudentDto } from './dto/students.dto.js';

@Injectable()
export class StudentsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(user: CurrentUserData, classId?: string) {
    return this.prisma.student.findMany({
      where: {
        ...buildSchoolWhereFilter(user),
        ...(classId ? { classId } : {}),
      },
      include: {
        class: { select: { id: true, name: true, level: true } },
      },
      orderBy: [{ studentNumber: 'asc' }, { fullName: 'asc' }],
    });
  }

  async create(dto: CreateStudentDto, user: CurrentUserData) {
    const schoolId = resolveScopedSchoolId(user, dto.schoolId);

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
    });
  }

  async update(id: string, dto: UpdateStudentDto, user: CurrentUserData) {
    const existing = await this.findScopedStudent(id, user);

    if (dto.classId) {
      const targetClass = await this.prisma.class.findFirst({
        where: { id: dto.classId, schoolId: existing.schoolId },
      });
      if (!targetClass) {
        throw new BadRequestException('Kelas tidak ditemukan di sekolah ini');
      }
    }

    return this.prisma.student.update({
      where: { id },
      data: dto,
    });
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
    await this.findScopedStudent(studentId, user);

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
    const student = await this.prisma.student.findFirst({
      where: { id, ...buildSchoolWhereFilter(user) },
    });

    if (!student) {
      throw new NotFoundException('Siswa tidak ditemukan');
    }

    return student;
  }
}
