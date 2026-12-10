import { describe, it, expect, vi, beforeEach } from 'vitest';
import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { hashToken } from '../../common/utils/crypto.util.js';
import { PrismaService } from '../../database/prisma.service.js';
import { AuthService } from '../auth/auth.service.js';
import { ParentsService } from './parents.service.js';

describe('ParentsService', () => {
  let service: ParentsService;
  let prismaMock: {
    parent: { findUnique: ReturnType<typeof vi.fn> };
    parentLinkingCode: { findUnique: ReturnType<typeof vi.fn>; update: ReturnType<typeof vi.fn> };
    parentStudent: { findUnique: ReturnType<typeof vi.fn>; create: ReturnType<typeof vi.fn> };
    $transaction: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    prismaMock = {
      parent: { findUnique: vi.fn().mockResolvedValue({ id: 'parent-1', userId: 'user-p1' }) },
      parentLinkingCode: {
        findUnique: vi.fn(),
        update: vi.fn().mockResolvedValue({}),
      },
      parentStudent: {
        findUnique: vi.fn().mockResolvedValue(null),
        create: vi.fn().mockResolvedValue({}),
      },
      $transaction: vi.fn().mockImplementation(async (ops: Promise<unknown>[]) => Promise.all(ops)),
    };

    service = new ParentsService(
      prismaMock as unknown as PrismaService,
      {} as AuthService,
    );
  });

  it('links child when linking code is valid and unused', async () => {
    prismaMock.parentLinkingCode.findUnique.mockResolvedValue({
      id: 'plc-1',
      studentId: 'stu-1',
      codeHash: hashToken('ABCD1234'),
      usedAt: null,
      revokedAt: null,
      expiresAt: new Date(Date.now() + 60_000),
      student: {
        id: 'stu-1',
        fullName: 'Aisyah Putri',
        nickname: 'Aisyah',
        school: { id: 'school-1', name: 'TK Al Kautsar' },
        class: { id: 'c1', name: 'TK B Melati', level: 'TK B' },
      },
    });

    const result = await service.linkChild('user-p1', { code: 'abcd1234' });
    expect(result.linked).toBe(true);
    expect(result.student.id).toBe('stu-1');
  });

  it('rejects expired linking codes', async () => {
    prismaMock.parentLinkingCode.findUnique.mockResolvedValue({
      id: 'plc-1',
      studentId: 'stu-1',
      usedAt: null,
      revokedAt: null,
      expiresAt: new Date(Date.now() - 1_000),
      student: {},
    });

    await expect(
      service.linkChild('user-p1', { code: 'EXPIRED1' }),
    ).rejects.toThrow(BadRequestException);
  });

  it('blocks parent from viewing progress of an unlinked child', async () => {
    prismaMock.parentStudent.findUnique.mockResolvedValue(null);

    await expect(
      service.getChildProgress('user-p1', 'other-student-id'),
    ).rejects.toThrow(ForbiddenException);
  });
});
