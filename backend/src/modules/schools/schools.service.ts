import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ActiveStatus, EducationStage, RoleType, SubscriptionPlan } from '@prisma/client';
import { CurrentUserData } from '../../common/decorators/current-user.decorator.js';
import { hashPassword } from '../../common/utils/crypto.util.js';
import {
  computeSubscriptionExpiry,
  evaluateSchoolSubscription,
} from '../../common/utils/subscription.util.js';
import { PrismaService } from '../../database/prisma.service.js';
import {
  CreateSchoolAdminDto,
  CreateSchoolDto,
  UpdateSchoolDto,
} from './dto/schools.dto.js';

const DEFAULT_SCHOOL_MODULES = ['M04', 'M05', 'M07', 'M08', 'M09', 'M10', 'M11', 'M12', 'M13'];
const TK_ENABLED_MODULES = new Set(['M07', 'M10', 'M11', 'M12', 'M13']);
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
export class SchoolsService {
  constructor(private readonly prisma: PrismaService) {}

  private withSubscription<
    T extends {
      subscriptionPlan: SubscriptionPlan;
      subscriptionStartsAt: Date;
      subscriptionExpiresAt: Date | null;
    },
  >(school: T) {
    return {
      ...school,
      subscription: evaluateSchoolSubscription(school),
    };
  }

