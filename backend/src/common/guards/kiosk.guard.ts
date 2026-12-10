import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ActiveStatus } from '@prisma/client';
import { PrismaService } from '../../database/prisma.service.js';
import { KioskContextData } from '../decorators/kiosk-context.decorator.js';
import { hashToken } from '../utils/crypto.util.js';

@Injectable()
export class KioskGuard implements CanActivate {
  constructor(private readonly prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const rawToken = request.headers?.['x-kiosk-token'];
    const token = typeof rawToken === 'string' ? rawToken.trim() : '';

    if (!token) {
      throw new UnauthorizedException('Token kiosk tidak ditemukan');
    }

    const record = await this.prisma.kioskAccessToken.findUnique({
      where: { tokenHash: hashToken(token) },
      include: {
        school: { select: { status: true, deletedAt: true } },
        class: { select: { status: true } },
      },
    });

    if (
      !record ||
      record.status !== ActiveStatus.ACTIVE ||
      record.revokedAt !== null ||
      (record.expiresAt && record.expiresAt <= new Date()) ||
      record.school.status !== ActiveStatus.ACTIVE ||
      record.school.deletedAt !== null ||
      record.class.status !== ActiveStatus.ACTIVE
    ) {
      throw new UnauthorizedException('Token kiosk tidak valid, dicabut, atau kedaluwarsa');
    }

    await this.prisma.kioskAccessToken.update({
      where: { id: record.id },
      data: { lastUsedAt: new Date() },
    });

    const kioskContext: KioskContextData = {
      tokenId: record.id,
      schoolId: record.schoolId,
      classId: record.classId,
    };
    request.kiosk = kioskContext;

    return true;
  }
}
