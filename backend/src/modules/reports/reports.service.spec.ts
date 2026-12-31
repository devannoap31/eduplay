import { describe, it, expect, vi } from 'vitest';
import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { RoleType } from '@prisma/client';
import { PrismaService } from '../../database/prisma.service.js';
import { resolveReportDateRange } from './report-period.util.js';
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

  it('resolves latest_day, single date, and range date bounds in WIB', () => {
    const latest = resolveReportDateRange({
      period: 'latest_day',
      latestActivityDate: new Date('2026-12-30T14:00:00.000Z'), // 21:00 WIB on 2026-12-30
    });
    expect(latest.empty).toBe(false);
    expect(latest.startDate).toBe('2026-12-30');
    expect(latest.endDate).toBe('2026-12-30');

    const emptyLatest = resolveReportDateRange({
      period: 'latest_day',
      latestActivityDate: null,
    });
    expect(emptyLatest.empty).toBe(true);

    const swappedRange = resolveReportDateRange({
      startDate: '2026-12-28',
      endDate: '2026-12-20',
    });
    expect(swappedRange.startDate).toBe('2026-12-20');
    expect(swappedRange.endDate).toBe('2026-12-28');
  });

  it('blocks teacher from viewing report of student outside their class', async () => {
    const prismaMock = {
      teacher: {
        findUnique: vi.fn().mockResolvedValue({
          classes: [{ id: 'class-a' }],
          teacherClasses: [],
        }),
      },
      student: {
        findFirst: vi.fn().mockResolvedValue({
          id: 'stu-b',
          schoolId: 'school-1',
          classId: 'class-b',
        }),
      },
    } as unknown as PrismaService;

    const service = new ReportsService(prismaMock);

    await expect(
      service.getStudentReport('stu-b', {
        id: 'teacher-1',
        roles: [RoleType.TEACHER],
        schoolId: 'school-1',
      }),
    ).rejects.toThrow(ForbiddenException);
  });
});
