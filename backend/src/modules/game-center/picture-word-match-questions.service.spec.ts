import { describe, expect, it, vi } from 'vitest';
import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { ActiveStatus, RoleType } from '@prisma/client';
import { PrismaService } from '../../database/prisma.service.js';
import { PictureWordMatchQuestionsService } from './picture-word-match-questions.service.js';

describe('PictureWordMatchQuestionsService', () => {
  const teacherA = {
    id: 'user-teacher-a',
    roles: [RoleType.TEACHER],
    schoolId: 'school-1',
  };

  const schoolAdmin1 = {
    id: 'user-admin-1',
    roles: [RoleType.SCHOOL_ADMIN],
    schoolId: 'school-1',
  };

  it('forces ownerUserId and schoolId to the logged-in teacher on create and blocks spoofing', async () => {
    const createMock = vi.fn().mockResolvedValue({
      id: 'q-1',
      schoolId: 'school-1',
      ownerUserId: teacherA.id,
      category: 'pets',
      word: 'Rabbit',
      translation: 'Kelinci',
      imageUrl: '/uploads/rabbit.webp',
      sortOrder: 1,
      status: ActiveStatus.ACTIVE,
    });
    const prismaMock = {
      school: { findFirst: vi.fn().mockResolvedValue({ id: 'school-1' }) },
      pictureWordMatchQuestion: { create: createMock },
    } as unknown as PrismaService;

    const service = new PictureWordMatchQuestionsService(prismaMock);

    await expect(
      service.create(
        {
          category: 'pets',
          word: 'Rabbit',
          translation: 'Kelinci',
          imageUrl: '/uploads/rabbit.webp',
          ownerUserId: 'user-teacher-b',
        },
        teacherA,
      ),
    ).rejects.toThrow(ForbiddenException);

    const created = await service.create(
      {
        category: 'pets',
        word: ' Rabbit ',
        translation: ' Kelinci ',
        imageUrl: '/uploads/rabbit.webp',
        sortOrder: 1,
      },
      teacherA,
    );

    expect(createMock).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          schoolId: 'school-1',
          ownerUserId: teacherA.id,
          word: 'Rabbit',
          translation: 'Kelinci',
        }),
      }),
    );
    expect(created.ownerUserId).toBe(teacherA.id);
  });

  it('restricts teacher listForEditor strictly to own questions and blocks querying other owners', async () => {
    const findManyMock = vi.fn().mockResolvedValue([]);
    const prismaMock = {
      pictureWordMatchQuestion: { findMany: findManyMock },
    } as unknown as PrismaService;

    const service = new PictureWordMatchQuestionsService(prismaMock);

    await expect(
      service.listForEditor(teacherA, { ownerUserId: 'user-teacher-b' }),
    ).rejects.toThrow(ForbiddenException);

    await service.listForEditor(teacherA, { category: 'pets' });
    expect(findManyMock).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          schoolId: 'school-1',
          ownerUserId: teacherA.id,
          category: 'pets',
        }),
      }),
    );
  });

  it('blocks a teacher from updating or deleting another teacher question or cross-school question', async () => {
    const prismaMock = {
      pictureWordMatchQuestion: {
        findUnique: vi
          .fn()
          .mockResolvedValueOnce({
            id: 'q-other-teacher',
            schoolId: 'school-1',
            ownerUserId: 'user-teacher-b',
          })
          .mockResolvedValueOnce({
            id: 'q-other-school',
            schoolId: 'school-2',
            ownerUserId: 'user-teacher-c',
          })
          .mockResolvedValueOnce({
            id: 'q-other-school-admin',
            schoolId: 'school-2',
            ownerUserId: 'user-teacher-c',
          }),
        update: vi.fn(),
        delete: vi.fn(),
      },
    } as unknown as PrismaService;

    const service = new PictureWordMatchQuestionsService(prismaMock);

    await expect(
      service.update('q-other-teacher', { word: 'Fox' }, teacherA),
    ).rejects.toThrow(ForbiddenException);

    await expect(service.remove('q-other-school', teacherA)).rejects.toThrow(
      NotFoundException,
    );

    await expect(
      service.update('q-other-school-admin', { word: 'Fox' }, schoolAdmin1),
    ).rejects.toThrow(NotFoundException);
  });

  it('filters kiosk question fetch strictly by kiosk schoolId, ownerUserId, and ACTIVE status', async () => {
    const findManyMock = vi.fn().mockResolvedValue([
      {
        id: 'q-1',
        category: 'sea',
        word: 'Whale',
        translation: 'Paus',
        imageUrl: '/uploads/whale.webp',
        sortOrder: 0,
      },
    ]);
    const prismaMock = {
      pictureWordMatchQuestion: { findMany: findManyMock },
    } as unknown as PrismaService;

    const service = new PictureWordMatchQuestionsService(prismaMock);
    const res = await service.findActiveForKiosk({
      codeId: 'code-1',
      code: 'ABC123',
      ownerUserId: teacherA.id,
      ownerName: 'Ibu Sari',
      ownerRole: RoleType.TEACHER,
      schoolId: 'school-1',
      schoolName: 'TK Al Kautsar',
      classIds: ['class-1'],
    });

    expect(findManyMock).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          schoolId: 'school-1',
          ownerUserId: teacherA.id,
          status: ActiveStatus.ACTIVE,
        },
      }),
    );
    expect(res.total).toBe(1);
    expect(res.ownerUserId).toBe(teacherA.id);
  });

  it('rejects unsafe imageUrl schemes', async () => {
    const prismaMock = {
      school: { findFirst: vi.fn().mockResolvedValue({ id: 'school-1' }) },
      pictureWordMatchQuestion: { create: vi.fn() },
    } as unknown as PrismaService;

    const service = new PictureWordMatchQuestionsService(prismaMock);

    await expect(
      service.create(
        {
          category: 'pets',
          word: 'Cat',
          translation: 'Kucing',
          imageUrl: 'javascript:alert(1)',
        },
        teacherA,
      ),
    ).rejects.toThrow(BadRequestException);
  });

  it('scopes SCHOOL_ADMIN strictly to own questions and requires ROOT assigning another ownerUserId to pick an active teacher in target schoolId', async () => {
    const userFindFirst = vi.fn().mockResolvedValueOnce(null);
    const findManyMock = vi.fn().mockResolvedValue([]);
    const createMock = vi.fn().mockResolvedValue({
      id: 'q-admin-1',
      schoolId: 'school-1',
      ownerUserId: schoolAdmin1.id,
      category: 'farm',
      word: 'Cow',
      translation: 'Sapi',
      imageUrl: '/uploads/cow.webp',
      sortOrder: 0,
      status: ActiveStatus.ACTIVE,
    });
    const prismaMock = {
      school: { findFirst: vi.fn().mockResolvedValue({ id: 'school-1' }) },
      user: { findFirst: userFindFirst },
      pictureWordMatchQuestion: {
        create: createMock,
        findMany: findManyMock,
        findUnique: vi.fn().mockResolvedValue({
          id: 'q-teacher-owned',
          schoolId: 'school-1',
          ownerUserId: teacherA.id,
        }),
      },
    } as unknown as PrismaService;

    const service = new PictureWordMatchQuestionsService(prismaMock);
    const rootUser = { id: 'user-root', roles: [RoleType.ROOT] };

    await expect(
      service.create(
        {
          category: 'farm',
          word: 'Cow',
          translation: 'Sapi',
          imageUrl: '/uploads/cow.webp',
          ownerUserId: teacherA.id,
        },
        schoolAdmin1,
      ),
    ).rejects.toThrow(ForbiddenException);

    await expect(
      service.listForEditor(schoolAdmin1, { ownerUserId: teacherA.id }),
    ).rejects.toThrow(ForbiddenException);

    await service.listForEditor(schoolAdmin1, {});
    expect(findManyMock).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          schoolId: 'school-1',
          ownerUserId: schoolAdmin1.id,
        }),
      }),
    );

    await expect(
      service.update('q-teacher-owned', { word: 'Ox' }, schoolAdmin1),
    ).rejects.toThrow(ForbiddenException);

    await service.create(
      {
        category: 'farm',
        word: 'Cow',
        translation: 'Sapi',
        imageUrl: '/uploads/cow.webp',
      },
      schoolAdmin1,
    );
    expect(createMock).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          schoolId: 'school-1',
          ownerUserId: schoolAdmin1.id,
        }),
      }),
    );

    await expect(
      service.create(
        {
          category: 'farm',
          word: 'Cow',
          translation: 'Sapi',
          imageUrl: '/uploads/cow.webp',
          schoolId: 'school-1',
          ownerUserId: 'user-teacher-school-2',
        },
        rootUser,
      ),
    ).rejects.toThrow(BadRequestException);

    expect(userFindFirst).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        where: expect.objectContaining({
          id: 'user-teacher-school-2',
          teacherProfile: { is: { schoolId: 'school-1', status: ActiveStatus.ACTIVE } },
          memberships: {
            some: {
              schoolId: 'school-1',
              roleType: RoleType.TEACHER,
              status: ActiveStatus.ACTIVE,
            },
          },
        }),
      }),
    );
  });
});
