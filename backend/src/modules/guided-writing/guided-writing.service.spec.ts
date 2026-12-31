import { describe, it, expect, vi, beforeEach } from 'vitest';
import { BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { GameMode, RoleType, SessionStatus } from '@prisma/client';
import { PrismaService } from '../../database/prisma.service.js';
import { KioskService } from '../kiosk/kiosk.service.js';
import { GuidedWritingService } from './guided-writing.service.js';

describe('GuidedWritingService', () => {
  let service: GuidedWritingService;
  let kioskServiceMock: { assertGameEnabled: ReturnType<typeof vi.fn> };
  let txMock: {
    gameSession: {
      findFirst: ReturnType<typeof vi.fn>;
      update: ReturnType<typeof vi.fn>;
      create: ReturnType<typeof vi.fn>;
    };
    gameParticipant: {
      findUnique: ReturnType<typeof vi.fn>;
      count: ReturnType<typeof vi.fn>;
      create: ReturnType<typeof vi.fn>;
      update: ReturnType<typeof vi.fn>;
    };
    gameScore: {
      create: ReturnType<typeof vi.fn>;
    };
  };
  let prismaMock: Record<string, unknown>;

  beforeEach(() => {
    kioskServiceMock = {
      assertGameEnabled: vi.fn().mockResolvedValue(undefined),
    };

    txMock = {
      gameSession: {
        findFirst: vi.fn().mockResolvedValue(null),
        update: vi.fn().mockResolvedValue({ id: 'sess-1' }),
        create: vi.fn().mockResolvedValue({ id: 'sess-1' }),
      },
      gameParticipant: {
        findUnique: vi.fn().mockResolvedValue(null),
        count: vi.fn().mockResolvedValue(0),
        create: vi.fn().mockResolvedValue({ id: 'part-1' }),
        update: vi.fn().mockResolvedValue({ id: 'part-1' }),
      },
      gameScore: {
        create: vi.fn().mockImplementation(async ({ data }) => ({
          id: 'score-1',
          createdAt: new Date('2026-12-28T10:00:00Z'),
          ...data,
        })),
      },
    };

    prismaMock = {
      game: {
        findUnique: vi
          .fn()
          .mockResolvedValue({ id: 'game-gw', slug: 'guided-writing', title: 'Belajar Menulis' }),
      },
      student: {
        findFirst: vi.fn().mockResolvedValue({
          id: 'stu-1',
          schoolId: 'school-1',
          classId: 'class-a',
          fullName: 'Aditya Pratama',
          nickname: 'Aditya',
        }),
        findMany: vi.fn().mockResolvedValue([]),
      },
      class: {
        findFirst: vi.fn().mockResolvedValue({ id: 'class-a' }),
        findMany: vi.fn().mockResolvedValue([]),
      },
      gameScore: {
        findMany: vi.fn().mockResolvedValue([]),
      },
      parent: {
        findUnique: vi.fn().mockResolvedValue(null),
      },
      parentStudent: {
        findUnique: vi.fn().mockResolvedValue(null),
      },
      teacher: {
        findUnique: vi.fn().mockResolvedValue(null),
      },
      $transaction: vi.fn().mockImplementation(async (cb: (tx: typeof txMock) => unknown) => cb(txMock)),
    };

    service = new GuidedWritingService(
      prismaMock as unknown as PrismaService,
      kioskServiceMock as unknown as KioskService,
    );
  });

  const kiosk = {
    codeId: 'code-1',
    code: 'ALKAU1',
    ownerUserId: 'admin-1',
    ownerName: 'Admin TK',
    ownerRole: 'SCHOOL_ADMIN',
    schoolId: 'school-1',
    schoolName: 'TK Al Kautsar',
    classIds: null,
  };

  it('records guided-writing hijaiyah tracing result into GameSession and GameScore', async () => {
    const res = await service.submitResult(kiosk, {
      studentId: 'stu-1',
      classId: 'class-a',
      playMode: 'individual',
      mode: 'hijaiyah',
      itemKey: 'hijaiyah-1',
      questionIndex: 1,
      totalQuestions: 1,
      completed: true,
      durationMs: 6400,
      strokeCount: 2,
      coverage: 0.975,
      finishedAt: '2026-12-28T10:00:00.000Z',
    });

    expect(kioskServiceMock.assertGameEnabled).toHaveBeenCalledWith('school-1', 'guided-writing');
    expect(txMock.gameSession.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          schoolId: 'school-1',
          classId: 'class-a',
          gameId: 'game-gw',
          mode: GameMode.INDIVIDUAL,
          status: SessionStatus.COMPLETED,
        }),
      }),
    );
    expect(res.score).toBe(98);
    expect(res.accuracy).toBe(97.5);
    expect(res.durationSec).toBe(6);
    expect(res.itemLabel).toBe('Huruf Alif');
  });

  it('rejects invalid itemKey outside range', async () => {
    await expect(
      service.submitResult(kiosk, {
        studentId: 'stu-1',
        mode: 'angka',
        itemKey: 'angka-99',
        completed: true,
        durationMs: 3000,
        strokeCount: 1,
        coverage: 0.96,
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('blocks teacher-scoped kiosk from submitting student in another class', async () => {
    await expect(
      service.submitResult(
        { ...kiosk, ownerRole: 'TEACHER', classIds: ['class-b'] },
        {
          studentId: 'stu-1',
          mode: 'angka',
          itemKey: 'angka-1',
          completed: true,
          durationMs: 2500,
          strokeCount: 1,
          coverage: 0.98,
        },
      ),
    ).rejects.toThrow(ForbiddenException);
  });

  it('aggregates unique angka and hijaiyah counts for parent progress view', async () => {
    (prismaMock.parent as { findUnique: ReturnType<typeof vi.fn> }).findUnique.mockResolvedValue({
      id: 'parent-1',
    });
    (
      prismaMock.parentStudent as { findUnique: ReturnType<typeof vi.fn> }
    ).findUnique.mockResolvedValue({
      student: {
        id: 'stu-1',
        fullName: 'Aditya Pratama',
        nickname: 'Aditya',
        studentNumber: 'TKA-01',
        class: { id: 'class-a', name: 'TK A Ceria', level: 'TK A' },
      },
    });
    (
      prismaMock.gameScore as { findMany: ReturnType<typeof vi.fn> }
    ).findMany.mockResolvedValue([
      {
        id: 'gs-1',
        score: 98,
        accuracy: 98,
        durationSec: 5,
        details: {
          mode: 'hijaiyah',
          itemKey: 'hijaiyah-1',
          itemNumber: 1,
          itemLabel: 'Huruf Alif',
          arabChar: 'ا',
          playMode: 'individual',
          strokeCount: 2,
          coverage: 0.98,
          durationMs: 5000,
        },
        createdAt: new Date('2026-12-28T10:05:00Z'),
        session: { id: 'sess-1', mode: GameMode.INDIVIDUAL },
      },
      {
        id: 'gs-2',
        score: 95,
        accuracy: 95,
        durationSec: 4,
        details: {
          mode: 'angka',
          itemKey: 'angka-3',
          itemNumber: 3,
          itemLabel: 'Angka 3 (Tsalaatsatun)',
          arabChar: 'ثلاثة',
          playMode: 'multiplayer',
          strokeCount: 3,
          coverage: 0.95,
          durationMs: 4000,
        },
        createdAt: new Date('2026-12-28T10:00:00Z'),
        session: { id: 'sess-2', mode: GameMode.COOPERATIVE },
      },
    ]);

    const progress = await service.getStudentProgress('stu-1', {
      id: 'user-parent-1',
      roles: [RoleType.PARENT],
    });

    expect(progress.summary.totalAttempts).toBe(2);
    expect(progress.summary.angkaCompletedCount).toBe(1);
    expect(progress.summary.angkaTotal).toBe(10);
    expect(progress.summary.hijaiyahCompletedCount).toBe(1);
    expect(progress.summary.hijaiyahTotal).toBe(30);
    expect(progress.completedAngkaNumbers).toEqual([3]);
    expect(progress.completedHijaiyahNumbers).toEqual([1]);
    expect(progress.recentRecords[0].itemLabel).toBe('Huruf Alif');
  });

  it('forbids parent from reading unlinked child progress', async () => {
    (prismaMock.parent as { findUnique: ReturnType<typeof vi.fn> }).findUnique.mockResolvedValue({
      id: 'parent-1',
    });

    await expect(
      service.getStudentProgress('other-stu', {
        id: 'user-parent-1',
        roles: [RoleType.PARENT],
      }),
    ).rejects.toThrow(ForbiddenException);
  });

  it('throws NotFoundException when game guided-writing is missing', async () => {
    (prismaMock.game as { findUnique: ReturnType<typeof vi.fn> }).findUnique.mockResolvedValue(null);

    await expect(
      service.submitResult(kiosk, {
        studentId: 'stu-1',
        mode: 'angka',
        itemKey: 'angka-1',
        completed: true,
        durationMs: 2500,
        strokeCount: 1,
        coverage: 0.98,
      }),
    ).rejects.toThrow(NotFoundException);
  });
});
