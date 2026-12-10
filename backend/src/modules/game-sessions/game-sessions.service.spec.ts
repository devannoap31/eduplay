import { describe, it, expect, vi, beforeEach } from 'vitest';
import { GameMode, SessionStatus } from '@prisma/client';
import { PrismaService } from '../../database/prisma.service.js';
import { GameSessionsService } from './game-sessions.service.js';

describe('GameSessionsService', () => {
  let service: GameSessionsService;
  let prismaMock: Record<string, unknown>;

  beforeEach(() => {
    const tx = {
      gameSession: {
        create: vi.fn().mockResolvedValue({ id: 'sess-1' }),
        findUniqueOrThrow: vi.fn().mockResolvedValue({
          id: 'sess-1',
          mode: GameMode.TEAM_BATTLE,
          status: SessionStatus.IN_PROGRESS,
          teams: [{ id: 'team-1', name: 'Tim Biru' }],
          participants: [{ id: 'part-1', studentId: 'stu-1', turnOrder: 1 }],
        }),
      },
      team: {
        create: vi.fn().mockResolvedValue({ id: 'team-1', name: 'Tim Biru' }),
        update: vi.fn().mockResolvedValue({}),
      },
      student: {
        findMany: vi.fn().mockResolvedValue([{ id: 'stu-1' }]),
      },
      gameParticipant: {
        create: vi.fn().mockResolvedValue({ id: 'part-1' }),
        findUnique: vi.fn().mockResolvedValue({ id: 'part-1', teamId: 'team-1' }),
        update: vi.fn().mockResolvedValue({}),
      },
      gameScore: {
        create: vi.fn().mockImplementation(async ({ data }) => ({ id: 'score-1', ...data })),
      },
    };

    prismaMock = {
      game: { findUnique: vi.fn().mockResolvedValue({ id: 'game-1', slug: 'number-rush' }) },
      class: { findFirst: vi.fn().mockResolvedValue({ id: 'class-1', schoolId: 'school-1' }) },
      gameSession: {
        findFirst: vi.fn().mockResolvedValue({ id: 'sess-1', schoolId: 'school-1' }),
        update: vi.fn().mockResolvedValue({ id: 'sess-1', status: SessionStatus.COMPLETED }),
      },
      $transaction: vi.fn().mockImplementation(async (cb: (client: typeof tx) => unknown) => cb(tx)),
    };

    service = new GameSessionsService(prismaMock as unknown as PrismaService);
  });

  it('creates a game session with teams and participants', async () => {
    const result = await service.createSession('school-1', {
      gameSlug: 'number-rush',
      classId: 'class-1',
      mode: GameMode.TEAM_BATTLE,
      studentIds: ['stu-1'],
      teams: [{ name: 'Tim Biru' }],
    });

    expect(result.id).toBe('sess-1');
    expect(result.teams).toHaveLength(1);
    expect(result.participants).toHaveLength(1);
  });

  it('records student score and completes session', async () => {
    const score = await service.recordScore('sess-1', 'school-1', {
      studentId: 'stu-1',
      score: 90,
      accuracy: 95,
      durationSec: 60,
    });
    expect(score.score).toBe(90);

    const completed = await service.completeSession('sess-1', 'school-1');
    expect(completed.status).toBe(SessionStatus.COMPLETED);
  });
});
