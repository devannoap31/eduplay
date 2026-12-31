import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ActiveStatus, Prisma, RoleType } from '@prisma/client';
import { CurrentUserData } from '../../common/decorators/current-user.decorator.js';
import { KioskContextData } from '../../common/decorators/kiosk-context.decorator.js';
import { evaluateSchoolSubscription } from '../../common/utils/subscription.util.js';
import { extractActiveTeacherClassIds } from '../../common/utils/tenant.util.js';
import { PrismaService } from '../../database/prisma.service.js';
import { UpsertMyAccessCodeDto } from './dto/kiosk.dto.js';

const ALL_GAME_SLUGS = [
  'number-ordering',
  'picture-word-match',
  'guided-writing',
  'sort-it',
  'number-rush',
  'mathquest',
  'monster-tavern',
];

@Injectable()
export class KioskService {
  constructor(private readonly prisma: PrismaService) {}

  async getMyAccessCode(user: CurrentUserData) {
    const isRoot = user.roles.includes(RoleType.ROOT);

    const existing = await this.prisma.accountAccessCode.findUnique({
      where: { userId: user.id },
      include: {
        school: { select: { id: true, name: true, code: true } },
        class: { select: { id: true, name: true, level: true } },
      },
    });

    const schools = isRoot
      ? await this.prisma.school.findMany({
          where: { deletedAt: null, status: ActiveStatus.ACTIVE },
          select: {
            id: true,
            name: true,
            code: true,
            classes: {
              where: { status: ActiveStatus.ACTIVE },
              select: { id: true, name: true, level: true },
              orderBy: { name: 'asc' },
            },
          },
          orderBy: { name: 'asc' },
        })
      : [];

    return {
      accessCode: existing
        ? {
            id: existing.id,
            code: existing.code,
            schoolId: existing.schoolId,
            schoolName: existing.school?.name ?? null,
            classId: existing.classId,
            className: existing.class?.name ?? null,
            updatedAt: existing.updatedAt,
          }
        : null,
      isRoot,
      schools,
    };
  }

  async upsertMyAccessCode(dto: UpsertMyAccessCodeDto, user: CurrentUserData) {
    const normalizedCode = dto.code.trim().toUpperCase();
    const isRoot = user.roles.includes(RoleType.ROOT);

    // Global uniqueness check (exclude current user)
    const collision = await this.prisma.accountAccessCode.findUnique({
      where: { code: normalizedCode },
    });
    if (collision && collision.userId !== user.id) {
      throw new ConflictException(
        `Kode unik "${normalizedCode}" sudah digunakan oleh akun lain. Silakan pilih kombinasi lain.`,
      );
    }

    let resolvedSchoolId: string | null = user.schoolId ?? null;
    let resolvedClassId: string | null = null;

    if (isRoot) {
      if (!dto.schoolId) {
        throw new BadRequestException(
          'Akun Root wajib memilih sekolah tujuan untuk kode unik Game Center.',
        );
      }
      const school = await this.prisma.school.findFirst({
        where: { id: dto.schoolId, deletedAt: null },
      });
      if (!school) {
        throw new NotFoundException('Sekolah yang dipilih tidak ditemukan');
      }
      resolvedSchoolId = school.id;

      if (dto.classId) {
        const cls = await this.prisma.class.findFirst({
          where: { id: dto.classId, schoolId: school.id },
        });
        if (!cls) {
          throw new NotFoundException('Kelas yang dipilih tidak ditemukan pada sekolah tersebut');
        }
        resolvedClassId = cls.id;
      }
    }

    const saved = await this.prisma.accountAccessCode.upsert({
      where: { userId: user.id },
      update: {
        code: normalizedCode,
        schoolId: resolvedSchoolId,
        classId: resolvedClassId,
      },
      create: {
        userId: user.id,
        code: normalizedCode,
        schoolId: resolvedSchoolId,
        classId: resolvedClassId,
      },
      include: {
        school: { select: { id: true, name: true } },
        class: { select: { id: true, name: true } },
      },
    });

    if (resolvedSchoolId) {
      await this.prisma.auditLog.create({
        data: {
          schoolId: resolvedSchoolId,
          actorId: user.id,
          action: 'GAME_ACCESS_CODE_UPDATED',
          target: saved.id,
          metadata: { code: saved.code, classId: saved.classId },
        },
      });
    }

    return {
      id: saved.id,
      code: saved.code,
      schoolId: saved.schoolId,
      schoolName: saved.school?.name ?? null,
      classId: saved.classId,
      className: saved.class?.name ?? null,
      updatedAt: saved.updatedAt,
    };
  }

