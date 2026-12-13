import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ActiveStatus, RoleType } from '@prisma/client';
import { CurrentUserData } from '../../common/decorators/current-user.decorator.js';
import { buildSchoolWhereFilter, resolveScopedSchoolId } from '../../common/utils/tenant.util.js';
import { PrismaService } from '../../database/prisma.service.js';
import {
  CreateAssignmentDto,
  CreateQuizDto,
  SubmitQuizAttemptDto,
} from './dto/evaluations.dto.js';

@Injectable()
export class EvaluationsService {
  constructor(private readonly prisma: PrismaService) {}

  findAllQuizzes(user: CurrentUserData) {
    return this.prisma.quiz.findMany({
      where: {
        ...buildSchoolWhereFilter(user),
        status: ActiveStatus.ACTIVE,
      },
      include: {
        subject: { select: { id: true, name: true } },
        _count: { select: { questions: true, attempts: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOneQuiz(quizId: string, user: CurrentUserData) {
    const quiz = await this.prisma.quiz.findFirst({
      where: {
        id: quizId,
        ...buildSchoolWhereFilter(user),
      },
      include: {
        subject: { select: { id: true, name: true } },
        questions: {
          orderBy: { orderIndex: 'asc' },
        },
      },
    });

    if (!quiz) {
      throw new NotFoundException('Kuis tidak ditemukan');
    }

    const isStudent = user.roles?.includes(RoleType.STUDENT);
    if (isStudent) {
      return {
        ...quiz,
        questions: quiz.questions.map(({ correctIndex: _hidden, ...q }) => q),
      };
    }

    return quiz;
  }

  async createQuiz(dto: CreateQuizDto, user: CurrentUserData) {
    const schoolId = resolveScopedSchoolId(user, dto.schoolId);

    if (dto.subjectId) {
      const subject = await this.prisma.subject.findFirst({
        where: { id: dto.subjectId, schoolId },
      });
      if (!subject) {
        throw new ForbiddenException('Mata pelajaran bukan milik sekolah ini');
      }
    }

    const teacher = await this.prisma.teacher.findUnique({
      where: { userId: user.id },
      select: { id: true },
    });

    return this.prisma.quiz.create({
      data: {
        schoolId,
        subjectId: dto.subjectId,
        teacherId: teacher?.id,
        title: dto.title,
        description: dto.description,
        status: ActiveStatus.ACTIVE,
        questions: {
          create: dto.questions.map((q, index) => ({
            prompt: q.prompt,
            options: q.options,
            correctIndex: q.correctIndex,
            orderIndex: index,
          })),
        },
      },
      include: {
        questions: { orderBy: { orderIndex: 'asc' } },
      },
    });
  }

  async submitAttempt(
    quizId: string,
    dto: SubmitQuizAttemptDto,
    user: CurrentUserData,
  ) {
    const quiz = await this.prisma.quiz.findFirst({
      where: {
        id: quizId,
        ...buildSchoolWhereFilter(user),
        status: ActiveStatus.ACTIVE,
      },
      include: {
        questions: { orderBy: { orderIndex: 'asc' } },
      },
    });

    if (!quiz) {
      throw new NotFoundException('Kuis tidak ditemukan');
    }

    if (quiz.questions.length === 0) {
      throw new BadRequestException('Kuis belum memiliki soal');
    }

    const studentId = dto.studentId ?? user.id;
    const student = await this.prisma.student.findFirst({
      where: {
        OR: [{ id: studentId }, { userId: studentId }],
        schoolId: quiz.schoolId,
      },
    });

    if (!student) {
      throw new NotFoundException('Profil siswa tidak ditemukan di sekolah ini');
    }

    let correctCount = 0;
    quiz.questions.forEach((question, index) => {
      if (dto.answers[index] === question.correctIndex) {
        correctCount += 1;
      }
    });

    const totalQuestions = quiz.questions.length;
    const score = Math.round((correctCount / totalQuestions) * 100);

    return this.prisma.quizAttempt.create({
      data: {
        quizId: quiz.id,
        studentId: student.id,
        score,
        totalQuestions,
        correctCount,
        answers: dto.answers,
      },
    });
  }

  findAllAssignments(user: CurrentUserData, classId?: string) {
    return this.prisma.assignment.findMany({
      where: {
        ...buildSchoolWhereFilter(user),
        ...(classId ? { classId } : {}),
      },
      include: {
        class: { select: { id: true, name: true, level: true } },
        quiz: { select: { id: true, title: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async createAssignment(dto: CreateAssignmentDto, user: CurrentUserData) {
    const schoolId = resolveScopedSchoolId(user, dto.schoolId);

    const [targetClass, quiz] = await Promise.all([
      this.prisma.class.findFirst({ where: { id: dto.classId, schoolId } }),
      this.prisma.quiz.findFirst({ where: { id: dto.quizId, schoolId } }),
    ]);

    if (!targetClass || !quiz) {
      throw new BadRequestException('Kelas atau kuis tidak ditemukan di sekolah ini');
    }

    return this.prisma.assignment.create({
      data: {
        schoolId,
        classId: dto.classId,
        quizId: dto.quizId,
        title: dto.title,
        dueAt: dto.dueAt ? new Date(dto.dueAt) : undefined,
      },
    });
  }
}
