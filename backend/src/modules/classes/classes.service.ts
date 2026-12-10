import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ActiveStatus, RoleType } from '@prisma/client';
import { CurrentUserData } from '../../common/decorators/current-user.decorator.js';
import { PrismaService } from '../../database/prisma.service.js';
import { CreateClassDto, UpdateClassDto } from './dto/classes.dto.js';

@Injectable()
export class ClassesService {
  constructor(private readonly prisma: PrismaService) {}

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

    return this.prisma.class.findMany({
      where: {
        ...(isRoot ? {} : { schoolId: user.schoolId ?? '__none__' }),
        ...(filters?.teacherId ? { teacherId: filters.teacherId } : {}),
        ...(filters?.status ? { status: filters.status } : {}),
      },
      include: {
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

    return this.prisma.class.create({
      data: {
        schoolId,
        teacherId: dto.teacherId,
        name: dto.name,
        level: dto.level,
        academicYear: dto.academicYear,
        status: ActiveStatus.ACTIVE,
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

    return this.prisma.class.update({
      where: { id },
      data: dto,
    });
  }
}
