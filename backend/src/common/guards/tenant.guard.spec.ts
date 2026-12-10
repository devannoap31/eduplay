import { describe, it, expect } from 'vitest';
import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { RoleType } from '@prisma/client';
import { TenantGuard } from './tenant.guard.js';

function mockContext(request: Record<string, unknown>): ExecutionContext {
  return {
    switchToHttp: () => ({
      getRequest: () => request,
    }),
  } as unknown as ExecutionContext;
}

describe('TenantGuard', () => {
  const guard = new TenantGuard();

  it('allows ROOT to access any schoolId', () => {
    const ctx = mockContext({
      user: { id: 'u1', roles: [RoleType.ROOT] },
      params: { schoolId: 'school-other' },
    });
    expect(guard.canActivate(ctx)).toBe(true);
  });

  it('allows non-ROOT user to access own schoolId', () => {
    const ctx = mockContext({
      user: { id: 'u2', roles: [RoleType.SCHOOL_ADMIN], schoolId: 'school-a' },
      params: { schoolId: 'school-a' },
    });
    expect(guard.canActivate(ctx)).toBe(true);
  });

  it('blocks non-ROOT user from accessing another schoolId', () => {
    const ctx = mockContext({
      user: { id: 'u2', roles: [RoleType.TEACHER], schoolId: 'school-a' },
      params: { schoolId: 'school-b' },
    });
    expect(() => guard.canActivate(ctx)).toThrow(ForbiddenException);
  });
});
