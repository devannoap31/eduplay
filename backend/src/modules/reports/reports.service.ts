import { Injectable, NotFoundException } from '@nestjs/common';
import { ActiveStatus } from '@prisma/client';
import { CurrentUserData } from '../../common/decorators/current-user.decorator.js';
import { buildSchoolWhereFilter } from '../../common/utils/tenant.util.js';
import { PrismaService } from '../../database/prisma.service.js';
import { CreateObservationDto } from './dto/reports.dto.js';

@Injectable()
export class ReportsService {
  constructor(private readonly prisma: PrismaService) {}

  async getSummary(user: CurrentUserData) {
    const schoolFilter = buildSchoolWhereFilter(user);

    const [
      activeStudents,
      totalSessions,
      totalQuizzes,
      quizAgg,
      gameAgg,
    ] = await Promise.all([
      this.prisma.student.count({
        where: { ...schoolFilter, status: ActiveStatus.ACTIVE },
      }),
      this.prisma.gameSession.count({
        where: schoolFilter,
      }),
      this.prisma.quiz.count({
        where: { ...schoolFilter, status: ActiveStatus.ACTIVE },
      }),
      this.prisma.quizAttempt.aggregate({
        where: { quiz: schoolFilter },
        _avg: { score: true },
        _count: { id: true },
      }),
      this.prisma.gameScore.aggregate({
        where: { session: schoolFilter },
        _avg: { score: true },
        _count: { id: true },
      }),
    ]);

    return {
      activeStudents,
      totalGameSessions: totalSessions,
      totalGameScores: gameAgg._count.id,
      averageGameScore: Math.round(gameAgg._avg.score ?? 0),
      totalQuizzes,
      totalQuizAttempts: quizAgg._count.id,
      averageQuizScore: Math.round(quizAgg._avg.score ?? 0),
    };
  }

  async listObservations(studentId: string, user: CurrentUserData) {
    const student = await this.prisma.student.findFirst({
      where: { id: studentId, ...buildSchoolWhereFilter(user) },
    });

    if (!student) {
      throw new NotFoundException('Siswa tidak ditemukan');
    }

    return this.prisma.studentObservation.findMany({
      where: { studentId, schoolId: student.schoolId },
      include: {
        teacher: {
          include: { user: { select: { id: true, fullName: true } } },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async createObservation(
    studentId: string,
    dto: CreateObservationDto,
    user: CurrentUserData,
  ) {
    const student = await this.prisma.student.findFirst({
      where: { id: studentId, ...buildSchoolWhereFilter(user) },
    });

    if (!student) {
      throw new NotFoundException('Siswa tidak ditemukan');
    }

    const teacher = await this.prisma.teacher.findUnique({
      where: { userId: user.id },
      select: { id: true },
    });

    return this.prisma.studentObservation.create({
      data: {
        schoolId: student.schoolId,
        studentId: student.id,
        teacherId: teacher?.id,
        category: dto.category?.trim() || 'Umum',
        note: dto.note.trim(),
        isShared: dto.isShared ?? true,
      },
    });
  }
}
