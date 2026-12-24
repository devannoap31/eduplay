import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ActiveStatus, EducationStage, RoleType } from '@prisma/client';
import { CurrentUserData } from '../../common/decorators/current-user.decorator.js';
import { PrismaService } from '../../database/prisma.service.js';
import { CreateClassDto, UpdateClassDto } from './dto/classes.dto.js';

const ALLOWED_LEVELS_BY_STAGE: Record<EducationStage, readonly string[]> = {
  [EducationStage.TK]: ['PAUD', 'TK A', 'TK B'],
  [EducationStage.SD]: ['Kelas 1', 'Kelas 2', 'Kelas 3', 'Kelas 4', 'Kelas 5', 'Kelas 6'],
  [EducationStage.SMP]: ['Kelas 7', 'Kelas 8', 'Kelas 9'],
};

@Injectable()
export class ClassesService {
  constructor(private readonly prisma: PrismaService) {}

  private async validateLevelForSchool(schoolId: string, level: string) {
    const school = await this.prisma.school.findFirst({
      where: { id: schoolId, deletedAt: null },
      select: { id: true, name: true, stage: true },
    });
    if (!school) {
      throw new NotFoundException('Sekolah tidak ditemukan');
    }

    const allowed = ALLOWED_LEVELS_BY_STAGE[school.stage] ?? [];
    const normalized = level.trim().toLowerCase();
    const matched = allowed.find((item) => item.toLowerCase() === normalized);
    if (!matched) {
      throw new BadRequestException(
        `Jenjang "${level}" tidak sesuai dengan jenjang sekolah ${school.name} (${school.stage}). Pilihan yang valid: ${allowed.join(', ')}.`,
      );
    }

    return matched;
  }

  private resolveSchoolId(user: CurrentUserData, requestedSchoolId?: string): string {
    if (user.roles?.includes(RoleType.ROOT)) {
      if (!requestedSchoolId) {
        throw new BadRequestException('schoolId wajib diisi untuk pengguna ROOT');
      }
      return requestedSchoolId;
    }
    if (!user.schoolId) {
      throw new BadRequestException('Pengguna tidak terhubung ke sekolah');
    }
    return user.schoolId;
  }

  async findAll(user: CurrentUserData, filters?: { teacherId?: string; status?: ActiveStatus }) {
    const isRoot = user.roles?.includes(RoleType.ROOT);
    const isTeacherOnly =
      Boolean(user.roles?.includes(RoleType.TEACHER)) &&
      !isRoot &&
      !user.roles?.includes(RoleType.SCHOOL_ADMIN);

    let scopedTeacherId = filters?.teacherId;
    if (isTeacherOnly) {
      const teacherProfile = await this.prisma.teacher?.findUnique?.({
        where: { userId: user.id },
        select: { id: true },
      });
      scopedTeacherId = teacherProfile?.id ?? '__none__';
    }

    return this.prisma.class.findMany({
      where: {
        ...(isRoot ? {} : { schoolId: user.schoolId ?? '__none__' }),
        ...(isTeacherOnly && scopedTeacherId
          ? {
              OR: [
                { teacherId: scopedTeacherId },
                { teacherClasses: { some: { teacherId: scopedTeacherId } } },
              ],
            }
          : scopedTeacherId
            ? { teacherId: scopedTeacherId }
            : {}),
        ...(filters?.status ? { status: filters.status } : {}),
      },
      include: {
        school: { select: { id: true, name: true, code: true, stage: true } },
        teacher: {
          include: { user: { select: { id: true, fullName: true } } },
        },
        _count: { select: { students: true } },
      },
      orderBy: [{ level: 'asc' }, { name: 'asc' }],
    });
  }

  async create(dto: CreateClassDto, user: CurrentUserData) {
    const schoolId = this.resolveSchoolId(user, dto.schoolId);
    const canonicalLevel = await this.validateLevelForSchool(schoolId, dto.level);

    return this.prisma.class.create({
      data: {
        schoolId,
        teacherId: dto.teacherId,
        name: dto.name.trim(),
        level: canonicalLevel,
        status: ActiveStatus.ACTIVE,
      },
      include: {
        school: { select: { id: true, name: true, code: true, stage: true } },
        _count: { select: { students: true } },
      },
    });
  }

  async update(id: string, dto: UpdateClassDto, user: CurrentUserData) {
    const isRoot = user.roles?.includes(RoleType.ROOT);
    const existing = await this.prisma.class.findFirst({
      where: {
        id,
        ...(isRoot ? {} : { schoolId: user.schoolId ?? '__none__' }),
      },
    });

    if (!existing) {
      throw new NotFoundException('Kelas tidak ditemukan');
    }

    const targetSchoolId =
      isRoot && dto.schoolId && dto.schoolId !== existing.schoolId
        ? dto.schoolId
        : existing.schoolId;

    const updateData: {
      schoolId?: string;
      teacherId?: string | null;
      name?: string;
      level?: string;
      status?: ActiveStatus;
    } = {
      teacherId: dto.teacherId,
      name: dto.name?.trim(),
      status: dto.status,
    };

    if (isRoot && dto.schoolId && dto.schoolId !== existing.schoolId) {
      const targetSchool = await this.prisma.school.findFirst({
        where: { id: dto.schoolId, deletedAt: null },
      });
      if (!targetSchool) {
        throw new NotFoundException('Sekolah tujuan tidak ditemukan');
      }
      updateData.schoolId = dto.schoolId;
    }

    if (dto.level !== undefined || (isRoot && dto.schoolId && dto.schoolId !== existing.schoolId)) {
      updateData.level = await this.validateLevelForSchool(
        targetSchoolId,
        dto.level ?? existing.level,
      );
    }

    return this.prisma.class.update({
      where: { id },
      data: updateData,
      include: {
        school: { select: { id: true, name: true, code: true, stage: true } },
        _count: { select: { students: true } },
      },
    });
  }

  async remove(id: string, user: CurrentUserData) {
    const isRoot = user.roles?.includes(RoleType.ROOT);
    const existing = await this.prisma.class.findFirst({
      where: {
        id,
        ...(isRoot ? {} : { schoolId: user.schoolId ?? '__none__' }),
      },
    });

    if (!existing) {
      throw new NotFoundException('Kelas tidak ditemukan');
    }

    const studentCount = await this.prisma.student.count({
      where: { classId: id },
    });
    if (studentCount > 0) {
      throw new BadRequestException(
        `Kelas "${existing.name}" masih memiliki ${studentCount} siswa. Pindahkan atau hapus siswa terlebih dahulu sebelum menghapus kelas.`,
      );
    }

    await this.prisma.class.delete({ where: { id } });
    return { deleted: true, id };
  }
}
