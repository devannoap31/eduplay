import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ActiveStatus, MaterialType, Prisma, RoleType } from '@prisma/client';
import { CurrentUserData } from '../../common/decorators/current-user.decorator.js';
import { PrismaService } from '../../database/prisma.service.js';
import { CreateMaterialDto, UpdateMaterialDto } from './dto/learning-materials.dto.js';

@Injectable()
export class LearningMaterialsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(user: CurrentUserData, subjectId?: string) {
    const isRoot = user.roles?.includes(RoleType.ROOT);

    return this.prisma.learningMaterial.findMany({
      where: {
        ...(subjectId ? { subjectId } : {}),
        ...(isRoot ? {} : { subject: { schoolId: user.schoolId ?? '__none__' } }),
      },
      include: {
        subject: { select: { id: true, code: true, name: true, schoolId: true } },
        teacher: {
          include: { user: { select: { id: true, fullName: true } } },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(dto: CreateMaterialDto, user: CurrentUserData) {
    const isRoot = user.roles?.includes(RoleType.ROOT);

    const subject = await this.prisma.subject.findUnique({
      where: { id: dto.subjectId },
    });

    if (!subject) {
      throw new NotFoundException('Mata pelajaran tidak ditemukan');
    }

    if (!isRoot && subject.schoolId !== user.schoolId) {
      throw new ForbiddenException('Mata pelajaran bukan milik sekolah Anda');
    }

    const teacher = await this.prisma.teacher.findUnique({
      where: { userId: user.id },
      select: { id: true },
    });

    return this.prisma.learningMaterial.create({
      data: {
        subjectId: dto.subjectId,
        teacherId: teacher?.id,
        title: dto.title,
        description: dto.description,
        type: dto.type ?? MaterialType.DOCUMENT,
        contentUrl: dto.contentUrl,
        metadata: dto.metadata ? (dto.metadata as Prisma.InputJsonValue) : undefined,
        status: ActiveStatus.ACTIVE,
      },
    });
  }

  async update(id: string, dto: UpdateMaterialDto, user: CurrentUserData) {
    const isRoot = user.roles?.includes(RoleType.ROOT);

    const existing = await this.prisma.learningMaterial.findUnique({
      where: { id },
      include: { subject: { select: { schoolId: true } } },
    });

    if (!existing) {
      throw new NotFoundException('Materi tidak ditemukan');
    }

    if (!isRoot && existing.subject.schoolId !== user.schoolId) {
      throw new ForbiddenException('Akses lintas sekolah ditolak');
    }

    return this.prisma.learningMaterial.update({
      where: { id },
      data: {
        title: dto.title,
        description: dto.description,
        type: dto.type,
        contentUrl: dto.contentUrl,
        status: dto.status,
        ...(dto.metadata !== undefined
          ? { metadata: dto.metadata as Prisma.InputJsonValue }
          : {}),
      },
    });
  }
}
