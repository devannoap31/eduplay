import { ConflictException, Injectable } from '@nestjs/common';
import { ActiveStatus, RoleType } from '@prisma/client';
import { CurrentUserData } from '../../common/decorators/current-user.decorator.js';
import { hashPassword } from '../../common/utils/crypto.util.js';
import { buildSchoolWhereFilter, resolveScopedSchoolId } from '../../common/utils/tenant.util.js';
import { PrismaService } from '../../database/prisma.service.js';
import { CreateTeacherDto } from './dto/teachers.dto.js';

@Injectable()
export class TeachersService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(user: CurrentUserData) {
    return this.prisma.teacher.findMany({
      where: buildSchoolWhereFilter(user),
      include: {
        user: {
          select: { id: true, email: true, username: true, fullName: true, status: true },
        },
        classes: {
          select: { id: true, name: true, level: true },
        },
      },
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

      return tx.teacher.create({
        data: {
          userId: createdUser.id,
          schoolId,
          nip: dto.nip,
          specialty: dto.specialty,
          status: ActiveStatus.ACTIVE,
        },
        include: {
          user: {
            select: { id: true, email: true, username: true, fullName: true, status: true },
          },
        },
      });
    });
  }
}
