import { Injectable, NotFoundException } from '@nestjs/common';
import { CurrentUserData } from '../../common/decorators/current-user.decorator.js';
import { buildSchoolWhereFilter } from '../../common/utils/tenant.util.js';
import { PrismaService } from '../../database/prisma.service.js';

@Injectable()
export class ProgressService {
  constructor(private readonly prisma: PrismaService) {}

  async getStudentProgress(studentId: string, user: CurrentUserData) {
    const student = await this.prisma.student.findFirst({
      where: {
        id: studentId,
        ...buildSchoolWhereFilter(user),
      },
      include: {
        class: { select: { id: true, name: true, level: true } },
      },
    });

    if (!student) {
      throw new NotFoundException('Siswa tidak ditemukan');
    }

    const [gameScores, learningProgress] = await Promise.all([
      this.prisma.gameScore.findMany({
        where: { studentId },
        include: {
          session: {
            select: {
              id: true,
              mode: true,
              startedAt: true,
              endedAt: true,
              game: { select: { slug: true, title: true, category: true } },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        take: 50,
      }),
      this.prisma.learningProgress.findMany({
        where: { studentId },
        include: {
          material: { select: { id: true, title: true, type: true } },
        },
        orderBy: { lastStudied: 'desc' },
      }),
    ]);

    return {
      student: {
        id: student.id,
        fullName: student.fullName,
        nickname: student.nickname,
        class: student.class,
      },
      gameScores,
      learningProgress,
    };
  }
}