  async verifyAccessCode(rawCode: string) {
    const code = rawCode.trim().toUpperCase();
    const record = await this.prisma.accountAccessCode.findUnique({
      where: { code },
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            status: true,
            deletedAt: true,
            userRoles: { include: { role: true } },
            memberships: { where: { status: ActiveStatus.ACTIVE } },
            teacherProfile: {
              include: {
                classes: {
                  where: { status: ActiveStatus.ACTIVE },
                  select: { id: true, name: true },
                },
                teacherClasses: {
                  select: { class: { select: { id: true, status: true } } },
                },
              },
            },
          },
        },
        school: {
          include: {
            gameAccesses: true,
          },
        },
      },
    });

    if (!record || record.user.status !== ActiveStatus.ACTIVE || record.user.deletedAt !== null) {
      throw new NotFoundException('Kode unik tidak ditemukan atau akun tidak aktif');
    }

    const roles = record.user.userRoles.map((ur) => ur.role.name);
    const primaryRole = roles.includes(RoleType.ROOT)
      ? RoleType.ROOT
      : roles.includes(RoleType.SCHOOL_ADMIN)
        ? RoleType.SCHOOL_ADMIN
        : RoleType.TEACHER;

    const resolvedSchoolId = record.schoolId ?? record.user.memberships[0]?.schoolId ?? null;
    if (!resolvedSchoolId) {
      throw new NotFoundException('Kode unik belum terhubung ke sekolah mana pun');
    }

    const school =
      record.school ??
      (await this.prisma.school.findUnique({
        where: { id: resolvedSchoolId },
        include: { gameAccesses: true },
      }));

    if (!school || school.status !== ActiveStatus.ACTIVE || school.deletedAt !== null) {
      throw new ForbiddenException('Sekolah tidak aktif atau tidak ditemukan');
    }

    const subscription = evaluateSchoolSubscription(school);
    if (!subscription.isGameCenterAllowed) {
      throw new ForbiddenException(
        'Masa aktif sekolah telah berakhir. Segera hubungi administrator TIRTANUSA untuk memperpanjang masa aktif.',
      );
    }

    const disabledGameSlugs = school.gameAccesses
      .filter((ga) => !ga.isEnabled)
      .map((ga) => ga.gameSlug);
    const enabledGameSlugs = ALL_GAME_SLUGS.filter((slug) => !disabledGameSlugs.includes(slug));

    let classIds: string[] | null = null;
    if (primaryRole === RoleType.ROOT) {
      classIds = record.classId ? [record.classId] : null;
    } else if (primaryRole === RoleType.TEACHER) {
      const teacherClassIds = extractActiveTeacherClassIds(record.user.teacherProfile);
      if (teacherClassIds.length > 0) {
        classIds = teacherClassIds;
      }
    }

    const students = await this.prisma.student.findMany({
      where: {
        schoolId: school.id,
        status: ActiveStatus.ACTIVE,
        ...(classIds ? { classId: { in: classIds } } : {}),
      },
      select: {
        id: true,
        nickname: true,
        fullName: true,
        studentNumber: true,
        gender: true,
        avatarAsset: true,
        class: { select: { id: true, name: true, level: true } },
      },
      orderBy: [{ studentNumber: 'asc' }, { fullName: 'asc' }],
    });

    return {
      code: record.code,
      schoolId: school.id,
      schoolName: school.name,
      ownerName: record.user.fullName,
      ownerRole: primaryRole,
      enabledGameSlugs,
      disabledGameSlugs,
      students,
    };
  }

  async getScopedStudents(kiosk: KioskContextData) {
    return this.prisma.student.findMany({
      where: {
        schoolId: kiosk.schoolId,
        status: ActiveStatus.ACTIVE,
        ...(kiosk.classIds ? { classId: { in: kiosk.classIds } } : {}),
      },
      select: {
        id: true,
        nickname: true,
        fullName: true,
        studentNumber: true,
        gender: true,
        avatarAsset: true,
        class: { select: { id: true, name: true, level: true } },
      },
      orderBy: [{ studentNumber: 'asc' }, { fullName: 'asc' }],
    });
  }

  async assertGameEnabled(schoolId: string, gameSlug: string) {
    const record = await this.prisma.schoolGameAccess.findUnique({
      where: { schoolId_gameSlug: { schoolId, gameSlug } },
    });
    if (record && !record.isEnabled) {
      throw new ForbiddenException(`Game "${gameSlug}" sedang dinonaktifkan untuk sekolah ini`);
    }
  }

  async getGameConfigForUser(userId: string, gameSlug: string) {
    const record = await this.prisma.teacherGameConfig.findUnique({
      where: { userId_gameSlug: { userId, gameSlug } },
      select: { configData: true, updatedAt: true },
    });
    return record ?? null;
  }

  async getGameConfigForKiosk(kiosk: KioskContextData, gameSlug: string) {
    const ownerRecord = await this.getGameConfigForUser(kiosk.ownerUserId, gameSlug);
    if (ownerRecord) return ownerRecord;

    // Fallback ke konfigurasi Admin Sekolah jika guru belum membuat penyesuaian sendiri
    const adminMembership = await this.prisma.schoolMembership.findFirst({
      where: {
        schoolId: kiosk.schoolId,
        status: ActiveStatus.ACTIVE,
        user: {
          status: ActiveStatus.ACTIVE,
          deletedAt: null,
          userRoles: { some: { role: { name: RoleType.SCHOOL_ADMIN } } },
          gameConfigs: { some: { gameSlug } },
        },
      },
      select: { userId: true },
    });
    if (!adminMembership) return null;

    return this.getGameConfigForUser(adminMembership.userId, gameSlug);
  }

  async upsertGameConfigForUser(
    userId: string,
    gameSlug: string,
    configData: Record<string, unknown>,
  ) {
    const jsonPayload = configData as Prisma.InputJsonValue;
    return this.prisma.teacherGameConfig.upsert({
      where: { userId_gameSlug: { userId, gameSlug } },
      update: { configData: jsonPayload },
      create: {
        userId,
        gameSlug,
        configData: jsonPayload,
      },
      select: { configData: true, updatedAt: true },
    });
  }
}