  async findAll(user: CurrentUserData) {
    const isRoot = user.roles?.includes(RoleType.ROOT);

    const schools = await this.prisma.school.findMany({
      where: {
        deletedAt: null,
        ...(isRoot ? {} : { id: user.schoolId ?? '__none__' }),
      },
      include: {
        schoolModules: {
          orderBy: { moduleCode: 'asc' },
        },
        gameAccesses: {
          orderBy: { gameSlug: 'asc' },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return schools.map((s) => this.withSubscription(s));
  }

  async findOne(id: string) {
    const school = await this.prisma.school.findFirst({
      where: { id, deletedAt: null },
      include: {
        schoolModules: {
          orderBy: { moduleCode: 'asc' },
        },
        gameAccesses: {
          orderBy: { gameSlug: 'asc' },
        },
      },
    });

    if (!school) {
      throw new NotFoundException('Sekolah tidak ditemukan');
    }

    return this.withSubscription(school);
  }

  async create(dto: CreateSchoolDto, actorId: string) {
    const existing = await this.prisma.school.findUnique({
      where: { code: dto.code },
    });

    if (existing) {
      throw new ConflictException(`Kode sekolah "${dto.code}" sudah terdaftar`);
    }

    const plan = dto.subscriptionPlan ?? SubscriptionPlan.TRIAL_7_DAYS;
    const now = new Date();
    const expiresAt = computeSubscriptionExpiry(plan, now);

    const school = await this.prisma.school.create({
      data: {
        code: dto.code,
        name: dto.name,
        address: dto.address,
        phone: dto.phone,
        email: dto.email,
        stage: dto.stage ?? EducationStage.TK,
        status: ActiveStatus.ACTIVE,
        subscriptionPlan: plan,
        subscriptionStartsAt: now,
        subscriptionExpiresAt: expiresAt,
        schoolModules: {
          create: DEFAULT_SCHOOL_MODULES.map((moduleCode) => ({
            moduleCode,
            isEnabled:
              (dto.stage ?? EducationStage.TK) === EducationStage.TK
                ? TK_ENABLED_MODULES.has(moduleCode)
                : true,
          })),
        },
        gameAccesses: {
          create: ALL_GAME_SLUGS.map((gameSlug) => ({
            gameSlug,
            isEnabled: true,
          })),
        },
      },
      include: {
        schoolModules: {
          orderBy: { moduleCode: 'asc' },
        },
        gameAccesses: {
          orderBy: { gameSlug: 'asc' },
        },
      },
    });

    await this.prisma.auditLog.create({
      data: {
        schoolId: school.id,
        actorId,
        action: 'SCHOOL_CREATED',
        target: school.id,
        metadata: { code: school.code, name: school.name, plan },
      },
    });

    return this.withSubscription(school);
  }

  async updateMySchoolCode(user: CurrentUserData, rawCode: string) {
    if (!user.schoolId) {
      throw new NotFoundException('Sekolah tidak ditemukan pada akun ini');
    }

    const normalizedCode = rawCode.trim().toUpperCase();
    if (!/^[A-Z0-9-]{4,8}$/.test(normalizedCode)) {
      throw new BadRequestException(
        'Kode sekolah harus 4–8 karakter (huruf, angka, atau tanda hubung "-")',
      );
    }

    const school = await this.findOne(user.schoolId);

    const duplicate = await this.prisma.school.findFirst({
      where: {
        code: normalizedCode,
        id: { not: school.id },
      },
      select: { id: true },
    });

    if (duplicate) {
      throw new ConflictException(`Kode sekolah "${normalizedCode}" sudah digunakan sekolah lain`);
    }

    const updated = await this.prisma.school.update({
      where: { id: school.id },
      data: { code: normalizedCode },
      select: { id: true, name: true, code: true, stage: true },
    });

    await this.prisma.auditLog.create({
      data: {
        schoolId: school.id,
        actorId: user.id,
        action: 'SCHOOL_CODE_UPDATED',
        target: school.id,
        metadata: { oldCode: school.code, newCode: normalizedCode },
      },
    });

    return updated;
  }

  async update(id: string, dto: UpdateSchoolDto, actorId: string) {
    await this.findOne(id);

    const updated = await this.prisma.school.update({
      where: { id },
      data: dto,
      include: {
        schoolModules: {
          orderBy: { moduleCode: 'asc' },
        },
      },
    });

    await this.prisma.auditLog.create({
      data: {
        schoolId: id,
        actorId,
        action: 'SCHOOL_UPDATED',
        target: id,
        metadata: { ...dto },
      },
    });

    return updated;
  }

  async updateStatus(id: string, status: ActiveStatus, actorId: string) {
    await this.findOne(id);

    const updated = await this.prisma.school.update({
      where: { id },
      data: { status },
    });

    // When deactivating a school, revoke refresh tokens for non-ROOT users belonging to it
    if (status !== ActiveStatus.ACTIVE) {
      const memberships = await this.prisma.schoolMembership.findMany({
        where: { schoolId: id },
        select: { userId: true },
      });
      const userIds = Array.from(new Set(memberships.map((m) => m.userId)));
      if (userIds.length > 0) {
        const nonRootUsers = await this.prisma.user.findMany({
          where: {
            id: { in: userIds },
            userRoles: { none: { role: { name: RoleType.ROOT } } },
          },
          select: { id: true },
        });
        const revokeIds = nonRootUsers.map((u) => u.id);
        if (revokeIds.length > 0) {
          await this.prisma.refreshToken.updateMany({
            where: { userId: { in: revokeIds }, revokedAt: null },
            data: { revokedAt: new Date() },
          });
        }
      }
    }

    await this.prisma.auditLog.create({
      data: {
        schoolId: id,
        actorId,
        action: 'SCHOOL_STATUS_UPDATED',
        target: id,
        metadata: { status },
      },
    });

    return updated;
  }

  async remove(id: string, actorId: string) {
    const school = await this.prisma.school.findUnique({
      where: { id },
      include: {
        memberships: { select: { userId: true } },
        teachers: { select: { userId: true } },
      },
    });

    if (!school) {
      throw new NotFoundException('Sekolah tidak ditemukan');
    }

    const candidateUserIds = Array.from(
      new Set([
        ...school.memberships.map((m) => m.userId),
        ...school.teachers.map((t) => t.userId),
      ]),
    );

    let orphanUserIds: string[] = [];
    if (candidateUserIds.length > 0) {
      const candidates = await this.prisma.user.findMany({
        where: {
          id: { in: candidateUserIds },
          userRoles: { none: { role: { name: RoleType.ROOT } } },
          memberships: { none: { schoolId: { not: id } } },
        },
        select: { id: true },
      });
      orphanUserIds = candidates.map((u) => u.id);
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.school.delete({ where: { id } });

      if (orphanUserIds.length > 0) {
        await tx.user.deleteMany({
          where: { id: { in: orphanUserIds } },
        });
      }

      await tx.auditLog.create({
        data: {
          schoolId: null,
          actorId,
          action: 'SCHOOL_DELETED',
          target: id,
          metadata: {
            code: school.code,
            name: school.name,
            deletedUsersCount: orphanUserIds.length,
          },
        },
      });
    });

    return {
      deleted: true,
      id,
      deletedUsersCount: orphanUserIds.length,
    };
  }

  async createSchoolAdmin(
    schoolId: string,
    dto: CreateSchoolAdminDto,
    actorId: string,
  ) {
    await this.findOne(schoolId);

    const existingUser = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (existingUser) {
      throw new ConflictException(`Email "${dto.email}" sudah terdaftar`);
    }

    const created = await this.prisma.$transaction(async (tx) => {
      const adminRole = await tx.role.findUniqueOrThrow({
        where: { name: RoleType.SCHOOL_ADMIN },
      });

      const user = await tx.user.create({
        data: {
          email: dto.email,
          passwordHash: hashPassword(dto.password),
          fullName: dto.fullName,
          status: ActiveStatus.ACTIVE,
        },
      });

      await tx.userRole.create({
        data: {
          userId: user.id,
          roleId: adminRole.id,
        },
      });

      await tx.schoolMembership.create({
        data: {
          userId: user.id,
          schoolId,
          roleType: RoleType.SCHOOL_ADMIN,
          status: ActiveStatus.ACTIVE,
        },
      });

      await tx.auditLog.create({
        data: {
          schoolId,
          actorId,
          action: 'SCHOOL_ADMIN_CREATED',
          target: user.id,
          metadata: { email: user.email, fullName: user.fullName },
        },
      });

      return {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        schoolId,
        role: RoleType.SCHOOL_ADMIN,
      };
    });

    return created;
  }

  async updateSubscription(id: string, plan: SubscriptionPlan, actorId: string) {
    await this.findOne(id);
    const now = new Date();
    const expiresAt = computeSubscriptionExpiry(plan, now);

    const updated = await this.prisma.school.update({
      where: { id },
      data: {
        subscriptionPlan: plan,
        subscriptionStartsAt: now,
        subscriptionExpiresAt: expiresAt,
      },
      include: {
        schoolModules: { orderBy: { moduleCode: 'asc' } },
        gameAccesses: { orderBy: { gameSlug: 'asc' } },
      },
    });

    await this.prisma.auditLog.create({
      data: {
        schoolId: id,
        actorId,
        action: 'SCHOOL_SUBSCRIPTION_UPDATED',
        target: id,
        metadata: { plan, expiresAt: expiresAt?.toISOString() ?? null },
      },
    });

    return this.withSubscription(updated);
  }

  async setGameAccess(id: string, gameSlug: string, isEnabled: boolean, actorId: string) {
    await this.findOne(id);

    const record = await this.prisma.schoolGameAccess.upsert({
      where: { schoolId_gameSlug: { schoolId: id, gameSlug } },
      update: { isEnabled },
      create: { schoolId: id, gameSlug, isEnabled },
    });

    await this.prisma.auditLog.create({
      data: {
        schoolId: id,
        actorId,
        action: 'SCHOOL_GAME_ACCESS_UPDATED',
        target: `${id}:${gameSlug}`,
        metadata: { gameSlug, isEnabled },
      },
    });

    return record;
  }
}
