import { Injectable, NotFoundException } from '@nestjs/common';
import { ActiveStatus, Prisma, RoleType } from '@prisma/client';
import { CurrentUserData } from '../../common/decorators/current-user.decorator.js';
import { buildSchoolWhereFilter } from '../../common/utils/tenant.util.js';
import { PrismaService } from '../../database/prisma.service.js';
import { CreateObservationDto } from './dto/reports.dto.js';

@Injectable()
export class ReportsService {
  constructor(private readonly prisma: PrismaService) {}

  private async getTeacherClassIds(user: CurrentUserData): Promise<string[] | null> {
    const isTeacherOnly =
      Boolean(user.roles?.includes(RoleType.TEACHER)) &&
      !user.roles?.includes(RoleType.ROOT) &&
      !user.roles?.includes(RoleType.SCHOOL_ADMIN);

    if (!isTeacherOnly) return null;

    const teacherProfile = await this.prisma.teacher.findUnique({
      where: { userId: user.id },
      include: {
        classes: {
          where: { status: ActiveStatus.ACTIVE },
          select: { id: true },
        },
        teacherClasses: {
          select: { class: { select: { id: true, status: true } } },
        },
      },
    });
    if (!teacherProfile) return [];

    const ids = new Set<string>(teacherProfile.classes.map((c) => c.id));
    for (const tc of teacherProfile.teacherClasses) {
      if (tc.class.status === ActiveStatus.ACTIVE) {
        ids.add(tc.class.id);
      }
    }
    return Array.from(ids);
  }

  async getSummary(user: CurrentUserData) {
    const schoolFilter = buildSchoolWhereFilter(user);

    const [
      activeStudents,
      totalSessions,
      totalQuizzes,
      quizAgg,
      gameAgg,
      allGames,
      sessionGroups,
      scoreGroups,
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
      this.prisma.game.findMany({
        select: { id: true, slug: true, title: true, category: true },
        orderBy: { title: 'asc' },
      }),
      this.prisma.gameSession.groupBy({
        by: ['gameId'],
        where: schoolFilter,
        _count: { id: true },
      }),
      this.prisma.gameScore.findMany({
        where: { session: schoolFilter },
        select: {
          score: true,
          session: { select: { gameId: true } },
        },
      }),
    ]);

    const sessionsByGameId = new Map<string, number>();
    for (const row of sessionGroups) {
      sessionsByGameId.set(row.gameId, row._count.id);
    }

    const scoreTotalsByGameId = new Map<string, { sum: number; count: number }>();
    for (const row of scoreGroups) {
      const current = scoreTotalsByGameId.get(row.session.gameId) ?? { sum: 0, count: 0 };
      current.sum += row.score;
      current.count += 1;
      scoreTotalsByGameId.set(row.session.gameId, current);
    }

    const gameBreakdown = allGames
      .map((game) => {
        const sessionsCount = sessionsByGameId.get(game.id) ?? 0;
        const scoreStat = scoreTotalsByGameId.get(game.id);
        const scoresCount = scoreStat?.count ?? 0;
        return {
          gameId: game.id,
          slug: game.slug,
          title: game.title,
          category: game.category,
          sessionsCount,
          scoresCount,
          averageScore: scoresCount > 0 ? Math.round((scoreStat?.sum ?? 0) / scoresCount) : 0,
        };
      })
      .filter((item) => item.sessionsCount > 0 || item.scoresCount > 0);

    return {
      activeStudents,
      totalGameSessions: totalSessions,
      totalGameScores: gameAgg._count.id,
      averageGameScore: Math.round(gameAgg._avg.score ?? 0),
      totalQuizzes,
      totalQuizAttempts: quizAgg._count.id,
      averageQuizScore: Math.round(quizAgg._avg.score ?? 0),
      gameBreakdown,
    };
  }

  async getGameScores(
    user: CurrentUserData,
    filters: { gameSlug?: string; studentId?: string; limit?: number },
  ) {
    const schoolFilter = buildSchoolWhereFilter(user);
    const teacherClassIds = await this.getTeacherClassIds(user);

    const where: Prisma.GameScoreWhereInput = {
      session: {
        ...schoolFilter,
        ...(filters.gameSlug ? { game: { slug: filters.gameSlug } } : {}),
      },
      ...(filters.studentId ? { studentId: filters.studentId } : {}),
      ...(teacherClassIds !== null
        ? {
            student: {
              classId: { in: teacherClassIds.length > 0 ? teacherClassIds : ['__none__'] },
            },
          }
        : {}),
    };

    return this.prisma.gameScore.findMany({
      where,
      include: {
        student: {
          select: {
            id: true,
            fullName: true,
            nickname: true,
            studentNumber: true,
            class: { select: { id: true, name: true, level: true } },
          },
        },
        session: {
          select: {
            id: true,
            mode: true,
            status: true,
            startedAt: true,
            endedAt: true,
            game: { select: { slug: true, title: true, category: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: filters.limit ?? 50,
    });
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
