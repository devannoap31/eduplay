import { describe, it, expect, vi } from 'vitest';
import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RoleType } from '@prisma/client';
import { PrismaService } from '../../database/prisma.service.js';
import { ModuleGuard } from './module.guard.js';

function createContext(request: Record<string, unknown>): ExecutionContext {
  return {
    getHandler: () => ({}),
    getClass: () => ({}),
    switchToHttp: () => ({
      getRequest: () => request,
    }),
  } as unknown as ExecutionContext;
}

describe('ModuleGuard', () => {
  it('allows access when module is enabled for school', async () => {
    const reflector = {
      getAllAndOverride: vi.fn().mockReturnValue('M07'),
    } as unknown as Reflector;
    const prisma = {
      schoolModule: {
        findUnique: vi.fn().mockResolvedValue({ isEnabled: true }),
      },
    } as unknown as PrismaService;

    const guard = new ModuleGuard(reflector, prisma);
    const allowed = await guard.canActivate(
      createContext({ user: { id: 'u1', roles: [RoleType.TEACHER], schoolId: 'school-a' } }),
    );
    expect(allowed).toBe(true);
  });

  it('blocks access when module is disabled for school', async () => {
    const reflector = {
      getAllAndOverride: vi.fn().mockReturnValue('M07'),
    } as unknown as Reflector;
    const prisma = {
      schoolModule: {
        findUnique: vi.fn().mockResolvedValue({ isEnabled: false }),
      },
    } as unknown as PrismaService;

    const guard = new ModuleGuard(reflector, prisma);
    await expect(
      guard.canActivate(
        createContext({ user: { id: 'u1', roles: [RoleType.TEACHER], schoolId: 'school-a' } }),
      ),
    ).rejects.toThrow(ForbiddenException);
  });
});
