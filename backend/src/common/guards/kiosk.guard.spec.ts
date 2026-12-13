import { describe, it, expect, vi } from 'vitest';
import {
  ExecutionContext,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import { ActiveStatus, RoleType, SubscriptionPlan } from '@prisma/client';
import { PrismaService } from '../../database/prisma.service.js';
import { KioskGuard } from './kiosk.guard.js';

function createContext(headers: Record<string, string | undefined>): {
  ctx: ExecutionContext;
  req: Record<string, unknown>;
} {
  const req: Record<string, unknown> = { headers };
  const ctx = {
    switchToHttp: () => ({
      getRequest: () => req,
    }),
  } as unknown as ExecutionContext;
  return { ctx, req };
}

describe('KioskGuard', () => {
  it('rejects requests without x-game-code header', async () => {
    const prisma = {} as PrismaService;
    const guard = new KioskGuard(prisma);
    const { ctx } = createContext({});

    await expect(guard.canActivate(ctx)).rejects.toThrow(UnauthorizedException);
  });

  it('attaches scoped context for an active 6-digit code (case-insensitive)', async () => {
    const prisma = {
      accountAccessCode: {
        findUnique: vi.fn().mockResolvedValue({
          id: 'ac-1',
          code: 'SINTA1',
          schoolId: 'school-1',
          classId: null,
          user: {
            id: 'u-1',
            fullName: 'Ibu Sinta',
            status: ActiveStatus.ACTIVE,
            deletedAt: null,
            userRoles: [{ role: { name: RoleType.TEACHER } }],
            memberships: [{ schoolId: 'school-1' }],
            teacherProfile: { classes: [{ id: 'class-tk-a' }] },
          },
          school: {
            id: 'school-1',
            name: 'TK Al Kautsar',
            status: ActiveStatus.ACTIVE,
            deletedAt: null,
            subscriptionPlan: SubscriptionPlan.UNLIMITED,
            subscriptionStartsAt: new Date(),
            subscriptionExpiresAt: null,
          },
        }),
      },
    } as unknown as PrismaService;

    const guard = new KioskGuard(prisma);
    const { ctx, req } = createContext({ 'x-game-code': 'sinta1' });

    const allowed = await guard.canActivate(ctx);
    expect(allowed).toBe(true);
    expect(req.kiosk).toEqual({
      codeId: 'ac-1',
      code: 'SINTA1',
      ownerUserId: 'u-1',
      ownerName: 'Ibu Sinta',
      ownerRole: RoleType.TEACHER,
      schoolId: 'school-1',
      schoolName: 'TK Al Kautsar',
      classIds: ['class-tk-a'],
    });
  });

  it('rejects when school subscription is expired', async () => {
    const pastDate = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000);
    const prisma = {
      accountAccessCode: {
        findUnique: vi.fn().mockResolvedValue({
          id: 'ac-2',
          code: 'EXPIRE',
          schoolId: 'school-2',
          classId: null,
          user: {
            id: 'u-2',
            fullName: 'Admin Sekolah',
            status: ActiveStatus.ACTIVE,
            deletedAt: null,
            userRoles: [{ role: { name: RoleType.SCHOOL_ADMIN } }],
            memberships: [{ schoolId: 'school-2' }],
            teacherProfile: null,
          },
          school: {
            id: 'school-2',
            name: 'TK Percobaan',
            status: ActiveStatus.ACTIVE,
            deletedAt: null,
            subscriptionPlan: SubscriptionPlan.TRIAL_7_DAYS,
            subscriptionStartsAt: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000),
            subscriptionExpiresAt: pastDate,
          },
        }),
      },
    } as unknown as PrismaService;

    const guard = new KioskGuard(prisma);
    const { ctx } = createContext({ 'x-game-code': 'EXPIRE' });

    await expect(guard.canActivate(ctx)).rejects.toThrow(ForbiddenException);
  });
});
