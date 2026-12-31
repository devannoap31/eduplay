import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { ActiveStatus, EducationStage, Prisma, RoleType } from '@prisma/client';
import { CurrentUserData } from '../../common/decorators/current-user.decorator.js';
import { buildSchoolWhereFilter, extractActiveTeacherClassIds } from '../../common/utils/tenant.util.js';
import { PrismaService } from '../../database/prisma.service.js';
import { buildGuidedWritingProgressSummary } from '../guided-writing/guided-writing.catalog.js';
import { CreateObservationDto } from './dto/reports.dto.js';
import {
  buildStudentGameBreakdown,
  getWibDateKey,
  resolveReportDateRange,
} from './report-period.util.js';

export interface ReportFilterQuery {
  period?: string;
  date?: string;
  startDate?: string;
  endDate?: string;
  gameSlug?: string;
  studentId?: string;
  limit?: number;
}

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
    return extractActiveTeacherClassIds(teacherProfile);
  }

  private async getEnabledGamesCount(user: CurrentUserData): Promise<number> {
    let stage: EducationStage = EducationStage.TK;
    if (user.schoolId && this.prisma.school?.findUnique) {
      const school = await this.prisma.school.findUnique({
        where: { id: user.schoolId },
        select: { stage: true },
      });
      if (school?.stage) {
        stage = school.stage;
      }
    }

    const totalStageGames = this.prisma.game?.count
      ? await this.prisma.game.count({
          where: { status: ActiveStatus.ACTIVE, stage },
        })
      : 0;

    if (!user.schoolId || !this.prisma.schoolGameAccess?.count) {
      return totalStageGames;
    }

    const disabledCount = await this.prisma.schoolGameAccess.count({
      where: { schoolId: user.schoolId, isEnabled: false },
    });

    return Math.max(0, totalStageGames - disabledCount);
  }

  private async findLatestActivityDate(
    baseScoreWhere: Prisma.GameScoreWhereInput,
  ): Promise<Date | null> {
    if (!this.prisma.gameScore?.findFirst) return null;
    const latest = await this.prisma.gameScore.findFirst({
      where: baseScoreWhere,
      orderBy: { createdAt: 'desc' },
      select: { createdAt: true },
    });
    return latest?.createdAt ?? null;
  }

  async getSummary(user: CurrentUserData, filters: ReportFilterQuery = {}) {
    const schoolFilter = buildSchoolWhereFilter(user);
    const teacherClassIds = await this.getTeacherClassIds(user);

    const studentScopeFilter: Prisma.StudentWhereInput = {
      ...schoolFilter,
      status: ActiveStatus.ACTIVE,
      ...(teacherClassIds !== null
        ? { classId: { in: teacherClassIds.length > 0 ? teacherClassIds : ['__none__'] } }
        : {}),
    };

    const baseScoreWhere: Prisma.GameScoreWhereInput = {
      session: schoolFilter,
      ...(teacherClassIds !== null
        ? {
            student: {
              classId: { in: teacherClassIds.length > 0 ? teacherClassIds : ['__none__'] },
            },
          }
        : {}),
    };

    const [activeStudents, enabledGamesCount, latestActivityDate, totalQuizzes, quizAgg] =
      await Promise.all([
        this.prisma.student.count({ where: studentScopeFilter }),
        this.getEnabledGamesCount(user),
        this.findLatestActivityDate(baseScoreWhere),
        this.prisma.quiz.count({
          where: { ...schoolFilter, status: ActiveStatus.ACTIVE },
        }),
        this.prisma.quizAttempt.aggregate({
          where: { quiz: schoolFilter },
          _avg: { score: true },
          _count: { id: true },
        }),
      ]);

    const resolvedRange = resolveReportDateRange({
      period: filters.period ?? 'latest_day',
      date: filters.date,
      startDate: filters.startDate,
      endDate: filters.endDate,
      latestActivityDate,
    });

    if (resolvedRange.empty) {
      return {
        activeStudents,
        enabledGamesCount,
        totalGameSessions: 0,
        totalGameScores: 0,
        averageGameScore: 0,
        totalQuizzes,
        totalQuizAttempts: quizAgg._count.id,
        averageQuizScore: Math.round(quizAgg._avg.score ?? 0),
        latestActivityDate: null,
        periodStart: null,
        periodEnd: null,
        periodLabel: resolvedRange.label,
        gameBreakdown: [],
      };
    }

    const createdAtFilter: Prisma.DateTimeFilter | undefined =
      resolvedRange.start && resolvedRange.end
        ? { gte: resolvedRange.start, lte: resolvedRange.end }
        : undefined;

    const scopedScores = await this.prisma.gameScore.findMany({
      where: {
        ...baseScoreWhere,
        ...(createdAtFilter ? { createdAt: createdAtFilter } : {}),
      },
      select: {
        score: true,
        sessionId: true,
        session: {
          select: {
            game: { select: { id: true, slug: true, title: true, category: true } },
          },
        },
      },
    });

    const uniqueSessionIds = new Set<string>();
    const breakdownMap = new Map<
      string,
      {
        gameId: string;
        slug: string;
        title: string;
        category: string;
        sessionIds: Set<string>;
        scoresCount: number;
        scoreSum: number;
      }
    >();

    let totalScoreSum = 0;
    for (const row of scopedScores) {
      uniqueSessionIds.add(row.sessionId);
      totalScoreSum += row.score;

      const game = row.session.game;
      let entry = breakdownMap.get(game.id);
      if (!entry) {
        entry = {
          gameId: game.id,
          slug: game.slug,
          title: game.title,
          category: game.category,
          sessionIds: new Set<string>(),
          scoresCount: 0,
          scoreSum: 0,
        };
        breakdownMap.set(game.id, entry);
      }
      entry.sessionIds.add(row.sessionId);
      entry.scoresCount += 1;
      entry.scoreSum += row.score;
    }

    const gameBreakdown = Array.from(breakdownMap.values())
      .map((item) => ({
        gameId: item.gameId,
        slug: item.slug,
        title: item.title,
        category: item.category,
        sessionsCount: item.sessionIds.size,
        scoresCount: item.scoresCount,
        averageScore:
          item.scoresCount > 0 ? Math.round(item.scoreSum / item.scoresCount) : 0,
      }))
      .sort((a, b) => a.title.localeCompare(b.title, 'id'));

    return {
      activeStudents,
      enabledGamesCount,
      totalGameSessions: uniqueSessionIds.size,
      totalGameScores: scopedScores.length,
      averageGameScore:
        scopedScores.length > 0 ? Math.round(totalScoreSum / scopedScores.length) : 0,
      totalQuizzes,
      totalQuizAttempts: quizAgg._count.id,
      averageQuizScore: Math.round(quizAgg._avg.score ?? 0),
      latestActivityDate: latestActivityDate ? getWibDateKey(latestActivityDate) : null,
      periodStart: resolvedRange.startDate,
      periodEnd: resolvedRange.endDate,
      periodLabel: resolvedRange.label,
      gameBreakdown,
    };
  }

  async getGameScores(user: CurrentUserData, filters: ReportFilterQuery) {
    const schoolFilter = buildSchoolWhereFilter(user);
    const teacherClassIds = await this.getTeacherClassIds(user);

    const baseWhere: Prisma.GameScoreWhereInput = {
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

    // For latest_day period, find latest activity across the teacher/school (not narrowed by gameSlug so UI stays consistent with summary)
    const latestAnchorWhere: Prisma.GameScoreWhereInput = {
      session: schoolFilter,
      ...(filters.studentId ? { studentId: filters.studentId } : {}),
      ...(teacherClassIds !== null
        ? {
            student: {
              classId: { in: teacherClassIds.length > 0 ? teacherClassIds : ['__none__'] },
            },
          }
        : {}),
    };

    const latestActivityDate =
      filters.period === 'latest_day'
        ? await this.findLatestActivityDate(latestAnchorWhere)
        : null;

    const resolvedRange = resolveReportDateRange({
      period: filters.period,
      date: filters.date,
      startDate: filters.startDate,
      endDate: filters.endDate,
      latestActivityDate,
    });

    if (resolvedRange.empty) {
      return [];
    }

    const where: Prisma.GameScoreWhereInput = {
      ...baseWhere,
      ...(resolvedRange.start && resolvedRange.end
        ? { createdAt: { gte: resolvedRange.start, lte: resolvedRange.end } }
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
            gender: true,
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
      take: filters.limit ?? 200,
    });
  }

  async getStudentReport(
    studentId: string,
    user: CurrentUserData,
    filters: ReportFilterQuery = {},
  ) {
    const teacherClassIds = await this.getTeacherClassIds(user);

    const student = await this.prisma.student.findFirst({
      where: {
        id: studentId,
        ...buildSchoolWhereFilter(user),
      },
      include: {
        school: { select: { id: true, name: true, stage: true } },
        class: { select: { id: true, name: true, level: true } },
      },
    });

    if (!student) {
      throw new NotFoundException('Siswa tidak ditemukan');
    }

    if (
      teacherClassIds !== null &&
      (!student.classId || !teacherClassIds.includes(student.classId))
    ) {
      throw new ForbiddenException('Siswa tidak berada pada kelas yang Anda ampu');
    }

    const resolvedRange = resolveReportDateRange({
      period: filters.period ?? 'all',
      date: filters.date,
      startDate: filters.startDate,
      endDate: filters.endDate,
    });

    const dateFilter: Prisma.DateTimeFilter | undefined =
      resolvedRange.start && resolvedRange.end
        ? { gte: resolvedRange.start, lte: resolvedRange.end }
        : undefined;

    const [gameScores, periodObservations, allObservations, recentDateRows] = await Promise.all([
      this.prisma.gameScore.findMany({
        where: {
          studentId: student.id,
          ...(dateFilter ? { createdAt: dateFilter } : {}),
        },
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
        take: 300,
      }),
      this.prisma.studentObservation.findMany({
        where: {
          studentId: student.id,
          schoolId: student.schoolId,
          ...(dateFilter ? { createdAt: dateFilter } : {}),
        },
        include: {
          teacher: {
            include: { user: { select: { id: true, fullName: true } } },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.studentObservation.findMany({
        where: {
          studentId: student.id,
          schoolId: student.schoolId,
        },
        include: {
          teacher: {
            include: { user: { select: { id: true, fullName: true } } },
          },
        },
        orderBy: { createdAt: 'desc' },
        take: 50,
      }),
      this.prisma.gameScore.findMany({
        where: { studentId: student.id },
        select: { createdAt: true },
        orderBy: { createdAt: 'desc' },
        take: 300,
      }),
    ]);

    const activeDateKeys = Array.from(
      new Set(recentDateRows.map((row) => getWibDateKey(row.createdAt))),
    );

    const guidedWritingScores = gameScores.filter(
      (row) => row.session?.game?.slug === 'guided-writing',
    );
    const gameBreakdown = buildStudentGameBreakdown(gameScores);

    const uniqueSessions = new Set(gameScores.map((row) => row.sessionId));
    let scoreSum = 0;
    let accuracySum = 0;
    let accuracyCount = 0;
    let totalDurationSec = 0;

    for (const row of gameScores) {
      scoreSum += row.score;
      if (typeof row.accuracy === 'number' && Number.isFinite(row.accuracy)) {
        accuracySum += row.accuracy;
        accuracyCount += 1;
      }
      if (typeof row.durationSec === 'number' && Number.isFinite(row.durationSec)) {
        totalDurationSec += row.durationSec;
      }
    }

    return {
      student: {
        id: student.id,
        fullName: student.fullName,
        nickname: student.nickname,
        studentNumber: student.studentNumber,
        gender: student.gender,
        school: student.school,
        class: student.class,
      },
      period: {
        startDate: resolvedRange.startDate,
        endDate: resolvedRange.endDate,
        label: resolvedRange.label,
      },
      summary: {
        totalSessions: uniqueSessions.size,
        totalScores: gameScores.length,
        averageScore:
          gameScores.length > 0 ? Math.round(scoreSum / gameScores.length) : 0,
        averageAccuracy:
          accuracyCount > 0
            ? Math.round((accuracySum / accuracyCount) * 10) / 10
            : null,
        totalDurationSec,
      },
      gameBreakdown,
      guidedWritingProgress: buildGuidedWritingProgressSummary(guidedWritingScores),
      gameScores,
      observations: periodObservations,
      allObservations,
      activeDateKeys,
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
