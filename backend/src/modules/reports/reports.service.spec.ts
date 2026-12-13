import { describe, it, expect, vi } from 'vitest';
import { NotFoundException } from '@nestjs/common';
import { RoleType } from '@prisma/client';
import { PrismaService } from '../../database/prisma.service.js';
import { ReportsService } from './reports.service.js';

describe('ReportsService', () => {
  it('blocks creating observation for a student in another school', async () => {
    const prismaMock = {
      student: {
        findFirst: vi.fn().mockResolvedValue(null),
      },
    } as unknown as PrismaService;

    const service = new ReportsService(prismaMock);

    await expect(
      service.createObservation(
        'other-student',
        { note: 'Bagus' },
        { id: 'teacher-1', roles: [RoleType.TEACHER], schoolId: 'school-a' },
      ),
    ).rejects.toThrow(NotFoundException);
  });
});
