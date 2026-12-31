import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ActiveStatus, RoleType } from '@prisma/client';
import { PrismaService } from '../../database/prisma.service.js';
import { KioskContextData } from '../decorators/kiosk-context.decorator.js';
import { evaluateSchoolSubscription } from '../utils/subscription.util.js';

@Injectable()
export class KioskGuard implements CanActivate {
  constructor(private readonly prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const rawCode = request.headers?.['x-game-code'] ?? request.headers?.['x-kiosk-token'];
    const code = typeof rawCode === 'string' ? rawCode.trim().toUpperCase() : '';

    if (!code) {
      throw new UnauthorizedException('Kode unik Game Center tidak ditemukan');
    }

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
                  select: { id: true },
                },
                teacherClasses: {
                  select: { class: { select: { id: true, status: true } } },
                },
              },
            },
          },
        },
        school: true,
      },
    });

    if (!record || record.user.status !== ActiveStatus.ACTIVE || record.user.deletedAt !== null) {
      throw new UnauthorizedException('Kode unik tidak valid atau akun tidak aktif');
    }

    const roles = record.user.userRoles.map((ur) => ur.role.name);
    const primaryRole = roles.includes(RoleType.ROOT)
      ? RoleType.ROOT
      : roles.includes(RoleType.SCHOOL_ADMIN)
        ? RoleType.SCHOOL_ADMIN
        : RoleType.TEACHER;

    const resolvedSchoolId = record.schoolId ?? record.user.memberships[0]?.schoolId ?? null;
    if (!resolvedSchoolId) {
      throw new UnauthorizedException('Kode unik belum terhubung ke sekolah mana pun');
    }

    const school =
      record.school ??
      (await this.prisma.school.findUnique({
        where: { id: resolvedSchoolId },
      }));

    if (!school || school.status !== ActiveStatus.ACTIVE || school.deletedAt !== null) {
      throw new ForbiddenException('Sekolah tidak aktif atau tidak ditemukan');
    }

    const subscription = evaluateSchoolSubscription(school);
    if (!subscription.isGameCenterAllowed) {
      throw new ForbiddenException(
        'Masa aktif sekolah telah berakhir. Hubungi administrator TIRTANUSA untuk memperpanjang.',
      );
    }

    let classIds: string[] | null = null;
    if (primaryRole === RoleType.ROOT) {
      classIds = record.classId ? [record.classId] : null;
    } else if (primaryRole === RoleType.TEACHER) {
      const classIdSet = new Set<string>(
        record.user.teacherProfile?.classes.map((c) => c.id) ?? [],
      );
      for (const tc of record.user.teacherProfile?.teacherClasses ?? []) {
        if (tc.class.status === ActiveStatus.ACTIVE) {
          classIdSet.add(tc.class.id);
        }
      }
      const teacherClassIds = Array.from(classIdSet);
      if (teacherClassIds.length > 0) {
        classIds = teacherClassIds;
      }
    }

    const kioskContext: KioskContextData = {
      codeId: record.id,
      code: record.code,
      ownerUserId: record.user.id,
      ownerName: record.user.fullName,
      ownerRole: primaryRole,
      schoolId: school.id,
      schoolName: school.name,
      classIds,
    };
    request.kiosk = kioskContext;

    return true;
  }
}
