import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { GameMode, Prisma, SessionStatus } from '@prisma/client';
import { PrismaService } from '../../database/prisma.service.js';
import { CreateGameSessionDto, RecordScoreDto } from './dto/game-sessions.dto.js';

@Injectable()
export class GameSessionsService {
  constructor(private readonly prisma: PrismaService) {}

  async createSession(
    schoolId: string,
    dto: CreateGameSessionDto,
    teacherId?: string,
  ) {
    const game = await this.prisma.game.findUnique({
      where: { slug: dto.gameSlug },
    });

    if (!game) {
      throw new NotFoundException(`Game "${dto.gameSlug}" tidak ditemukan`);
    }

    if (dto.classId) {
      const targetClass = await this.prisma.class.findFirst({
        where: { id: dto.classId, schoolId },
      });
      if (!targetClass) {
        throw new BadRequestException('Kelas tidak ditemukan di sekolah ini');
      }
    }

    const mode = dto.mode ?? GameMode.INDIVIDUAL;

    return this.prisma.$transaction(async (tx) => {
      const session = await tx.gameSession.create({
        data: {
          schoolId,
          classId: dto.classId,
          gameId: game.id,
          teacherId,
          mode,
          status: SessionStatus.IN_PROGRESS,
          startedAt: new Date(),
          settings: dto.settings ? (dto.settings as Prisma.InputJsonValue) : undefined,
        },
      });

      const createdTeams =
        dto.teams && dto.teams.length > 0
          ? await Promise.all(
              dto.teams.map((team) =>
                tx.team.create({
                  data: {
                    sessionId: session.id,
                    name: team.name,
                    color: team.color,
                  },
                }),
              ),
            )
          : [];

      if (dto.studentIds && dto.studentIds.length > 0) {
        const validStudents = await tx.student.findMany({
          where: { id: { in: dto.studentIds }, schoolId },
          select: { id: true },
        });

        await Promise.all(
          validStudents.map((student, index) =>
            tx.gameParticipant.create({
              data: {
                sessionId: session.id,
                studentId: student.id,
                teamId:
                  createdTeams.length > 0
                    ? createdTeams[index % createdTeams.length].id
                    : null,
                turnOrder: index + 1,
              },
            }),
          ),
        );
      }

      return tx.gameSession.findUniqueOrThrow({
        where: { id: session.id },
        include: {
          game: { select: { id: true, slug: true, title: true } },
          teams: true,
          participants: {
            include: {
              student: { select: { id: true, nickname: true, fullName: true } },
            },
            orderBy: { turnOrder: 'asc' },
          },
        },
      });
    });
  }

  async findOne(sessionId: string, schoolId?: string) {
    const session = await this.prisma.gameSession.findFirst({
      where: {
        id: sessionId,
        ...(schoolId ? { schoolId } : {}),
      },
      include: {
        game: { select: { id: true, slug: true, title: true, category: true } },
        teams: true,
        participants: {
          include: {
            student: { select: { id: true, nickname: true, fullName: true } },
          },
          orderBy: { turnOrder: 'asc' },
        },
        scores: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!session) {
      throw new NotFoundException('Sesi permainan tidak ditemukan');
    }

    return session;
  }

  async recordScore(sessionId: string, schoolId: string | undefined, dto: RecordScoreDto) {
    const session = await this.prisma.gameSession.findFirst({
      where: {
        id: sessionId,
        ...(schoolId ? { schoolId } : {}),
      },
    });

    if (!session) {
      throw new NotFoundException('Sesi permainan tidak ditemukan');
    }

    return this.prisma.$transaction(async (tx) => {
      let participantId: string | undefined;
      let resolvedTeamId = dto.teamId;

      if (dto.studentId) {
        const participant = await tx.gameParticipant.findUnique({
          where: {
            sessionId_studentId: {
              sessionId,
              studentId: dto.studentId,
            },
          },
        });

        if (participant) {
          participantId = participant.id;
          resolvedTeamId = resolvedTeamId ?? participant.teamId ?? undefined;
          await tx.gameParticipant.update({
            where: { id: participant.id },
            data: { hasPlayed: true },
          });
        }
      }

      if (resolvedTeamId) {
        await tx.team.update({
          where: { id: resolvedTeamId },
          data: { score: { increment: dto.score } },
        });
      }

      return tx.gameScore.create({
        data: {
          sessionId,
          participantId,
          studentId: dto.studentId,
          teamId: resolvedTeamId,
          score: dto.score,
          accuracy: dto.accuracy,
          durationSec: dto.durationSec,
          details: dto.details ? (dto.details as Prisma.InputJsonValue) : undefined,
        },
      });
    });
  }

  async completeSession(sessionId: string, schoolId?: string) {
    const session = await this.prisma.gameSession.findFirst({
      where: {
        id: sessionId,
        ...(schoolId ? { schoolId } : {}),
      },
    });

    if (!session) {
      throw new NotFoundException('Sesi permainan tidak ditemukan');
    }

    return this.prisma.gameSession.update({
      where: { id: sessionId },
      data: {
        status: SessionStatus.COMPLETED,
        endedAt: new Date(),
      },
    });
  }
}
