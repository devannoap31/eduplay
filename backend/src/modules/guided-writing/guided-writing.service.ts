import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ActiveStatus, GameMode, Prisma, RoleType, SessionStatus } from '@prisma/client';
import { CurrentUserData } from '../../common/decorators/current-user.decorator.js';
import { KioskContextData } from '../../common/decorators/kiosk-context.decorator.js';
import { buildSchoolWhereFilter } from '../../common/utils/tenant.util.js';
import { PrismaService } from '../../database/prisma.service.js';
import { KioskService } from '../kiosk/kiosk.service.js';
import { SubmitGuidedWritingResultDto } from './dto/guided-writing.dto.js';
import {
  buildGuidedWritingProgressSummary,
  resolveGuidedWritingItem,
} from './guided-writing.catalog.js';

@Injectable()
export class GuidedWritingService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly kioskService: KioskService,
  ) {}

  private async getTeacherScopedClassIds(user: CurrentUserData): Promise<string[] | null> {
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
    for (const tc of teacherProfile.teacherClasses ?? []) {
      if (tc.class.status === ActiveStatus.ACTIVE) {
        ids.add(tc.class.id);
      }
    }
    return Array.from(ids);
  }

  async getKioskClasses(kiosk: KioskContextData) {
    const classes = await this.prisma.class.findMany({
      where: {
        schoolId: kiosk.schoolId,
        status: ActiveStatus.ACTIVE,
        ...(kiosk.classIds ? { id: { in: kiosk.classIds } } : {}),
      },
      select: {
        id: true,
        name: true,
        level: true,
        _count: {
          select: {
            students: { where: { status: ActiveStatus.ACTIVE } },
          },
        },
      },
      orderBy: [{ level: 'asc' }, { name: 'asc' }],
    });

    return classes.map((cls) => ({
      id: cls.id,
      name: cls.name,
      level: cls.level,
      studentCount: cls._count.students,
    }));
  }

  async getKioskStudents(kiosk: KioskContextData, classId?: string) {
    const normalizedClassId = classId?.trim();
    const filterBySingleClass =
      normalizedClassId && normalizedClassId !== 'gabungan' ? normalizedClassId : undefined;

    if (filterBySingleClass && kiosk.classIds && !kiosk.classIds.includes(filterBySingleClass)) {
      throw new ForbiddenException('Kelas tidak termasuk dalam cakupan kode akses ini');
    }

    return this.prisma.student.findMany({
      where: {
        schoolId: kiosk.schoolId,
        status: ActiveStatus.ACTIVE,
        ...(filterBySingleClass
          ? { classId: filterBySingleClass }
          : kiosk.classIds
            ? { classId: { in: kiosk.classIds } }
            : {}),
      },
      select: {
        id: true,
        nickname: true,
        fullName: true,
        studentNumber: true,
        gender: true,
        avatarAsset: true,
        class: { select: { id: true, name: true, level: true } },
      },
      orderBy: [{ studentNumber: 'asc' }, { fullName: 'asc' }],
    });
  }

  async submitResult(kiosk: KioskContextData, dto: SubmitGuidedWritingResultDto) {
    await this.kioskService.assertGameEnabled(kiosk.schoolId, 'guided-writing');

    const itemMeta = resolveGuidedWritingItem(dto.mode, dto.itemKey);
    if (!itemMeta) {
      throw new BadRequestException(
        `Item "${dto.itemKey}" tidak valid untuk kategori "${dto.mode}"`,
      );
    }

    const game = await this.prisma.game.findUnique({
      where: { slug: 'guided-writing' },
      select: { id: true, slug: true, title: true },
    });
    if (!game) {
      throw new NotFoundException('Game "guided-writing" belum terdaftar pada katalog');
    }

    const student = await this.prisma.student.findFirst({
      where: {
        id: dto.studentId,
        schoolId: kiosk.schoolId,
        status: ActiveStatus.ACTIVE,
      },
      select: {
        id: true,
        schoolId: true,
        classId: true,
        fullName: true,
        nickname: true,
      },
    });
    if (!student) {
      throw new NotFoundException('Siswa tidak ditemukan atau tidak aktif di sekolah ini');
    }

    if (kiosk.classIds && (!student.classId || !kiosk.classIds.includes(student.classId))) {
      throw new ForbiddenException('Siswa tidak berada pada kelas yang diizinkan kode ini');
    }

    let resolvedClassId: string | undefined = student.classId ?? undefined;
    if (dto.classId && dto.classId !== 'gabungan') {
      const matchedClass = await this.prisma.class.findFirst({
        where: { id: dto.classId, schoolId: kiosk.schoolId },
        select: { id: true },
      });
      if (matchedClass) {
        resolvedClassId = matchedClass.id;
      }
    }

    const normalizedCoverage =
      dto.coverage > 1 ? Math.min(1, dto.coverage / 100) : Math.max(0, dto.coverage);
    const accuracy = Math.round(normalizedCoverage * 1000) / 10;
    const score = dto.completed
      ? Math.max(70, Math.min(100, Math.round(normalizedCoverage * 100)))
      : Math.round(normalizedCoverage * 60);
    const durationSec = Math.max(1, Math.round(dto.durationMs / 1000));

    const parsedFinishedAt = dto.finishedAt ? new Date(dto.finishedAt) : new Date();
    const finishedAt = Number.isNaN(parsedFinishedAt.getTime()) ? new Date() : parsedFinishedAt;
    const startedAt = new Date(finishedAt.getTime() - Math.max(1000, dto.durationMs));
    const playMode = dto.playMode ?? 'individual';
    const sessionMode =
      playMode === 'multiplayer' ? GameMode.COOPERATIVE : GameMode.INDIVIDUAL;
    const normalizedItemKey = `${dto.mode}-${itemMeta.number}`;

    const detailsPayload: Prisma.InputJsonValue = {
      gameType: 'guided-writing',
      mode: dto.mode,
      itemKey: normalizedItemKey,
      itemNumber: itemMeta.number,
      itemLabel: itemMeta.itemLabel,
      arabChar: itemMeta.arabChar,
      playMode,
      questionIndex: dto.questionIndex ?? 1,
      totalQuestions: dto.totalQuestions ?? 1,
      completed: dto.completed,
      durationMs: dto.durationMs,
      strokeCount: dto.strokeCount,
      coverage: Number(normalizedCoverage.toFixed(4)),
      finishedAt: finishedAt.toISOString(),
    };

    const result = await this.prisma.$transaction(async (tx) => {
      let sessionId: string | null = null;

      if (dto.sessionId) {
        const existingSession = await tx.gameSession.findFirst({
          where: {
            id: dto.sessionId,
            schoolId: kiosk.schoolId,
            gameId: game.id,
          },
          select: { id: true },
        });
        if (existingSession) {
          sessionId = existingSession.id;
          await tx.gameSession.update({
            where: { id: existingSession.id },
            data: {
              status: SessionStatus.COMPLETED,
              endedAt: finishedAt,
            },
          });
        }
      }

      if (!sessionId) {
        const createdSession = await tx.gameSession.create({
          data: {
            schoolId: kiosk.schoolId,
            classId: resolvedClassId,
            gameId: game.id,
            mode: sessionMode,
            status: SessionStatus.COMPLETED,
            startedAt,
            endedAt: finishedAt,
            settings: {
              gameType: 'guided-writing',
              mode: dto.mode,
              playMode,
              clientRoundId: dto.clientRoundId ?? null,
            } as Prisma.InputJsonValue,
          },
          select: { id: true },
        });
        sessionId = createdSession.id;
      }

      const existingParticipant = await tx.gameParticipant.findUnique({
        where: {
          sessionId_studentId: {
            sessionId,
            studentId: student.id,
          },
        },
        select: { id: true },
      });

      const participant = existingParticipant
        ? await tx.gameParticipant.update({
            where: { id: existingParticipant.id },
            data: { hasPlayed: true },
            select: { id: true },
          })
        : await tx.gameParticipant.create({
            data: {
              sessionId,
              studentId: student.id,
              turnOrder:
                (await tx.gameParticipant.count({ where: { sessionId } })) + 1,
              hasPlayed: true,
            },
            select: { id: true },
          });

      const createdScore = await tx.gameScore.create({
        data: {
          sessionId,
          participantId: participant.id,
          studentId: student.id,
          score,
          accuracy,
          durationSec,
          details: detailsPayload,
        },
      });

      return {
        sessionId,
        scoreId: createdScore.id,
        studentId: student.id,
        mode: dto.mode,
        itemKey: normalizedItemKey,
        itemNumber: itemMeta.number,
        itemLabel: itemMeta.itemLabel,
        score: createdScore.score,
        accuracy: createdScore.accuracy,
        durationSec: createdScore.durationSec,
        completed: dto.completed,
        createdAt: createdScore.createdAt,
      };
    });

    return result;
  }

  async getStudentProgress(studentId: string, user: CurrentUserData) {
    const isPrivilegedSchoolStaff =
      user.roles?.includes(RoleType.ROOT) ||
      user.roles?.includes(RoleType.SCHOOL_ADMIN) ||
      user.roles?.includes(RoleType.TEACHER);

    let student;

    if (!isPrivilegedSchoolStaff && user.roles?.includes(RoleType.PARENT)) {
      const parent = await this.prisma.parent.findUnique({
        where: { userId: user.id },
        select: { id: true },
      });
      if (!parent) {
        throw new NotFoundException('Profil wali murid tidak ditemukan');
      }
      const link = await this.prisma.parentStudent.findUnique({
        where: { parentId_studentId: { parentId: parent.id, studentId } },
        include: {
          student: {
            include: {
              class: { select: { id: true, name: true, level: true } },
            },
          },
        },
      });
      if (!link) {
        throw new ForbiddenException('Anda tidak memiliki akses ke perkembangan anak ini');
      }
      student = link.student;
    } else if (!isPrivilegedSchoolStaff && user.roles?.includes(RoleType.STUDENT)) {
      student = await this.prisma.student.findFirst({
        where: { id: studentId, userId: user.id },
        include: {
          class: { select: { id: true, name: true, level: true } },
        },
      });
      if (!student) {
        throw new ForbiddenException('Anda tidak memiliki akses ke data siswa ini');
      }
    } else {
      student = await this.prisma.student.findFirst({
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

      const teacherClassIds = await this.getTeacherScopedClassIds(user);
      if (teacherClassIds && (!student.classId || !teacherClassIds.includes(student.classId))) {
        throw new ForbiddenException('Siswa bukan berada pada kelas yang Anda ampu');
      }
    }

    const scores = await this.prisma.gameScore.findMany({
      where: {
        studentId: student.id,
        session: {
          game: { slug: 'guided-writing' },
        },
      },
      include: {
        session: { select: { id: true, mode: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    const summary = buildGuidedWritingProgressSummary(scores);

    return {
      student: {
        id: student.id,
        fullName: student.fullName,
        nickname: student.nickname,
        studentNumber: student.studentNumber,
        class: student.class,
      },
      summary: {
        totalAttempts: summary.totalAttempts,
        angkaCompletedCount: summary.angkaCompletedCount,
        angkaTotal: summary.angkaTotal,
        hijaiyahCompletedCount: summary.hijaiyahCompletedCount,
        hijaiyahTotal: summary.hijaiyahTotal,
        averageScore: summary.averageScore,
        averageAccuracy: summary.averageAccuracy,
        totalDurationSec: summary.totalDurationSec,
        lastPlayedAt: summary.lastPlayedAt,
      },
      completedAngkaNumbers: summary.completedAngkaNumbers,
      completedHijaiyahNumbers: summary.completedHijaiyahNumbers,
      recentRecords: summary.recentRecords,
    };
  }

  async getOverviewProgress(user: CurrentUserData, classId?: string) {
    const teacherClassIds = await this.getTeacherScopedClassIds(user);
    const classFilter = teacherClassIds
      ? classId
        ? teacherClassIds.includes(classId)
          ? { classId }
          : { classId: '__none__' }
        : { classId: { in: teacherClassIds.length > 0 ? teacherClassIds : ['__none__'] } }
      : classId
        ? { classId }
        : {};

    const students = await this.prisma.student.findMany({
      where: {
        ...buildSchoolWhereFilter(user),
        ...classFilter,
        status: ActiveStatus.ACTIVE,
      },
      select: {
        id: true,
        fullName: true,
        nickname: true,
        studentNumber: true,
        class: { select: { id: true, name: true, level: true } },
      },
      orderBy: [{ studentNumber: 'asc' }, { fullName: 'asc' }],
    });

    if (students.length === 0) {
      return {
        classId: classId ?? null,
        totalStudents: 0,
        students: [],
      };
    }

    const studentIds = students.map((s) => s.id);
    const scores = await this.prisma.gameScore.findMany({
      where: {
        studentId: { in: studentIds },
        session: {
          game: { slug: 'guided-writing' },
        },
      },
      include: {
        session: { select: { id: true, mode: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    const scoresByStudent = new Map<string, typeof scores>();
    for (const score of scores) {
      if (!score.studentId) continue;
      const bucket = scoresByStudent.get(score.studentId);
      if (bucket) {
        bucket.push(score);
      } else {
        scoresByStudent.set(score.studentId, [score]);
      }
    }

    const items = students.map((student) => {
      const studentScores = scoresByStudent.get(student.id) ?? [];
      const summary = buildGuidedWritingProgressSummary(studentScores);
      return {
        id: student.id,
        fullName: student.fullName,
        nickname: student.nickname,
        studentNumber: student.studentNumber,
        class: student.class,
        summary: {
          totalAttempts: summary.totalAttempts,
          angkaCompletedCount: summary.angkaCompletedCount,
          angkaTotal: summary.angkaTotal,
          hijaiyahCompletedCount: summary.hijaiyahCompletedCount,
          hijaiyahTotal: summary.hijaiyahTotal,
          averageScore: summary.averageScore,
          averageAccuracy: summary.averageAccuracy,
          totalDurationSec: summary.totalDurationSec,
          lastPlayedAt: summary.lastPlayedAt,
        },
      };
    });

    return {
      classId: classId ?? null,
      totalStudents: items.length,
      students: items,
    };
  }
}
