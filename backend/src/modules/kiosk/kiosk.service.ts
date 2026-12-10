import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ActiveStatus } from '@prisma/client';
import { CurrentUserData } from '../../common/decorators/current-user.decorator.js';
import { KioskContextData } from '../../common/decorators/kiosk-context.decorator.js';
import {
  generateRandomToken,
  hashPassword,
  hashToken,
  verifyPassword,
} from '../../common/utils/crypto.util.js';
import { buildSchoolWhereFilter } from '../../common/utils/tenant.util.js';
import { PrismaService } from '../../database/prisma.service.js';
import { CreateKioskTokenDto } from './dto/kiosk.dto.js';

@Injectable()
export class KioskService {
  constructor(private readonly prisma: PrismaService) {}

  async listClassTokens(classId: string, user: CurrentUserData) {
    await this.findScopedClass(classId, user);

    return this.prisma.kioskAccessToken.findMany({
      where: { classId, ...buildSchoolWhereFilter(user) },
      select: {
        id: true,
        label: true,
        status: true,
        expiresAt: true,
        revokedAt: true,
        lastUsedAt: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async createClassToken(
    classId: string,
    dto: CreateKioskTokenDto,
    user: CurrentUserData,
  ) {
    const targetClass = await this.findScopedClass(classId, user);

    const rawToken = generateRandomToken(24);
    const expiresAt = dto.expiresInDays
      ? new Date(Date.now() + dto.expiresInDays * 24 * 60 * 60 * 1000)
      : null;

    const created = await this.prisma.kioskAccessToken.create({
      data: {
        schoolId: targetClass.schoolId,
        classId: targetClass.id,
        label: dto.label ?? `IFP ${targetClass.name}`,
        tokenHash: hashToken(rawToken),
        pinHash: dto.pin ? hashPassword(dto.pin) : null,
        expiresAt,
        status: ActiveStatus.ACTIVE,
      },
    });

    await this.prisma.auditLog.create({
      data: {
        schoolId: targetClass.schoolId,
        actorId: user.id,
        action: 'KIOSK_TOKEN_CREATED',
        target: created.id,
        metadata: { classId: targetClass.id, label: created.label },
      },
    });

    return {
      id: created.id,
      classId: created.classId,
      label: created.label,
      kioskToken: rawToken,
      expiresAt: created.expiresAt,
    };
  }

  async revokeToken(tokenId: string, user: CurrentUserData) {
    const existing = await this.prisma.kioskAccessToken.findFirst({
      where: { id: tokenId, ...buildSchoolWhereFilter(user) },
    });

    if (!existing) {
      throw new NotFoundException('Token kiosk tidak ditemukan');
    }

    await this.prisma.kioskAccessToken.update({
      where: { id: tokenId },
      data: {
        revokedAt: new Date(),
        status: ActiveStatus.INACTIVE,
      },
    });

    await this.prisma.auditLog.create({
      data: {
        schoolId: existing.schoolId,
        actorId: user.id,
        action: 'KIOSK_TOKEN_REVOKED',
        target: tokenId,
      },
    });

    return { revoked: true };
  }

  async getKioskSession(kiosk: KioskContextData) {
    const targetClass = await this.prisma.class.findUniqueOrThrow({
      where: { id: kiosk.classId },
      include: {
        school: {
          select: {
            id: true,
            code: true,
            name: true,
            stage: true,
            schoolModules: {
              where: { isEnabled: true },
              select: { moduleCode: true },
            },
          },
        },
      },
    });

    return {
      school: {
        id: targetClass.school.id,
        code: targetClass.school.code,
        name: targetClass.school.name,
        stage: targetClass.school.stage,
      },
      class: {
        id: targetClass.id,
        name: targetClass.name,
        level: targetClass.level,
        academicYear: targetClass.academicYear,
      },
      enabledModules: targetClass.school.schoolModules.map((m) => m.moduleCode),
    };
  }

  getKioskStudents(kiosk: KioskContextData) {
    return this.prisma.student.findMany({
      where: {
        schoolId: kiosk.schoolId,
        classId: kiosk.classId,
        status: ActiveStatus.ACTIVE,
      },
      select: {
        id: true,
        nickname: true,
        studentNumber: true,
        avatarAsset: true,
      },
      orderBy: [{ studentNumber: 'asc' }, { nickname: 'asc' }],
    });
  }

  async verifySupervisorPin(kiosk: KioskContextData, pin: string) {
    const token = await this.prisma.kioskAccessToken.findUnique({
      where: { id: kiosk.tokenId },
      select: { pinHash: true },
    });

    if (!token?.pinHash || !verifyPassword(pin, token.pinHash)) {
      throw new UnauthorizedException('PIN pendamping tidak valid');
    }

    return { verified: true };
  }

  private async findScopedClass(classId: string, user: CurrentUserData) {
    const targetClass = await this.prisma.class.findFirst({
      where: { id: classId, ...buildSchoolWhereFilter(user) },
    });

    if (!targetClass) {
      throw new NotFoundException('Kelas tidak ditemukan');
    }

    return targetClass;
  }
}
