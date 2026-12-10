import { describe, it, expect, vi } from 'vitest';
import { ForbiddenException } from '@nestjs/common';
import { RoleType } from '@prisma/client';
import { PrismaService } from '../../database/prisma.service.js';
import { LearningMaterialsService } from './learning-materials.service.js';

describe('LearningMaterialsService', () => {
  it('blocks creating material for a subject in another school', async () => {
    const prismaMock = {
      subject: {
        findUnique: vi.fn().mockResolvedValue({ id: 'subj-1', schoolId: 'school-b' }),
      },
    } as unknown as PrismaService;

    const service = new LearningMaterialsService(prismaMock);

    await expect(
      service.create(
        { subjectId: 'subj-1', title: 'Mengenal Angka' },
        { id: 'u1', roles: [RoleType.TEACHER], schoolId: 'school-a' },
      ),
    ).rejects.toThrow(ForbiddenException);
  });
});
