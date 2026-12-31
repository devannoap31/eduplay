import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ActiveStatus, RoleType } from '@prisma/client';
import { hashPassword, hashToken } from '../../common/utils/crypto.util.js';
import { PrismaService } from '../../database/prisma.service.js';
import { AuthService } from '../auth/auth.service.js';
import { buildGuidedWritingProgressSummary } from '../guided-writing/guided-writing.catalog.js';
import { LinkChildDto, RegisterParentDto } from './dto/parents.dto.js';

@Injectable()
export class ParentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly authService: AuthService,
  ) {}

  async register(dto: RegisterParentDto) {
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (existing) {
      throw new ConflictException('Email sudah terdaftar');
    }

    const createdUser = await this.prisma.$transaction(async (tx) => {
      const parentRole = await tx.role.findUniqueOrThrow({
        where: { name: RoleType.PARENT },
      });

      const user = await tx.user.create({
        data: {
          email: dto.email,
          passwordHash: hashPassword(dto.password),
          fullName: dto.fullName,
          phoneNumber: dto.phoneNumber,
          status: ActiveStatus.ACTIVE,
        },
      });

      await tx.userRole.create({
        data: {
          userId: user.id,
          roleId: parentRole.id,
        },
      });

      await tx.parent.create({
        data: {
          userId: user.id,
          occupation: dto.occupation,
          address: dto.address,
        },
      });

      return user;
    });

    return this.authService.issueTokens(
      createdUser.id,
      createdUser.email ?? undefined,
      createdUser.fullName,
      [RoleType.PARENT],
    );
  }

  async linkChild(userId: string, dto: LinkChildDto) {
    const parent = await this.prisma.parent.findUnique({
      where: { userId },
    });

    if (!parent) {
      throw new NotFoundException('Profil wali murid tidak ditemukan');
    }

    const normalizedCode = dto.code.trim().toUpperCase();
    const linkingCode = await this.prisma.parentLinkingCode.findUnique({
      where: { codeHash: hashToken(normalizedCode) },
      include: {
        student: {
          include: {
            school: { select: { id: true, name: true } },
            class: { select: { id: true, name: true, level: true } },
          },
        },
      },
    });

    if (
      !linkingCode ||
      linkingCode.usedAt !== null ||
      linkingCode.revokedAt !== null ||
      linkingCode.expiresAt <= new Date()
    ) {
      throw new BadRequestException('Kode penghubung tidak valid, sudah dipakai, atau kedaluwarsa');
    }

    const existingLink = await this.prisma.parentStudent.findUnique({
      where: {
        parentId_studentId: {
          parentId: parent.id,
          studentId: linkingCode.studentId,
        },
      },
    });

    if (existingLink) {
      throw new ConflictException('Anak sudah terhubung dengan akun ini');
    }

    await this.prisma.$transaction([
      this.prisma.parentStudent.create({
        data: {
          parentId: parent.id,
          studentId: linkingCode.studentId,
          relationship: dto.relationship ?? 'Parent',
          isPrimary: true,
        },
      }),
      this.prisma.parentLinkingCode.update({
        where: { id: linkingCode.id },
        data: { usedAt: new Date() },
      }),
    ]);

    return {
      linked: true,
      student: {
        id: linkingCode.student.id,
        fullName: linkingCode.student.fullName,
        nickname: linkingCode.student.nickname,
        school: linkingCode.student.school,
        class: linkingCode.student.class,
      },
    };
  }

  async getChildren(userId: string) {
    const parent = await this.prisma.parent.findUnique({
      where: { userId },
      include: {
        children: {
          include: {
            student: {
              include: {
                school: { select: { id: true, name: true, stage: true } },
                class: { select: { id: true, name: true, level: true } },
              },
            },
          },
        },
      },
    });

    if (!parent) {
      throw new NotFoundException('Profil wali murid tidak ditemukan');
    }

    return parent.children.map((link) => ({
      relationship: link.relationship,
      isPrimary: link.isPrimary,
      student: {
        id: link.student.id,
        fullName: link.student.fullName,
        nickname: link.student.nickname,
        avatarAsset: link.student.avatarAsset,
        school: link.student.school,
        class: link.student.class,
      },
    }));
  }

  async getChildProgress(userId: string, studentId: string) {
    const parent = await this.prisma.parent.findUnique({
      where: { userId },
    });

    if (!parent) {
      throw new NotFoundException('Profil wali murid tidak ditemukan');
    }

    const link = await this.prisma.parentStudent.findUnique({
      where: {
        parentId_studentId: {
          parentId: parent.id,
          studentId,
        },
      },
      include: {
        student: {
          include: {
            school: { select: { id: true, name: true } },
            class: { select: { id: true, name: true, level: true } },
          },
        },
      },
    });

    if (!link) {
      throw new ForbiddenException('Anda tidak memiliki akses ke data anak ini');
    }

    const [scores, learningProgress, observations, guidedWritingScores] = await Promise.all([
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
        take: 30,
      }),
      this.prisma.learningProgress.findMany({
        where: { studentId },
        include: {
          material: { select: { id: true, title: true, type: true } },
        },
        orderBy: { lastStudied: 'desc' },
      }),
      this.prisma.studentObservation.findMany({
        where: { studentId, isShared: true },
        orderBy: { createdAt: 'desc' },
        take: 20,
      }),
      this.prisma.gameScore.findMany({
        where: {
          studentId,
          session: { game: { slug: 'guided-writing' } },
        },
        include: {
          session: { select: { id: true, mode: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    return {
      student: {
        id: link.student.id,
        fullName: link.student.fullName,
        nickname: link.student.nickname,
        school: link.student.school,
        class: link.student.class,
      },
      recentGameScores: scores,
      learningProgress,
      observations,
      guidedWritingProgress: buildGuidedWritingProgressSummary(guidedWritingScores),
    };
  }
}
