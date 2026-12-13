import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ActiveStatus, RoleType } from '@prisma/client';
import { PrismaService } from '../../database/prisma.service.js';
import { EvaluationsService } from './evaluations.service.js';

describe('EvaluationsService', () => {
  let service: EvaluationsService;
  let prismaMock: {
    quiz: { findFirst: ReturnType<typeof vi.fn> };
    student: { findFirst: ReturnType<typeof vi.fn> };
    quizAttempt: { create: ReturnType<typeof vi.fn> };
  };

  beforeEach(() => {
    prismaMock = {
      quiz: {
        findFirst: vi.fn().mockResolvedValue({
          id: 'quiz-1',
          schoolId: 'school-1',
          status: ActiveStatus.ACTIVE,
          questions: [
            { id: 'q1', prompt: '1+1?', options: ['1', '2'], correctIndex: 1 },
            { id: 'q2', prompt: '2+2?', options: ['4', '5'], correctIndex: 0 },
          ],
        }),
      },
      student: {
        findFirst: vi.fn().mockResolvedValue({ id: 'stu-1', schoolId: 'school-1' }),
      },
      quizAttempt: {
        create: vi.fn().mockImplementation(async ({ data }) => ({ id: 'att-1', ...data })),
      },
    };

    service = new EvaluationsService(prismaMock as unknown as PrismaService);
  });

  it('auto-grades quiz attempt and calculates percentage score', async () => {
    const attempt = await service.submitAttempt(
      'quiz-1',
      { answers: [1, 1] },
      { id: 'stu-1', roles: [RoleType.STUDENT], schoolId: 'school-1' },
    );

    expect(attempt.correctCount).toBe(1);
    expect(attempt.totalQuestions).toBe(2);
    expect(attempt.score).toBe(50);
  });
});
