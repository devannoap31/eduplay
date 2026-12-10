import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ActiveStatus, RoleType } from '@prisma/client';
import { PrismaService } from '../../database/prisma.service.js';
import { StudentsService } from './students.service.js';

describe('StudentsService', () => {
  let service: StudentsService;
  let prismaMock: {
    class: { findFirst: ReturnType<typeof vi.fn> };
    student: { create: ReturnType<typeof vi.fn>; findFirst: ReturnType<typeof vi.fn> };
    parentLinkingCode: {
      create: ReturnType<typeof vi.fn>;
      findFirst: ReturnType<typeof vi.fn>;
      update: ReturnType<typeof vi.fn>;
    };
  };

  const teacherUser = {
    id: 'teacher-1',
    roles: [RoleType.TEACHER],
    schoolId: 'school-1',
  };

  beforeEach(() => {
    prismaMock = {
      class: { findFirst: vi.fn().mockResolvedValue({ id: 'class-1', schoolId: 'school-1' }) },
      student: {
        create: vi.fn().mockImplementation(async ({ data }) => ({ id: 'stu-1', ...data })),
        findFirst: vi.fn().mockResolvedValue({ id: 'stu-1', schoolId: 'school-1' }),
      },
      parentLinkingCode: {
        create: vi.fn().mockImplementation(async ({ data }) => ({ id: 'plc-1', ...data })),
        findFirst: vi.fn().mockResolvedValue({ id: 'plc-1', studentId: 'stu-1', revokedAt: null }),
        update: vi.fn().mockResolvedValue({ id: 'plc-1', revokedAt: new Date() }),
      },
    };

    service = new StudentsService(prismaMock as unknown as PrismaService);
  });

  it('creates a TK student without a user account', async () => {
    const result = await service.create(
      { fullName: 'Aisyah Putri', classId: 'class-1', studentNumber: '02' },
      teacherUser,
    );

    expect(result.schoolId).toBe('school-1');
    expect(result.nickname).toBe('Aisyah');
    expect(result.status).toBe(ActiveStatus.ACTIVE);
  });

  it('creates and revokes a parent linking code', async () => {
    const created = await service.createParentLinkingCode('stu-1', teacherUser, 7);
    expect(created.code).toHaveLength(8);
    expect(created.code).toBe(created.code.toUpperCase());

    const revoked = await service.revokeParentLinkingCode('stu-1', 'plc-1', teacherUser);
    expect(revoked).toEqual({ revoked: true });
    expect(prismaMock.parentLinkingCode.update).toHaveBeenCalledTimes(1);
  });
});
