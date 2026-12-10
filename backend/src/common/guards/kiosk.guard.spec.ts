import { describe, it, expect, vi } from 'vitest';
import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { ActiveStatus } from '@prisma/client';
import { PrismaService } from '../../database/prisma.service.js';
import { hashToken } from '../utils/crypto.util.js';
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
  it('rejects requests without x-kiosk-token header', async () => {
    const prisma = {} as PrismaService;
    const guard = new KioskGuard(prisma);
    const { ctx } = createContext({});

    await expect(guard.canActivate(ctx)).rejects.toThrow(UnauthorizedException);
  });

  it('attaches kiosk context for an active valid token', async () => {
    const rawToken = 'kiosk-secret-token';
    const prisma = {
      kioskAccessToken: {
        findUnique: vi.fn().mockResolvedValue({
          id: 'kt-1',
          schoolId: 'school-1',
          classId: 'class-1',
          tokenHash: hashToken(rawToken),
          status: ActiveStatus.ACTIVE,
          revokedAt: null,
          expiresAt: null,
          school: { status: ActiveStatus.ACTIVE, deletedAt: null },
          class: { status: ActiveStatus.ACTIVE },
        }),
        update: vi.fn().mockResolvedValue({}),
      },
    } as unknown as PrismaService;

    const guard = new KioskGuard(prisma);
    const { ctx, req } = createContext({ 'x-kiosk-token': rawToken });

    const allowed = await guard.canActivate(ctx);
    expect(allowed).toBe(true);
    expect(req.kiosk).toEqual({
      tokenId: 'kt-1',
      schoolId: 'school-1',
      classId: 'class-1',
    });
  });

  it('rejects revoked kiosk tokens', async () => {
    const prisma = {
      kioskAccessToken: {
        findUnique: vi.fn().mockResolvedValue({
          id: 'kt-1',
          schoolId: 'school-1',
          classId: 'class-1',
          status: ActiveStatus.INACTIVE,
          revokedAt: new Date(),
          expiresAt: null,
          school: { status: ActiveStatus.ACTIVE, deletedAt: null },
          class: { status: ActiveStatus.ACTIVE },
        }),
        update: vi.fn(),
      },
    } as unknown as PrismaService;

    const guard = new KioskGuard(prisma);
    const { ctx } = createContext({ 'x-kiosk-token': 'revoked-token' });

    await expect(guard.canActivate(ctx)).rejects.toThrow(UnauthorizedException);
  });
});
