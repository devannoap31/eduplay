import {
  ConnectedSocket,
  MessageBody,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { PrismaService } from '../../database/prisma.service.js';
import { GameSessionsService } from './game-sessions.service.js';

interface JoinLobbyPayload {
  sessionId: string;
  playerName: string;
  studentId?: string;
}

interface StartSessionPayload {
  sessionId: string;
  quizId?: string;
}

interface SubmitAnswerPayload {
  sessionId: string;
  studentId?: string;
  teamId?: string;
  playerName?: string;
  questionIndex?: number;
  selectedOption?: number;
  points?: number;
}

@WebSocketGateway({
  namespace: '/game',
  cors: {
    origin: true,
    credentials: true,
  },
})
export class GameSessionGateway {
  @WebSocketServer()
  server!: Server;

  private readonly lobbyParticipants = new Map<
    string,
    Map<string, { studentId?: string; playerName: string; score: number }>
  >();
  private readonly roomQuizKeys = new Map<string, number[]>();
  private readonly roomQuestions = new Map<
    string,
    Array<{ id: string; prompt: string; options: string[] }>
  >();

  constructor(
    private readonly gameSessionsService: GameSessionsService,
    private readonly prisma: PrismaService,
  ) {}

  @SubscribeMessage('join_lobby')
  handleJoinLobby(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: JoinLobbyPayload,
  ) {
    if (!payload?.sessionId) {
      return { joined: false, error: 'sessionId wajib diisi' };
    }

    void client.join(payload.sessionId);

    let roomMap = this.lobbyParticipants.get(payload.sessionId);
    if (!roomMap) {
      roomMap = new Map();
      this.lobbyParticipants.set(payload.sessionId, roomMap);
    }

    const key = payload.studentId || client.id;
    const existing = roomMap.get(key);
    roomMap.set(key, {
      studentId: payload.studentId,
      playerName: payload.playerName || 'Pemain',
      score: existing?.score ?? 0,
    });

    const leaderboard = this.buildLeaderboard(roomMap);
    this.server.to(payload.sessionId).emit('leaderboard_updated', {
      sessionId: payload.sessionId,
      leaderboard,
    });

    const activeQuestions = this.roomQuestions.get(payload.sessionId);
    return {
      joined: true,
      started: Boolean(activeQuestions),
      questions: activeQuestions ?? [],
      leaderboard,
    };
  }

  @SubscribeMessage('start_session')
  async handleStartSession(@MessageBody() payload: StartSessionPayload) {
    if (!payload?.sessionId) return { started: false };

    let questions: Array<{ id: string; prompt: string; options: string[] }> = [];

    if (payload.quizId) {
      const quiz = await this.prisma.quiz.findUnique({
        where: { id: payload.quizId },
        include: {
          questions: { orderBy: { orderIndex: 'asc' } },
        },
      });

      if (quiz && quiz.questions.length > 0) {
        this.roomQuizKeys.set(
          payload.sessionId,
          quiz.questions.map((q) => q.correctIndex),
        );
        questions = quiz.questions.map((q) => ({
          id: q.id,
          prompt: q.prompt,
          options: Array.isArray(q.options) ? (q.options as string[]) : [],
        }));
        this.roomQuestions.set(payload.sessionId, questions);
      }
    } else {
      this.roomQuestions.set(payload.sessionId, []);
    }

    this.server.to(payload.sessionId).emit('session_started', {
      sessionId: payload.sessionId,
      startedAt: new Date().toISOString(),
      questions,
    });

    return { started: true, questionCount: questions.length };
  }

  @SubscribeMessage('submit_answer')
  async handleSubmitAnswer(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: SubmitAnswerPayload,
  ) {
    if (!payload?.sessionId) return { accepted: false };

    let roomMap = this.lobbyParticipants.get(payload.sessionId);
    if (!roomMap) {
      roomMap = new Map();
      this.lobbyParticipants.set(payload.sessionId, roomMap);
    }

    const key = payload.studentId || client.id;
    const current = roomMap.get(key) ?? {
      studentId: payload.studentId,
      playerName: payload.playerName || 'Pemain',
      score: 0,
    };

    const answerKeys = this.roomQuizKeys.get(payload.sessionId);
    let pointsAwarded = payload.points ?? 0;
    let isCorrect: boolean | undefined;

    if (
      answerKeys &&
      typeof payload.questionIndex === 'number' &&
      typeof payload.selectedOption === 'number'
    ) {
      isCorrect = answerKeys[payload.questionIndex] === payload.selectedOption;
      pointsAwarded = isCorrect ? 10 : 0;
    }

    const nextScore = Math.max(0, current.score + pointsAwarded);
    roomMap.set(key, { ...current, score: nextScore });

    if (payload.studentId && pointsAwarded > 0) {
      try {
        await this.gameSessionsService.recordScore(payload.sessionId, undefined, {
          studentId: payload.studentId,
          teamId: payload.teamId,
          score: pointsAwarded,
        });
      } catch {
        // Ignore if sessionId is an ephemeral lobby room
      }
    }

    const leaderboard = this.buildLeaderboard(roomMap);
    this.server.to(payload.sessionId).emit('leaderboard_updated', {
      sessionId: payload.sessionId,
      leaderboard,
    });

    return {
      accepted: true,
      correct: isCorrect,
      pointsAwarded,
      score: nextScore,
      leaderboard,
    };
  }

  private buildLeaderboard(
    roomMap: Map<string, { studentId?: string; playerName: string; score: number }>,
  ) {
    return Array.from(roomMap.values()).sort((a, b) => b.score - a.score);
  }
}
