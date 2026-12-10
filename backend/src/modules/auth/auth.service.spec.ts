import { describe, it, expect, vi, beforeEach } from 'vitest';
import { UnauthorizedException } from '@nestjs/common';
import { ActiveStatus, RoleType } from '@prisma/client';
import { hashPassword, hashToken } from '../../common/utils/crypto.util.js';
import { PrismaService } from '../../database/prisma.service.js';
import { AuthService } from './auth.service.js';

describe('AuthService', () => {
  let service: AuthService;
  let prismaMock: {
    user: { findFirst: ReturnType<typeof vi.fn>; findUnique: ReturnType<typeof vi.fn> };
    school: { findFirst: ReturnType<typeof vi.fn> };
    studentAccessCode: { findUnique: ReturnType<typeof vi.fn>; update: ReturnType<typeof vi.fn> };
    refreshToken: {
      create: ReturnType<typeof vi.fn>;
      findUnique: ReturnType<typeof vi.fn>;
      update: ReturnType<typeof vi.fn>;
      updateMany: ReturnType<typeof vi.fn>;
    };
  };
  let jwtMock: { signAsync: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    prismaMock = {
      user: {
        findFirst: vi.fn(),
        findUnique: vi.fn(),
      },
      school: {
        findFirst: vi.fn(),
      },
      studentAccessCode: {
        findUnique: vi.fn(),
        update: vi.fn().mockResolvedValue({}),
      },
      refreshToken: {
        create: vi.fn().mockResolvedValue({ id: 'rt-1' }),
        findUnique: vi.fn(),
        update: vi.fn().mockResolvedValue({}),
        updateMany: vi.fn().mockResolvedValue({ count: 1 }),
      },
    };
    jwtMock = {
      signAsync: vi.fn().mockResolvedValue('signed-jwt-token'),
    };

    service = new AuthService(
      prismaMock as unknown as PrismaService,
      jwtMock as never,
    );
  });

  it('issues accessToken and refreshToken on valid credentials', async () => {
    prismaMock.user.findFirst.mockResolvedValue({
      id: 'user-1',
      email: 'guru@tirtanusa.local',
      fullName: 'Ibu Guru',
      passwordHash: hashPassword('Secret123!'),
      status: ActiveStatus.ACTIVE,
      userRoles: [{ role: { name: RoleType.TEACHER } }],
      memberships: [{ schoolId: 'school-1' }],
    });

    const result = await service.login({
      identifier: 'guru@tirtanusa.local',
      password: 'Secret123!',
    });

    expect(result.accessToken).toBe('signed-jwt-token');
    expect(result.refreshToken).toBeTruthy();
    expect(result.user.roles).toEqual([RoleType.TEACHER]);
    expect(result.user.schoolId).toBe('school-1');
    expect(prismaMock.refreshToken.create).toHaveBeenCalledTimes(1);
  });

  it('rejects invalid password with UnauthorizedException', async () => {
    prismaMock.user.findFirst.mockResolvedValue({
      id: 'user-1',
      email: 'guru@tirtanusa.local',
      fullName: 'Ibu Guru',
      passwordHash: hashPassword('Secret123!'),
      status: ActiveStatus.ACTIVE,
      userRoles: [],
      memberships: [],
    });

    await expect(
      service.login({ identifier: 'guru@tirtanusa.local', password: 'WrongPassword' }),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('rejects inactive user account', async () => {
    prismaMock.user.findFirst.mockResolvedValue({
      id: 'user-1',
      email: 'guru@tirtanusa.local',
      fullName: 'Ibu Guru',
      passwordHash: hashPassword('Secret123!'),
      status: ActiveStatus.INACTIVE,
      userRoles: [],
      memberships: [],
    });

    await expect(
      service.login({ identifier: 'guru@tirtanusa.local', password: 'Secret123!' }),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('rotates refresh token when valid', async () => {
    const rawToken = 'valid-raw-token';
    prismaMock.refreshToken.findUnique.mockResolvedValue({
      id: 'rt-1',
      tokenHash: hashToken(rawToken),
      revokedAt: null,
      expiresAt: new Date(Date.now() + 60_000),
      user: {
        id: 'user-1',
        email: 'root@tirtanusa.local',
        fullName: 'Root',
        status: ActiveStatus.ACTIVE,
        userRoles: [{ role: { name: RoleType.ROOT } }],
        memberships: [],
      },
    });

    const result = await service.refresh(rawToken);
    expect(prismaMock.refreshToken.update).toHaveBeenCalledTimes(1);
    expect(result.accessToken).toBe('signed-jwt-token');
    expect(result.refreshToken).not.toBe(rawToken);
  });

  it('revokes refresh token on logout', async () => {
    const result = await service.logout('some-token');
    expect(prismaMock.refreshToken.updateMany).toHaveBeenCalledTimes(1);
    expect(result).toEqual({ loggedOut: true });
  });

  it('issues STUDENT JWT on valid student quick access code', async () => {
    prismaMock.school.findFirst.mockResolvedValue({
      id: 'school-1',
      name: 'SD Negeri 1',
      status: ActiveStatus.ACTIVE,
    });
    prismaMock.studentAccessCode.findUnique.mockResolvedValue({
      id: 'sac-1',
      status: ActiveStatus.ACTIVE,
      expiresAt: new Date(Date.now() + 60_000),
      student: {
        id: 'stu-1',
        userId: null,
        schoolId: 'school-1',
        fullName: 'Bima Saputra',
        nickname: 'Bima',
        status: ActiveStatus.ACTIVE,
        class: { id: 'c1', name: 'Kelas 4A', level: '4' },
      },
    });

    const result = await service.studentQuickAccessLogin({
      schoolCode: 'SDN-01',
      code: 'ABCD1234',
    });

    expect(result.accessToken).toBe('signed-jwt-token');
    expect(result.student.id).toBe('stu-1');
    expect(prismaMock.studentAccessCode.update).toHaveBeenCalledTimes(1);
  });

  it('rejects invalid student quick access code', async () => {
    prismaMock.school.findFirst.mockResolvedValue({
      id: 'school-1',
      name: 'SD Negeri 1',
      status: ActiveStatus.ACTIVE,
    });
    prismaMock.studentAccessCode.findUnique.mockResolvedValue(null);

    await expect(
      service.studentQuickAccessLogin({ schoolCode: 'SDN-01', code: 'WRONG' }),
    ).rejects.toThrow(UnauthorizedException);
  });
});
